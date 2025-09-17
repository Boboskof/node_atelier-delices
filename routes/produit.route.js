
import { Router } from "express";
import { createProduit, getAllProduits, getProduitById, updateProduit, deleteProduit } from "../controllers/produit.controller.js"

const router = Router()

router.post('/new', createProduit)
router.get('/all', getAllProduits)
router.get('/:id', getProduitById)
router.put('/:id', updateProduit)
router.delete('/:id', deleteProduit)

export default router