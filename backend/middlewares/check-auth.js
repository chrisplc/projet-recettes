import jwt from "jsonwebtoken";
import User from "../models/user.js";

// Lit "Authorization: Bearer <token>" et met l'utilisateur connecté dans req.user
export default async function checkAuth(req, res, next) {
    const [type, token] = req.headers.authorization?.split(" ") ?? [];
    if (type !== "Bearer" || !token) return res.sendStatus(401);

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
        return res.sendStatus(401);
    }

    // Recharge depuis la base : un utilisateur supprimé ou un rôle modifié est pris en compte tout de suite
    const user = await User.findByPk(payload.sub);
    if (!user) return res.sendStatus(401);

    req.user = user;
    next();
}
