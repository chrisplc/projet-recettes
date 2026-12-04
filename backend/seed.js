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
    {
        title: "Mafé",
        description: "Bœuf mijoté dans une sauce onctueuse à la pâte d'arachide et à la tomate, servi avec du riz blanc.",
        imageUrl: unsplash("photo-1720949579179-b4d04403f548"),
        steps: "Faire dorer la viande coupée en cubes dans l'huile chaude, puis ajouter les oignons émincés et l'ail écrasé. Cuire 5 minutes.\nAjouter les tomates coupées et le concentré de tomate, puis cuire 10 minutes en remuant.\nDélayer la pâte d'arachide dans 1 l d'eau chaude et verser dans la marmite avec les bouillons émiettés, le laurier et le piment entier.\nLaisser mijoter 45 minutes à feu doux en remuant souvent, car la sauce attache vite.\nAjouter les carottes et la patate douce en gros morceaux, puis cuire encore 30 minutes, jusqu'à ce que l'huile remonte à la surface.\nPendant ce temps, cuire le riz. Retirer le piment, rectifier le sel et servir.",
        lines: [["Bœuf", 800], ["Pâte d'arachide", 250], ["Concentré de tomate", 70], ["Tomate", 2], ["Oignon", 2], ["Ail", 3], ["Carotte", 2], ["Patate douce", 1], ["Piment", 1], ["Bouillon cube", 2], ["Laurier", 1], ["Huile végétale", 40], ["Riz", 400], ["Sel", 5], ["Poivre", 2]],
    },
    {
        title: "Thiéboudienne (tieb)",
        description: "Le plat national du Sénégal. Du riz cuit dans un bouillon à la tomate, avec du poisson farci et plein de légumes.",
        imageUrl: commons("Assiette de Thiéboudiène.jpg"),
        steps: "Piler le persil avec 2 gousses d'ail, un piment, du sel et du poivre pour faire le roff. Entailler le poisson et glisser le roff dans les entailles.\nFaire frire le poisson dans l'huile chaude 3 minutes par face, puis le réserver.\nDans la même huile, faire revenir les oignons émincés et le reste de l'ail 5 minutes. Ajouter le concentré de tomate dilué dans un peu d'eau et cuire 10 minutes en remuant.\nVerser 2,5 l d'eau, ajouter le guedj, les bouillons et le second piment, puis porter à ébullition.\nAjouter les légumes en gros morceaux en commençant par les plus longs à cuire (manioc, chou, carottes, navet), puis l'aubergine, la patate douce, les gombos et le poisson. Cuire 30 à 40 minutes en retirant chaque élément dès qu'il est cuit.\nLaver le riz plusieurs fois. Garder un bol de sauce, puis verser le riz dans le bouillon restant, qui doit juste le couvrir. Cuire à couvert 25 à 30 minutes à feu doux.\nServir le riz dans un grand plat avec le poisson et les légumes par-dessus, le citron et le bol de sauce à côté.",
        lines: [["Poisson blanc", 1000], ["Riz brisé", 600], ["Concentré de tomate", 140], ["Oignon", 2], ["Ail", 4], ["Persil", 30], ["Piment", 2], ["Poisson séché (guedj)", 30], ["Bouillon cube", 2], ["Carotte", 2], ["Chou", 0.5], ["Manioc", 300], ["Navet", 1], ["Aubergine", 1], ["Patate douce", 1], ["Gombo", 100], ["Huile végétale", 150], ["Citron", 1], ["Sel", 5], ["Poivre", 3]],
    },
    {
        title: "Madessu",
        description: "Haricots rouges mijotés à l'huile de palme avec oignon et tomate, comme à Kinshasa. Avec du riz ou de la chikwangue.",
        imageUrl: unsplash("photo-1602873520153-ec56ca3c205b"),
        steps: "Faire tremper les haricots une nuit dans l'eau froide, puis les égoutter.\nLes cuire dans une grande casserole d'eau non salée 1 h à 1 h 30, jusqu'à ce qu'ils soient tendres. Garder 500 ml d'eau de cuisson.\nDans une marmite, chauffer l'huile de palme et faire revenir les oignons émincés et l'ail 5 minutes.\nAjouter les tomates coupées et le concentré de tomate, puis cuire 10 minutes.\nAjouter les haricots, l'eau de cuisson gardée, le bouillon émietté, le piment entier, le sel et le poivre.\nLaisser mijoter 20 minutes en écrasant une partie des haricots pour épaissir la sauce, puis servir avec le riz.",
        lines: [["Haricots rouges secs", 500], ["Huile de palme", 100], ["Oignon", 2], ["Ail", 2], ["Tomate", 3], ["Concentré de tomate", 30], ["Bouillon cube", 1], ["Piment", 1], ["Riz", 400], ["Sel", 5], ["Poivre", 2]],
    },
    {
        title: "Bissap",
        description: "Boisson glacée aux fleurs d'hibiscus, à la menthe et à la fleur d'oranger. Pour 2 litres, à préparer la veille.",
        imageUrl: unsplash("photo-1563636680-28d36aeb83a4"),
        steps: "Rincer rapidement les fleurs d'hibiscus à l'eau froide.\nPorter 2 l d'eau à ébullition, couper le feu, puis ajouter les fleurs et la menthe. Laisser infuser 20 minutes.\nFiltrer en pressant bien les fleurs.\nAjouter le sucre, le sucre vanillé et l'eau de fleur d'oranger, puis remuer jusqu'à ce que le sucre soit dissous.\nMettre au frais au moins 4 heures et servir bien glacé.",
        lines: [["Fleurs d'hibiscus séchées", 100], ["Menthe fraîche", 15], ["Sucre", 200], ["Sucre vanillé", 15], ["Eau de fleur d'oranger", 15]],
    },
    {
        title: "Tajine aux pruneaux",
        description: "Agneau fondant aux pruneaux, au miel et à la cannelle, avec des amandes grillées. Le sucré-salé des grandes occasions.",
        imageUrl: unsplash("photo-1643019237176-8ae0859f1123"),
        steps: "Dans un tajine ou une cocotte, faire dorer l'agneau en morceaux dans l'huile et le beurre avec les oignons émincés.\nAjouter le gingembre, la moitié de la cannelle, le sel, le poivre et la coriandre, puis 500 ml d'eau. Couvrir et laisser mijoter 1 h 30 à feu doux.\nFaire tremper les pruneaux 15 minutes dans de l'eau chaude, puis les égoutter.\nLes cuire 15 minutes dans une petite casserole avec une louche de sauce, le miel, le reste de cannelle et l'eau de fleur d'oranger.\nFaire griller les amandes et les graines de sésame à sec dans une poêle.\nAjouter les pruneaux à la viande, laisser réduire la sauce 10 minutes, puis parsemer d'amandes et de sésame. Servir avec du pain.",
        lines: [["Agneau", 1000], ["Pruneaux", 250], ["Oignon", 2], ["Beurre", 30], ["Huile d'olive", 30], ["Gingembre en poudre", 5], ["Cannelle", 5], ["Miel", 40], ["Eau de fleur d'oranger", 10], ["Amandes", 80], ["Graines de sésame", 10], ["Coriandre fraîche", 10], ["Sel", 8], ["Poivre", 2]],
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
