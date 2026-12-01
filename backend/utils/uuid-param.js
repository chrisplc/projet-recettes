const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Handler router.param : un id mal formé donne une 404, pas une erreur Postgres transformée en 500
export function uuidParam(req, res, next, value) {
    if (!UUID.test(value)) return res.sendStatus(404);
    next();
}

export function isUuid(value) {
    return typeof value === "string" && UUID.test(value);
}
