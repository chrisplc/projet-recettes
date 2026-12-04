import { createHash } from "node:crypto";
import { connection, Ingredient, Recipe, User } from "./models/index.js";

// donnees de test : un admin et des ingredients, on peut le relancer sans risque
const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@recettes.dev";
const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "admin1234";

const ingredients = [
    ["Farine", "g"], ["Sucre", "g"], ["Beurre", "g"], ["Œuf", "pièce"], ["Lait", "ml"],
    ["Sel", "g"], ["Poivre", "g"], ["Huile d'olive", "ml"], ["Tomate", "pièce"], ["Oignon", "pièce"],
    ["Ail", "gousse"], ["Pâtes", "g"], ["Riz", "g"], ["Poulet", "g"], ["Crème fraîche", "ml"],
    ["Fromage râpé", "g"], ["Chocolat noir", "g"], ["Levure chimique", "g"], ["Carotte", "pièce"], ["Pomme de terre", "pièce"],
    ["Haricots blancs secs", "g"], ["Haricots rouges secs", "g"], ["Lentilles", "g"], ["Pois chiches", "g"], ["Mloukhia en poudre", "g"],
    ["Bœuf", "g"], ["Agneau", "g"], ["Poisson blanc", "g"], ["Poisson séché (guedj)", "g"], ["Thon à l'huile", "g"],
    ["Concentré de tomate", "g"], ["Pâte d'arachide", "g"], ["Huile végétale", "ml"], ["Huile de palme", "ml"], ["Harissa", "g"],
    ["Cumin", "g"], ["Paprika", "g"], ["Cannelle", "g"], ["Gingembre en poudre", "g"], ["Carvi", "g"],
    ["Laurier", "feuille"], ["Coriandre fraîche", "g"], ["Persil", "g"], ["Menthe fraîche", "g"], ["Piment", "pièce"],
    ["Bouillon cube", "pièce"], ["Navet", "pièce"], ["Chou", "pièce"], ["Aubergine", "pièce"], ["Patate douce", "pièce"],
    ["Manioc", "g"], ["Gombo", "g"], ["Riz brisé", "g"], ["Nouilles rechta", "g"], ["Levure boulangère", "g"],
    ["Olives noires", "g"], ["Citron", "pièce"], ["Fleurs d'hibiscus séchées", "g"], ["Sucre vanillé", "g"], ["Eau de fleur d'oranger", "ml"],
    ["Pruneaux", "g"], ["Amandes", "g"], ["Miel", "g"], ["Graines de sésame", "g"],
];

const [admin, created] = await User.findOrCreate({
    where: { email: adminEmail },
    defaults: { password: adminPassword, role: "ADMIN" },
});
if (!created && admin.role !== "ADMIN") await admin.update({ role: "ADMIN" });
console.log(`Admin: ${adminEmail}${created ? " (créé)" : " (existait déjà)"}`);

for (const [name, unit] of ingredients) {
    await Ingredient.findOrCreate({ where: { name }, defaults: { unit } });
}
console.log(`${ingredients.length} ingrédients en base`);

const unsplash = (id) => `https://images.unsplash.com/${id}?w=1200&q=80&auto=format&fit=crop`;
const commons = (file) => {
    const name = file.replaceAll(" ", "_");
    const hash = createHash("md5").update(name).digest("hex");
    const encoded = encodeURIComponent(name);
    return `https://upload.wikimedia.org/wikipedia/commons/thumb/${hash[0]}/${hash.slice(0, 2)}/${encoded}/960px-${encoded}`;
};

