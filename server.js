import express from "express";
import cors from "cors";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import crypto from "crypto";
import fs from "fs";

// Initialize Express
const app = express();
app.use(express.json());
app.use(cors()); // allow frontend requests

// Load Firebase credentials
const serviceAccount = JSON.parse(fs.readFileSync("./serviceAccountKey.json", "utf8"));
initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();

// Admin secret
const ADMIN_SECRET = "Cherrysultimatekey";

// ----------------------
// Key functions
// ----------------------
async function generateKey(durationHours = 24) {
  const key = crypto.randomBytes(8).toString("hex");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + durationHours * 60 * 60 * 1000);

  await db.collection("keys").doc(key).set({
    key,
    createdAt: now,
    expiresAt,
    used: false,
    userId: null,
    ip: null
  });

  return { key, expiresAt };
}

async function validateKey(key, userId, ipAddress) {
  const doc = await db.collection("keys").doc(key).get();
  if (!doc.exists) return false;

  const data = doc.data();
  const now = new Date();

  if (data.expiresAt.toDate() < now) return false;
  if (data.ip && data.ip !== ipAddress) return false;

  if (!data.used) {
    await db.collection("keys").doc(key).update({
      used: true,
      userId,
      ip: ipAddress
    });
  }

  return true;
}

// ----------------------
// API Endpoints
// ----------------------

// Generate Key
app.post("/generateKey", async (req, res) => {
  const { adminToken, durationHours } = req.body;

  if (adminToken !== ADMIN_SECRET) {
    return res.status(403).json({ error: "Unauthorized" });
  }

  try {
    const data = await generateKey(durationHours || 24);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Validate Key
app.post("/validateKey", async (req, res) => {
  const { key, userId } = req.body;
  const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress;

  try {
    const valid = await validateKey(key, userId, ip);
    res.json({ valid, expiresAt: valid ? new Date(Date.now() + 24*60*60*1000) : null });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
