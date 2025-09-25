
import { Router } from "express";
import { createImage, getAllImages, getImageById, deleteImage } from "../controllers/image.controller.js"
import { uploadFlexible } from "../middlewares/multer.js"

const router = Router()

// Choix du middleware selon le nom du champ fichier
// Front:
//  - avatar coché  -> champ fichier 'avatar'
//  - avatar décoché -> champ fichier 'image'
// Accepte indifféremment 'image' ou 'avatar'; ?avatar=true force /uploadAvatar
router.post('/new', uploadFlexible.any(), (req, res, next) => {
  // Normaliser: placer un unique fichier dans req.file si utile
  if (!req.file && Array.isArray(req.files) && req.files.length > 0) {
    req.file = req.files[0]
  }
  next()
}, createImage)
router.get('/all', getAllImages)
router.get('/:id', getImageById)
router.delete('/:id', deleteImage)

export default router