const recipes = [
    {
        title: "Loubia",
        description: "Haricots blancs mijotés dans une sauce tomate au cumin. Le plat d'hiver qu'on sauce avec du pain.",
        imageUrl: unsplash("photo-1715216795372-96f10d70f87d"),
        steps: "Faire tremper les haricots une nuit dans l'eau froide, puis les égoutter.\nDans une cocotte, faire revenir l'oignon haché dans l'huile d'olive 5 minutes.\nAjouter l'ail écrasé, le cumin, le paprika, les tomates râpées et le concentré de tomate. Cuire 5 minutes.\nAjouter les haricots, le laurier, le sel et le poivre, puis couvrir d'eau à hauteur.\nLaisser mijoter à couvert 1 h 30 à feu doux, jusqu'à ce que les haricots soient fondants et la sauce épaisse.\nParsemer de coriandre et servir avec du pain.",
        lines: [["Haricots blancs secs", 400], ["Oignon", 1], ["Ail", 3], ["Tomate", 2], ["Concentré de tomate", 30], ["Huile d'olive", 40], ["Cumin", 5], ["Paprika", 5], ["Laurier", 2], ["Sel", 6], ["Poivre", 2], ["Coriandre fraîche", 15]],
    },
    {
        title: "Laâdès",
        description: "Lentilles mijotées avec carotte et pomme de terre, relevées au cumin. Simple, nourrissant et pas cher.",
        imageUrl: unsplash("photo-1552298013-de2af4b94854"),
        steps: "Rincer les lentilles à l'eau froide.\nDans une marmite, faire revenir l'oignon haché dans l'huile d'olive 5 minutes.\nAjouter l'ail écrasé, le cumin, le paprika, le concentré de tomate et la tomate râpée. Cuire 3 minutes.\nAjouter les lentilles, la carotte et la pomme de terre coupées en dés, le laurier, le sel et le poivre.\nCouvrir de 1,2 l d'eau et laisser mijoter 40 minutes à feu doux, jusqu'à ce que les lentilles soient tendres.\nServir chaud avec un filet d'huile d'olive, la coriandre ciselée et du pain.",
        lines: [["Lentilles", 400], ["Oignon", 1], ["Ail", 3], ["Tomate", 1], ["Concentré de tomate", 20], ["Carotte", 1], ["Pomme de terre", 1], ["Huile d'olive", 30], ["Cumin", 5], ["Paprika", 5], ["Laurier", 1], ["Sel", 6], ["Poivre", 2], ["Coriandre fraîche", 10]],
    },
    {
        title: "Mloukhia",
        description: "Bœuf mijoté dans une sauce de corète noire et fondante, cuite des heures à feu très doux.",
        imageUrl: commons("ملوخية تونسية.JPG"),
        steps: "Dans une grande marmite, délayer la poudre de mloukhia dans l'huile d'olive jusqu'à obtenir une pâte lisse.\nAjouter 2 l d'eau tiède petit à petit en fouettant, puis le laurier. Cuire 1 heure à feu doux en remuant souvent pour que ça n'attache pas.\nPendant ce temps, faire dorer le bœuf coupé en gros cubes avec l'ail écrasé, le carvi, la harissa, le sel et le poivre.\nAjouter la viande dans la mloukhia et poursuivre 3 heures à feu très doux en remuant régulièrement. Rajouter un peu d'eau si la sauce devient trop épaisse.\nLa mloukhia est prête quand l'huile remonte à la surface et que la sauce est bien noire.\nServir chaud avec du pain.",
        lines: [["Mloukhia en poudre", 100], ["Huile d'olive", 250], ["Bœuf", 800], ["Ail", 6], ["Laurier", 2], ["Carvi", 5], ["Harissa", 15], ["Sel", 8], ["Poivre", 2]],
    },
    {
        title: "Fricassé",
        description: "Petits pains frits garnis de thon, pomme de terre, œuf dur, olives et harissa. Le casse-croûte tunisien, pour 16 pièces.",
        imageUrl: commons("Le fricassé.JPG"),
        steps: "Mélanger la farine, la levure, le sucre et le sel. Ajouter 1 œuf, l'huile d'olive et environ 250 ml d'eau tiède, puis pétrir 10 minutes jusqu'à obtenir une pâte souple.\nCouvrir et laisser lever 1 heure dans un endroit tiède.\nDiviser la pâte en 16 boules, les façonner en petits pains allongés et laisser lever encore 30 minutes sur un plan fariné.\nPendant ce temps, cuire les pommes de terre à l'eau et faire durcir 2 œufs, puis couper le tout en petits dés.\nFrire les petits pains dans l'huile à 170 °C, 1 à 2 minutes par face, jusqu'à ce qu'ils soient bien dorés. Égoutter sur du papier absorbant.\nOuvrir chaque pain sur le côté, tartiner de harissa, garnir de pomme de terre, de thon émietté, d'œuf dur et d'olives, puis ajouter un filet de citron.",
        lines: [["Farine", 500], ["Levure boulangère", 10], ["Sucre", 5], ["Sel", 8], ["Œuf", 3], ["Huile d'olive", 30], ["Huile végétale", 1000], ["Pomme de terre", 2], ["Thon à l'huile", 200], ["Olives noires", 60], ["Harissa", 30], ["Citron", 1]],
    },
    {
        title: "Rechta",
        description: "Nouilles fraîches cuites à la vapeur, nappées d'une sauce blanche au poulet, navets et pois chiches, parfumée à la cannelle.",
        imageUrl: commons("20161201 211344 rechta.jpg"),
        steps: "La veille, faire tremper les pois chiches dans l'eau froide.\nDans une marmite, faire revenir le poulet en morceaux et l'oignon râpé dans l'huile et le beurre, avec le sel, le poivre et la cannelle.\nAjouter les pois chiches égouttés, couvrir de 2 l d'eau et cuire 40 minutes.\nAjouter les navets coupés en quartiers et poursuivre 20 minutes.\nPendant ce temps, huiler la rechta et la cuire à la vapeur au-dessus du bouillon, 3 fois 10 minutes, en l'arrosant d'une louche de bouillon et en l'aérant entre chaque passage.\nServir la rechta dans un grand plat, arrosée de sauce, avec le poulet, les navets, les pois chiches et une pincée de cannelle.",
        lines: [["Nouilles rechta", 500], ["Poulet", 1000], ["Pois chiches", 150], ["Navet", 3], ["Oignon", 1], ["Beurre", 30], ["Huile d'olive", 30], ["Cannelle", 5], ["Sel", 8], ["Poivre", 3]],
    },
];

await Recipe.destroy({ where: { authorId: admin.id, title: ["Pancakes moelleux", "Pizza tomate et fromage", "Bowl de légumes"] } });

for (const { lines, ...data } of recipes) {
    const [recipe, recipeCreated] = await Recipe.findOrCreate({
        where: { title: data.title, authorId: admin.id },
        defaults: { ...data, visibility: "PUBLIC" },
    });
    if (!recipeCreated) continue;
    for (const [name, quantity] of lines) {
        const ingredient = await Ingredient.findOne({ where: { name } });
        await recipe.addIngredient(ingredient, { through: { quantity } });
    }
}
console.log(`${recipes.length} recettes publiques d'exemple en base`);

await connection.close();
