// // src/services/auth.service.js
// import User from "../models/userModel.js";
// import { signJwt } from "../utils/jwt.js";
// import bcrypt from "bcryptjs";
// import { OAuth2Client } from "google-auth-library";

// // Google OAuth client
// const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// /* ------------------------------------------------------
//    REGISTER (Email + Password)
// ------------------------------------------------------ */
// export async function registerUser({ name, email, password }) {
//   const existing = await User.findOne({ email }).exec();
//   if (existing) throw new Error("Email already registered");

//   const hash = await bcrypt.hash(password, 10);

//   const user = await User.create({
//     name,
//     email,
//     passwordHash: hash,
//     provider: "local",
//     emailVerified: true
//   });

//   const token = signJwt({ sub: user._id, provider: "local" });

//   return { user, token };
// }

// /* ------------------------------------------------------
//    LOGIN (Email + Password)
// ------------------------------------------------------ */
// export async function loginUser({ email, password }) {
//   const user = await User.findOne({ email }).exec();
//   if (!user) throw new Error("Invalid credentials");

//   const ok = await bcrypt.compare(password, user.passwordHash || "");
//   if (!ok) throw new Error("Invalid credentials");

//   const token = signJwt({ sub: user._id, provider: "local" });

//   return { user, token };
// }

// /* ------------------------------------------------------
//    GOOGLE LOGIN (Google One Tap / Google Sign-in ID Token)
// ------------------------------------------------------ */
// export async function googleLogin({ idToken }) {
//   // 1) Verify the token with Google
//   const ticket = await googleClient.verifyIdToken({
//     idToken,
//     audience: process.env.GOOGLE_CLIENT_ID
//   });

//   const payload = ticket.getPayload();
//   const {
//     sub: googleId,
//     email,
//     name,
//     picture,
//     email_verified
//   } = payload;

//   // 2) see if user already exists (providerId or email)
//   let user = await User.findOne({
//     $or: [
//       { provider: "google", providerId: googleId },
//       { email }
//     ]
//   }).exec();

//   // 3) create or update user
//   if (!user) {
//     user = await User.create({
//       name,
//       email,
//       provider: "google",
//       providerId: googleId,
//       avatarUrl: picture || "",
//       emailVerified: !!email_verified,
//       providerData: payload
//     });
//   } else {
//     // update existing user with Google data
//     user.provider = "google";
//     user.providerId = googleId;
//     user.avatarUrl = user.avatarUrl || picture || "";
//     user.emailVerified = user.emailVerified || !!email_verified;
//     user.providerData = { ...(user.providerData || {}), ...payload };
//     await user.save();
//   }

//   // 4) generate your backend JWT
//   const token = signJwt({
//     sub: user._id,
//     provider: "google"
//   });

//   return { user, token };
// }

// src/services/auth.service.js
import User from "../models/userModel.js";
import { signJwt } from "../utils/jwt.js";
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

/* ------------------------------------------------------
   Helper: sanitize user object to remove sensitive fields
------------------------------------------------------ */
function sanitizeUser(userDoc) {
  if (!userDoc) return null;
  const u = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
  // remove fields we never want to send to clients
  delete u.passwordHash;
  delete u.__v;
  delete u.providerData; // optional: remove provider data payload if you don't want to expose it
  return u;
}

/* ------------------------------------------------------
   REGISTER (Email + Password)
------------------------------------------------------ */
export async function registerUser({ name, email, password }) {
  if (!email || !password) throw new Error("Email and password are required");

  const existing = await User.findOne({ email }).exec();
  if (existing) throw new Error("Email already registered");

  const hash = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    passwordHash: hash,
    provider: "local",
    emailVerified: true,
  });

  const token = signJwt({ sub: user._id.toString(), provider: "local" });

  return { user: sanitizeUser(user), token };
}

/* ------------------------------------------------------
   LOGIN (Email + Password)
------------------------------------------------------ */
export async function loginUser({ email, password }) {
  if (!email || !password) throw new Error("Email and password are required");

  const user = await User.findOne({ email }).exec();
  if (!user) throw new Error("Invalid credentials");

  // If the user signed up with OAuth and has no password, block password login
  if (!user.passwordHash) {
    throw new Error("Account registered via social login; please use Google sign-in");
  }

  const ok = await bcrypt.compare(password, user.passwordHash || "");
  if (!ok) throw new Error("Invalid credentials");

  const token = signJwt({ sub: user._id.toString(), provider: "local" });

  return { user: sanitizeUser(user), token };
}

/* ------------------------------------------------------
   GOOGLE LOGIN (Google One Tap / Google Sign-in ID Token)
------------------------------------------------------ */
export async function googleLogin({ idToken }) {
  if (!idToken) throw new Error("idToken is required");

  // 1) Verify the token with Google
  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket && ticket.getPayload ? ticket.getPayload() : null;
  if (!payload) throw new Error("Invalid Google ID token");

  const {
    sub: googleId,
    email,
    name,
    picture,
    email_verified,
  } = payload;

  if (!email) {
    // In very rare cases some Google accounts may not expose email
    throw new Error("Google account does not provide an email address");
  }

  // 2) see if user already exists (providerId or email)
  let user = await User.findOne({
    $or: [
      { provider: "google", providerId: googleId },
      { email }, // this may find local users; decide linking policy below
    ],
  }).exec();

  // 3) create or update user
  if (!user) {
    user = await User.create({
      name,
      email,
      provider: "google",
      providerId: googleId,
      avatarUrl: picture || "",
      emailVerified: !!email_verified,
      providerData: payload,
    });
  } else {
    // If user exists but was originally created as 'local' with same email,
    // you might want to link the googleId to the existing account instead of creating a new one.
    // Here we attach google info to the found user.
    // Be careful if you want to enforce that local users must verify ownership before linking.
    user.provider = "google";
    user.providerId = googleId;
    user.avatarUrl = user.avatarUrl || picture || "";
    user.emailVerified = user.emailVerified || !!email_verified;
    user.providerData = { ...(user.providerData || {}), ...payload };
    await user.save();
  }

  // 4) generate your backend JWT
  const token = signJwt({
    sub: user._id.toString(),
    provider: "google",
  });

  return { user: sanitizeUser(user), token };
}

