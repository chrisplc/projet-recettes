import jwt from "jsonwebtoken";
import User from "../models/user.js";

// on lit le token dans le header authorization
export default async function checkAuth(req, res, next) {
    const [type, token] = req.headers.authorization?.split(" ") ?? [];
    if (type !== "Bearer" || !token) return res.sendStatus(401);

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
        return res.sendStatus(401);
    }

    // on recharge le user depuis la bdd au cas ou il a ete suprime
    const user = await User.findByPk(payload.sub);
    if (!user) return res.sendStatus(401);

    req.user = user;
    next();
}
