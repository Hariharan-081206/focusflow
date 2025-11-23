// // src/middlewares/error.middleware.js
// export default function errorHandler(err, req, res, next) {
//   console.error(err);
//   res.status(500).json({ error: "Internal server error" });
// }

// src/middleware/errormiddleware.js
export default function errorHandler(err, req, res, _next) {
  console.error("Unhandled error:", err);

  // Optionally avoid leaking stack traces in production
  res.status(500).json({
    error: "Internal server error",
  });
}
