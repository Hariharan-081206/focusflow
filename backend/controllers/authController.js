// src/controllers/auth.controller.js
// Uploaded reference (for context): /mnt/data/367de7e7-438f-429e-b469-0d9e95c5a1fe.png

import * as authService from "../services//authservices.js";
import { googleLogin } from "../services/authservices.js";

/**
 * Register (email + password)
 * POST /api/auth/register
 */
export async function register(req, res) {
  try { 
    const { name, email, password } = req.body;
    const result = await authService.registerUser({ name, email, password });
    res.status(201).json(result);
  } catch (err) {
    console.error("auth.register:", err.message);
    res.status(400).json({ error: err.message });
  }
}

/**
 * Login (email + password)
 * POST /api/auth/login
 */
export async function login(req, res) {
  try {
    const { email, password } = req.body;
    const result = await authService.loginUser({ email, password });
    res.json(result);
  } catch (err) {
    console.error("auth.login:", err.message);
    res.status(401).json({ error: "Invalid credentials" });
  }
}

/**
 * Google Auth (id_token from client)
 * POST /api/auth/google
 * body: { idToken: "..." }
 */
export async function googleAuth(req, res) {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ error: "idToken required" });

    const result = await googleLogin({ idToken });
    return res.status(200).json(result);
  } catch (err) {
    console.error("Google Login Error:", err);
    return res.status(500).json({ error: "Google login failed" });
  }
}
