import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

// 🔒 Protect routes — only allow requests with valid access token
export const protect = async (req, res, next) => {
  let token;

  // Check Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach user to request (without password)
      req.user = await User.findById(decoded.id).select("-password");
//console.log("🔍 User role from token:", req.user.role);
      if (!req.user) {
        return res.status(401).json({ message: "User not found" });
      }

      next(); // user is authenticated
    } catch (err) {
      console.error("Auth error:", err);
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }
};

// 🎯 Role-based access control
// export const authorizeRoles = (...roles) => {
//   return (req, res, next) => {
//     if (!req.user) {
//       return res.status(401).json({ message: "Not authorized" });
//     }
//     if (!roles.includes(req.user.role)) 
//       {
//       return res.status(403).json({
//         message: `Access denied: ${req.user.role} cannot perform this action`,
//       });
//     }
//     next();
//   };
// };
// middleware/authorizeRoles.js
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {

    // If no logged in user
    if (!req.user) {
      return res.status(401).json({ message: "Not authorized. No user found." });
    }

    // Normalize role for safe comparison
    const userRole = req.user.role?.trim().toLowerCase();
    const normalizedAllowed = allowedRoles.map(r => r.toLowerCase());

    console.log("🔍 Role Check:", {
      userRole,
      allowed: normalizedAllowed
    });

    // Check permission
    if (!normalizedAllowed.includes(userRole)) {
      return res.status(403).json({
        message: `Access denied: ${req.user.role} is not allowed to perform this action`,
      });
    }

    // Authorized → continue
    next();
  };
};


