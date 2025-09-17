
import { Router } from "express";
import { createAvisProduit, getAllAvisProduits, getAvisProduitById, updateAvisProduit, deleteAvisProduit } from "../controllers/avisProduit.controller.js"

const router = Router()

router.post('/new', createAvisProduit)
router.get('/all', getAllAvisProduits)
router.get('/:id', getAvisProduitById)
router.put('/:id', updateAvisProduit)
router.delete('/:id', deleteAvisProduit)

export default router