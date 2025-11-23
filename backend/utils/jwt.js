
import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "devsecret";
export function signJwt(payload, opts = {}) {
  return jwt.sign(payload, SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d", ...opts });
}
export function verifyJwt(token) {
  return jwt.verify(token, SECRET);
}
