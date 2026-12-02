import { Router } from "express";
import { Recipe, User } from "../models/index.js";

// routes sans auth pour la page d'acceuil
const router = new Router();

router.get("/recipes", async (req, res) => {
    const recipes = await Recipe.findAll({
        where: { visibility: "PUBLIC" },
        attributes: ["id", "title", "description", "imageUrl", "createdAt"],
        include: [{ model: User, as: "author", attributes: ["email"] }],
        order: [["createdAt", "DESC"]],
        limit: 6,
    });
    res.json(recipes.map((recipe) => {
        const { author, ...rest } = recipe.toJSON();
        // on garde que le debut de l'email (avant le @)
        return { ...rest, author: author.email.split("@")[0] };
    }));
});

export default router;
