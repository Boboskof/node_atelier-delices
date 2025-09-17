
import { Router } from "express";
import { createCommande, getAllCommandes, getCommandeById, updateCommande, deleteCommande } from "../controllers/commande.controller.js"

const router = Router()

router.post('/new', createCommande)
router.get('/all', getAllCommandes)
router.get('/:id', getCommandeById)
router.put('/:id', updateCommande)
router.delete('/:id', deleteCommande)

export default router