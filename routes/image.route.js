
import { Router } from "express";
import { createImage, getAllImages, getImageById, deleteImage } from "../controllers/image.controller.js"
import { upload, uploadAvatar } from "../middlewares/multer.js"

const router = Router()

// Choix du middleware selon le nom du champ fichier
// Front:
//  - avatar coché  -> champ fichier 'avatar'
//  - avatar décoché -> champ fichier 'image'
router.post('/new', (req, res, next) => {
  // On tente d'exécuter les deux middlewares en cascade selon la présence du champ
  // Si le champ 'avatar' existe, on utilise uploadAvatar.single('avatar')
  // Sinon on retombe sur upload.single('image')
  uploadAvatar.single('avatar')(req, res, (err) => {
    if (err) return next(err)
    if (req.file && req.file.fieldname === 'avatar') return next()
    // Pas d'avatar, on tente l'upload standard
    upload.single('image')(req, res, next)
  })
}, createImage)
router.get('/all', getAllImages)
router.get('/:id', getImageById)
router.delete('/:id', deleteImage)

export default router