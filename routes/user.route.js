
import { Router } from "express";
import { register, login, getAllUsers, getAllEmployes, getEmployeById, getUserById, updateUser, updateEmploye, updateEmployeAvatar, assignEmployeAvatar, addEmployeImages, removeEmployeImages, deleteUser, changePassword } from "../controllers/user.controller.js"
import auth from "../middlewares/auth.js"
import { uploadAvatar } from "../middlewares/multer.js"

const router = Router()

router.post('/register', register)
router.post('/login', login)
router.get('/all', getAllUsers)
router.get('/employes', getAllEmployes)
router.get('/employes/:id', getEmployeById)
router.put('/employes/:id', updateEmploye)
router.put('/employes/:id/avatar', uploadAvatar.single('avatar'), updateEmployeAvatar)
router.put('/employes/:id/assign-avatar', assignEmployeAvatar)
router.put('/employes/add/:id', addEmployeImages)
router.delete('/employes/remove/:id', removeEmployeImages)
router.get('/:id', getUserById)
router.put('/:id', updateUser)
router.delete('/:id', deleteUser)
router.put('/:id/password', auth, changePassword)

export default router