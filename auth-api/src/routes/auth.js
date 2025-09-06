import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { readUsers, writeUsers } from "../lib/db.js";
import { signupSchema, loginSchema, parseOrThrow } from "../lib/validate.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

function toPublicUser(u) {
  return { id: u.id, email: u.email, name: u.name };
}

router.get("/health", (req, res) => res.json({ ok: true }));

router.post("/signup", async (req, res, next) => {
  try {
    const { name, email, password } = parseOrThrow(signupSchema, req.body);
    const users = readUsers();
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(400).json({ error: "User already exists" });
    }
    const hash = await bcrypt.hash(password, 10);
    const user = { id: Date.now().toString(), name, email, passwordHash: hash, createdAt: new Date().toISOString() };
    users.push(user);
    writeUsers(users);

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "1h" });
    res.json({ token, user: toPublicUser(user) });
  } catch (e) { next(e); }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = parseOrThrow(loginSchema, req.body);
    const users = readUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(400).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "1h" });
    res.json({ token, user: toPublicUser(user) });
  } catch (e) { next(e); }
});

router.get("/me", requireAuth, (req, res) => {
  const users = readUsers();
  const me = users.find(u => u.id === req.userId);
  if (!me) return res.status(404).json({ error: "User not found" });
  res.json({ user: toPublicUser(me) });
});

router.get("/all", (req, res) => {
  const users = readUsers();
  res.json(users.map(u => ({ id: u.id, name: u.name, email: u.email })));
});


export default router;
