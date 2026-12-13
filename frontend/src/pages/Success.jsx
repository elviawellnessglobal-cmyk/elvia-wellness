import { useNavigate, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";

export default function Success() {
  const navigate = useNavigate();
  const { state } = useLocation();

  // Set by the payment page (not available if someone opens /success directly).
  const ref = state?.orderId ? String(state.orderId).slice(-6).toUpperCase() : null;

  return (
    <>
      <Helmet>
        <title>Order Confirmed | KAEORN</title>
        <meta
          name="description"
          content="Your KAEORN order has been placed successfully. Thank you for choosing luxury wellness."
        />
      </Helmet>
      <div style={styles.page}>
        <h1>Payment Successful 🤍</h1>
        <p>Your order has been placed successfully.</p>

        {ref && (
          <p style={styles.ref}>
            Order reference <strong>#{ref}</strong>
            {state?.total ? <> · ₹{Number(state.total).toLocaleString("en-IN")} paid</> : null}
          </p>
        )}

        <p style={styles.note}>
          {state?.email
            ? `A confirmation has been sent to ${state.email}. Keep it handy to track your order.`
            : "You'll receive an order confirmation email shortly."}
        </p>

        <button style={styles.button} onClick={() => navigate("/")}>
          Continue Shopping
        </button>
      </div>
    </>
  );
}

const styles = {
  page: {
    minHeight: "70vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    padding: "0 20px",
    gap: 16,
  },
  ref: { margin: 0, color: "#333", fontSize: 15 },
  note: { margin: 0, color: "#777", fontSize: 14, maxWidth: 420, lineHeight: 1.6 },
  button: {
    marginTop: 8,
    padding: "14px 30px",
    borderRadius: 40,
    border: "none",
    background: "#111",
    color: "#fff",
    cursor: "none",
  },
};
