import { Router } from "express";
import { Recipe, User } from "../models/index.js";

// Sans auth : ce que la landing montre aux visiteurs. Uniquement les recettes publiques et des champs sans risque.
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
        // Uniquement la partie avant @ : l'email complet d'un auteur n'est pas une donnée publique
        return { ...rest, author: author.email.split("@")[0] };
    }));
});

export default router;
