
import { Router } from "express";
import { createProduit, getAllProduits, getProduitById, updateProduit, deleteProduit, addImages, removeImages } from "../controllers/produit.controller.js"
import auth, { allowEmployePostes } from "../middlewares/auth.js"

const router = Router()

// Seuls chef patissier et second patissier peuvent créer des produits
router.post('/new', auth, allowEmployePostes(['chef patissier', 'second patissier']), createProduit)
router.get('/all', getAllProduits)
router.get('/:id', getProduitById)
router.put('/:id', updateProduit)
router.delete('/:id', deleteProduit)
router.put('/add/:id', addImages)
router.delete('/remove/:id', removeImages)

export default router