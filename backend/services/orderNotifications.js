const { Resend } = require("resend");
const Order = require("../models/Order");

const resend = new Resend(process.env.RESEND_API_KEY);

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shortId = (order) => order._id.toString().slice(-6).toUpperCase();

function ownerRecipients() {
  return String(process.env.ADMIN_NOTIFY_EMAIL || "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
}

function itemsRows(order) {
  return (order.items || [])
    .map(
      (i) => `<tr>
        <td style="padding:6px 0;color:#111;">${esc(i.name)}</td>
        <td style="padding:6px 0;text-align:center;color:#666;">× ${i.quantity}</td>
        <td style="padding:6px 0;text-align:right;color:#111;">${inr(i.price * i.quantity)}</td>
      </tr>`,
    )
    .join("");
}

function ownerHtml(order) {
  const a = order.address || {};
  const at = order.attribution || {};
  const attributionLine = [at.source, at.medium, at.campaign, at.content].filter(Boolean).join(" / ");
  const discounts = [];
  if (order.attarOffer?.discountAmount) discounts.push(`Attar duo: −${inr(order.attarOffer.discountAmount)}`);
  if (order.festiveOffer?.discountAmount) discounts.push(`${esc(order.festiveOffer.name)}: −${inr(order.festiveOffer.discountAmount)}`);
  if (order.couponCode) discounts.push(`Coupon ${esc(order.couponCode)}`);

  return `
  <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:auto;color:#111;">
    <h2 style="margin:0 0 4px;font-weight:600;">New paid order · #${shortId(order)}</h2>
    <p style="margin:0 0 18px;color:#666;font-size:13px;">
      ${order.isGuest ? "Guest checkout (no login)" : "Logged-in customer"} · Payment ${esc(order.payment?.status)} · ${new Date(order.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST
    </p>

    <table style="width:100%;border-collapse:collapse;font-size:14px;border-top:1px solid #eee;border-bottom:1px solid #eee;">${itemsRows(order)}</table>

    <table style="width:100%;font-size:14px;margin-top:10px;">
      <tr><td style="color:#666;">Subtotal</td><td style="text-align:right;">${inr(order.originalAmount)}</td></tr>
      ${order.discountAmount ? `<tr><td style="color:#166534;">Discount ${discounts.length ? "(" + discounts.join(", ") + ")" : ""}</td><td style="text-align:right;color:#166534;">−${inr(order.discountAmount)}</td></tr>` : ""}
      <tr><td style="font-weight:600;padding-top:6px;">Paid</td><td style="text-align:right;font-weight:600;padding-top:6px;">${inr(order.totalAmount)}</td></tr>
    </table>

    <h3 style="margin:22px 0 6px;font-size:14px;letter-spacing:1px;">SHIP TO</h3>
    <p style="margin:0;font-size:14px;line-height:1.6;">
      <strong>${esc(a.fullName)}</strong><br/>
      ${esc(a.street)}<br/>${esc(a.city)}, ${esc(a.state)} ${esc(a.postalCode)}<br/>${esc(a.country || "India")}<br/>
      📞 ${esc(a.phone)}<br/>✉️ ${esc(order.userEmail)}
    </p>

    <p style="margin:22px 0 0;font-size:12px;color:#888;line-height:1.6;">
      Razorpay order: ${esc(order.payment?.razorpayOrderId)}<br/>
      Razorpay payment: ${esc(order.payment?.razorpayPaymentId || "—")}<br/>
      ${attributionLine ? `Source: ${esc(attributionLine)}${at.fbclid ? " (Meta click id present)" : ""}<br/>` : ""}
      Order id: ${order._id}
    </p>
  </div>`;
}

function customerHtml(order) {
  return `
  <div style="background:#0b0b0b;padding:40px 0;font-family:Inter,Arial,sans-serif;">
    <div style="max-width:540px;margin:auto;background:#fff;padding:40px;border-radius:14px;">
      <h1 style="margin:0;text-align:center;font-weight:500;font-size:22px;letter-spacing:2px;">KAEORN</h1>
      <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
      <h2 style="font-weight:500;margin:0 0 10px;">Thank you — your order is confirmed</h2>
      <p style="color:#555;font-size:14px;line-height:1.7;margin:0 0 18px;">
        We've received your payment and are preparing your order. Order reference: <strong>#${shortId(order)}</strong>.
        You'll get another email when it ships.
      </p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;border-top:1px solid #eee;border-bottom:1px solid #eee;">${itemsRows(order)}</table>
      <p style="text-align:right;font-size:15px;margin:12px 0 0;"><strong>Total paid: ${inr(order.totalAmount)}</strong></p>
      <p style="color:#777;font-size:13px;line-height:1.7;margin-top:22px;">
        Delivering to: ${esc(order.address?.fullName)}, ${esc(order.address?.street)}, ${esc(order.address?.city)}, ${esc(order.address?.state)} ${esc(order.address?.postalCode)}
      </p>
      <p style="color:#aaa;font-size:11px;margin-top:26px;">Questions? Just reply to this email.</p>
    </div>
  </div>`;
}

/**
 * Called when an order becomes Paid (from /verify AND from the Razorpay webhook).
 * Safe to call any number of times: each email is claimed atomically and sent once.
 * Never throws — a mail failure must never break payment handling. If a send fails the
 * claim is released, so the next call (e.g. the webhook after /verify) retries.
 */
async function notifyOrderPaid(orderId) {
  try {
    /* ---- owner ---- */
    const ownerClaim = await Order.findOneAndUpdate(
      { _id: orderId, "payment.status": "Paid", ownerNotifiedAt: null },
      { $set: { ownerNotifiedAt: new Date() } },
      { new: true },
    );

    if (ownerClaim) {
      const to = ownerRecipients();
      if (!to.length) {
        console.warn("⚠️ ADMIN_NOTIFY_EMAIL is not set — owner email skipped for order", ownerClaim._id.toString());
      } else {
        try {
          await resend.emails.send({
            from: process.env.EMAIL_FROM,
            to,
            replyTo: ownerClaim.userEmail,
            subject: `New order #${shortId(ownerClaim)} · ${inr(ownerClaim.totalAmount)} · ${ownerClaim.address?.fullName || ""}`,
            html: ownerHtml(ownerClaim),
          });
          console.log("📬 Owner notified of order", ownerClaim._id.toString());
        } catch (err) {
          console.error("❌ Owner email failed:", err.message);
          await Order.updateOne({ _id: ownerClaim._id }, { $set: { ownerNotifiedAt: null } });
        }
      }
    }

    /* ---- customer confirmation ---- */
    const custClaim = await Order.findOneAndUpdate(
      { _id: orderId, "payment.status": "Paid", customerNotifiedAt: null },
      { $set: { customerNotifiedAt: new Date() } },
      { new: true },
    );

    if (custClaim && custClaim.userEmail) {
      try {
        await resend.emails.send({
          from: process.env.EMAIL_FROM,
          to: custClaim.userEmail,
          subject: `Your KAEORN order is confirmed · #${shortId(custClaim)}`,
          html: customerHtml(custClaim),
        });
      } catch (err) {
        console.error("❌ Customer confirmation email failed:", err.message);
        await Order.updateOne({ _id: custClaim._id }, { $set: { customerNotifiedAt: null } });
      }
    }
  } catch (err) {
    console.error("❌ notifyOrderPaid error:", err.message);
  }
}

module.exports = { notifyOrderPaid };
