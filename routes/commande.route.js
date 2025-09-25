
import { Router } from "express";
import { createCommande, getAllCommandes, getCommandeById, updateCommande, deleteCommande, getPanier, createPanier } from "../controllers/commande.controller.js"
import auth from "../middlewares/auth.js"

const router = Router()

router.post('/new', createCommande)
router.get('/panier', auth, getPanier)
router.post('/panier', auth, createPanier)
router.get('/all', getAllCommandes)
router.get('/:id', getCommandeById)
router.put('/:id', updateCommande)
router.delete('/:id', deleteCommande)

export default router