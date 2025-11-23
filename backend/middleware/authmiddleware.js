// // src/middlewares/auth.middleware.js
// import { verifyJwt } from "../utils/jwt.js";

// export default function requireAuth(req, res, next) {
//   const auth = req.headers.authorization;
//   if (!auth) return res.status(401).json({ error: "Authorization required" });
//   const token = auth.split(" ")[1];
//   try {
//     const payload = verifyJwt(token);
//     req.user = payload;
//     return next();
//   } catch (err) {
//     return res.status(401).json({ error: "Invalid token" });
//   }
// }

// src/middleware/authmiddleware.js
import { verifyJwt } from "../utils/jwt.js";

export default function requireAuth(req, res, next) {
  const auth = req.headers.authorization;

  if (!auth) {
    return res.status(401).json({ error: "Authorization required" });
  }

  const token = auth.split(" ")[1];

  try {
    const payload = verifyJwt(token);
    req.user = payload;
    return next();
  } catch (err) {
    console.error("Auth error:", err);
    return res.status(401).json({ error: "Invalid token" });
  }
}
