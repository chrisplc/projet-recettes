import connection from "./db.js";
import User from "./user.js";
import Ingredient from "./ingredient.js";
import Recipe from "./recipe.js";
import RecipeIngredient from "./recipe-ingredient.js";
import ShoppingList from "./shopping-list.js";
import ShoppingListItem from "./shopping-list-item.js";

// Une recette appartient à son auteur, supprimée avec lui
User.hasMany(Recipe, { foreignKey: { name: "authorId", allowNull: false }, onDelete: "CASCADE" });
Recipe.belongsTo(User, { as: "author", foreignKey: "authorId" });

// Relation n-n Recipe <-> Ingredient via RecipeIngredient.
// Supprimer une recette supprime ses lignes, supprimer un ingrédient utilisé dans une recette est refusé.
Recipe.belongsToMany(Ingredient, { through: RecipeIngredient, foreignKey: "recipeId", otherKey: "ingredientId", onDelete: "CASCADE" });
Ingredient.belongsToMany(Recipe, { through: RecipeIngredient, foreignKey: "ingredientId", otherKey: "recipeId", onDelete: "RESTRICT" });

// Une liste de courses appartient à son propriétaire, supprimée avec lui
User.hasMany(ShoppingList, { foreignKey: { name: "ownerId", allowNull: false }, onDelete: "CASCADE" });
ShoppingList.belongsTo(User, { as: "owner", foreignKey: "ownerId" });

ShoppingList.hasMany(ShoppingListItem, { as: "items", foreignKey: { name: "shoppingListId", allowNull: false }, onDelete: "CASCADE" });
ShoppingListItem.belongsTo(ShoppingList, { foreignKey: "shoppingListId" });

// Un ingrédient encore utilisé dans une liste ne peut pas être supprimé (RESTRICT)
Ingredient.hasMany(ShoppingListItem, { foreignKey: { name: "ingredientId", allowNull: false }, onDelete: "RESTRICT" });
ShoppingListItem.belongsTo(Ingredient, { foreignKey: "ingredientId" });

export { connection, User, Ingredient, Recipe, RecipeIngredient, ShoppingList, ShoppingListItem };
