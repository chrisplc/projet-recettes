// À utiliser après checkAuth : checkRole("ADMIN") ne laisse passer que les admins
export default function checkRole(role) {
    return (req, res, next) => {
        if (req.user?.role !== role) return res.sendStatus(403);
        next();
    };
}
