import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.js";

const router = new Router();

// Protection brute force (cf. le TP attaque par dictionnaire du cours) : 5 connexions ratées
// par email et IP, puis 15 minutes d'attente.
// raccourci : en mémoire, remis à zéro au redémarrage et pas partagé entre instances, passer par Redis si l'API tourne sur plusieurs instances.
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;
const failures = new Map();

function attemptKey(req, email) {
    return `${req.ip}|${String(email).toLowerCase()}`;
}

function retryAfterSeconds(key) {
    const entry = failures.get(key);
    if (!entry) return 0;
    if (entry.resetAt <= Date.now()) {
        failures.delete(key);
        return 0;
    }
    return entry.count >= MAX_FAILURES ? Math.ceil((entry.resetAt - Date.now()) / 1000) : 0;
}

function recordFailure(key) {
    const entry = failures.get(key);
    if (entry && entry.resetAt > Date.now()) entry.count += 1;
    else failures.set(key, { count: 1, resetAt: Date.now() + WINDOW_MS });
}

// POST /api/security/login => renvoie un JWT
router.post("/login", async (req, res) => {
    const { email, password } = req.body ?? {};
    if (!email || !password) return res.sendStatus(401);

    const key = attemptKey(req, email);
    const wait = retryAfterSeconds(key);
    if (wait > 0) {
        res.set("Retry-After", String(wait));
        return res.status(429).json({ form: ["Trop de tentatives, réessaie dans quelques minutes."] });
    }

    const user = await User.findOne({ where: { email } });
    // Même 401 pour un email inconnu et un mauvais mot de passe : on ne révèle pas quels comptes existent
    if (!user || !(await bcrypt.compare(password, user.password))) {
        recordFailure(key);
        return res.sendStatus(401);
    }

    failures.delete(key);
    const token = jwt.sign(
        { role: user.role },
        process.env.JWT_SECRET,
        { subject: user.id, expiresIn: "2h" },
    );

    res.json({ token });
});

export default router;
