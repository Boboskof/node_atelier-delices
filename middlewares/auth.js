
import jwt from "jsonwebtoken"
import { Employe } from "../models/user.model.js"

const auth = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) {
        return res.status(401).json({ message: "Missing token" });
    }
    jwt.verify(token, process.env.SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ message: "Invalid token" });
        req.user = user;
        next();
    });
};

// Autoriser seulement certains postes d'employés
export const allowEmployePostes = (postesAutorises = []) => {
    return async (req, res, next) => {
        try {
            if (!req.user) {
                return res.status(401).json({ message: "Non authentifié" })
            }
            if (req.user.role !== 'employe') {
                return res.status(403).json({ message: "Accès réservé aux employés autorisés" })
            }
            const employe = await Employe.findById(req.user.id)
            if (!employe) {
                return res.status(404).json({ message: "Employé introuvable" })
            }
            // Normaliser accents et casse pour comparaison robuste
            const normalize = (str = '') => str
                .toString()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .toLowerCase()
                .trim()

            const normalizedAllowed = postesAutorises.map(normalize)
            const normalizedPoste = normalize(employe.poste)

            if (!normalizedAllowed.includes(normalizedPoste)) {
                return res.status(403).json({ message: "Poste non autorisé" })
            }
            next()
        } catch (error) {
            console.log(error)
            return res.status(500).json({ message: "Erreur serveur", error })
        }
    }
}

export default auth;
