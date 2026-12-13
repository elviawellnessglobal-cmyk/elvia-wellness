const jwt = require("jsonwebtoken");
const User = require("../models/User");

/*
  OPTIONAL AUTH — used by checkout so login is NOT required to buy.

  • Valid token  -> req.user / req.userId / req.userEmail are set (same as userAuth).
  • No token, or an expired / invalid one -> the request continues as a GUEST
    (req.user stays undefined). A stale token must never block a purchase.
*/
module.exports = async function optionalAuth(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) return next();

    const token = header.split(" ")[1];
    if (!token) return next();

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded || !decoded.id) return next();

    const user = await User.findById(decoded.id).select("-password");
    if (!user) return next();

    req.user = user;
    req.userId = user._id;
    req.userEmail = user.email ? String(user.email).trim().toLowerCase() : null;
  } catch (err) {
    // expired / malformed token -> treat as guest
  }
  next();
};
