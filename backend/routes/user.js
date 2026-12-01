import { Router } from "express";
import { User } from "../models/index.js";
import checkAuth from "../middlewares/check-auth.js";
import checkRole from "../middlewares/check-role.js";
import { sendError } from "../utils/errors.js";
import { listOptions, pageOf } from "../utils/list-query.js";
import { uuidParam } from "../utils/uuid-param.js";

const router = new Router();

router.param("id", uuidParam);

// POST /api/users => inscription
router.post("", async (req, res) => {
    // On ne prend que les champs autorisés : un client ne doit jamais choisir son propre rôle
    const { email, password } = req.body ?? {};
    try {
        const user = await User.create({ email, password });
        res.status(201).json(user);
    } catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({ email: ["Cet email est déjà utilisé"] });
        }
        sendError(res, error);
    }
});

// GET /api/users/me => l'utilisateur connecté
router.get("/me", checkAuth, (req, res) => {
    res.json(req.user);
});

// Tout ce qui suit est réservé aux admins
router.use(checkAuth, checkRole("ADMIN"));

// GET /api/users?search=&sort=&page=&itemsPerPage=
router.get("", async (req, res) => {
    const options = listOptions(req.query, {
        sortable: ["email", "role", "createdAt"],
        searchable: "email",
        defaultSort: "email",
    });
    const result = await User.findAndCountAll(options);
    res.json(pageOf(result, options));
});

router.get("/:id", async (req, res) => {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.sendStatus(404);
    res.json(user);
});

// PATCH /api/users/:id { role } => promouvoir ou rétrograder
router.patch("/:id", async (req, res) => {
    // Un admin ne peut pas changer son propre rôle : il ne resterait plus d'admin pour corriger
    if (req.params.id === req.user.id) return res.status(422).json({ role: ["Tu ne peux pas changer ton propre rôle"] });

    const user = await User.findByPk(req.params.id);
    if (!user) return res.sendStatus(404);
    if (!["USER", "ADMIN"].includes(req.body?.role)) return res.status(422).json({ role: ["Rôle invalide"] });

    await user.update({ role: req.body.role });
    res.json(user);
});

router.delete("/:id", async (req, res) => {
    if (req.params.id === req.user.id) return res.status(422).json({ form: ["Tu ne peux pas supprimer ton propre compte"] });

    const deleted = await User.destroy({ where: { id: req.params.id } });
    if (!deleted) return res.sendStatus(404);
    res.sendStatus(204);
});

export default router;
