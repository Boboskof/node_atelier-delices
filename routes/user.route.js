
import { Router } from "express";
import { register, login, getAllUsers, getAllEmployes, getEmployeById, getUserById, updateUser, updateEmploye, deleteUser } from "../controllers/user.controller.js"

const router = Router()

router.post('/register', register)
router.post('/login', login)
router.get('/all', getAllUsers)
router.get('/employes', getAllEmployes)
router.get('/employes/:id', getEmployeById)
router.put('/employes/:id', updateEmploye)
router.get('/:id', getUserById)
router.put('/:id', updateUser)
router.delete('/:id', deleteUser)

export default router