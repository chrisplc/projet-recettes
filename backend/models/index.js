import connection from "./db.js";
import User from "./user.js";
import Ingredient from "./ingredient.js";
import Recipe from "./recipe.js";
import RecipeIngredient from "./recipe-ingredient.js";
import ShoppingList from "./shopping-list.js";
import ShoppingListItem from "./shopping-list-item.js";

// une recette appartient a un user
User.hasMany(Recipe, { foreignKey: { name: "authorId", allowNull: false }, onDelete: "CASCADE" });
Recipe.belongsTo(User, { as: "author", foreignKey: "authorId" });

// relation n-n entre recette et ingredient
Recipe.belongsToMany(Ingredient, { through: RecipeIngredient, foreignKey: "recipeId", otherKey: "ingredientId", onDelete: "CASCADE" });
Ingredient.belongsToMany(Recipe, { through: RecipeIngredient, foreignKey: "ingredientId", otherKey: "recipeId", onDelete: "RESTRICT" });

// pareil pour les listes de courses
User.hasMany(ShoppingList, { foreignKey: { name: "ownerId", allowNull: false }, onDelete: "CASCADE" });
ShoppingList.belongsTo(User, { as: "owner", foreignKey: "ownerId" });

ShoppingList.hasMany(ShoppingListItem, { as: "items", foreignKey: { name: "shoppingListId", allowNull: false }, onDelete: "CASCADE" });
ShoppingListItem.belongsTo(ShoppingList, { foreignKey: "shoppingListId" });

// on peut pas supprimer un ingredient qui est dans une liste (RESTRICT)
Ingredient.hasMany(ShoppingListItem, { foreignKey: { name: "ingredientId", allowNull: false }, onDelete: "RESTRICT" });
ShoppingListItem.belongsTo(Ingredient, { foreignKey: "ingredientId" });

export { connection, User, Ingredient, Recipe, RecipeIngredient, ShoppingList, ShoppingListItem };
