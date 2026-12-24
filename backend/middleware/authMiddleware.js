const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Access denied. Please log in."
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Reject tokens created before token-version support.
    if (decoded.token_version === undefined) {
      return res.status(401).json({
        message: "Your session has expired. Please log in again."
      });
    }

    // Get the user's current token version from the database.
    const result = await pool.query(
      `SELECT id, role, token_version
       FROM users
       WHERE id = $1`,
      [decoded.id]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "User account not found. Please log in again."
      });
    }

    const user = result.rows[0];

    // Reject tokens issued before a password change.
    if (Number(decoded.token_version) !== Number(user.token_version)) {
      return res.status(401).json({
        message: "Your session has expired. Please log in again."
      });
    }

    req.user = {
      ...decoded,
      id: user.id,
      role: user.role
    };

    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token."
    });
  }
};

// Allow only admin users.
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      message: "Access denied. Admin privileges required."
    });
  }

  next();
};

module.exports = { protect, adminOnly };