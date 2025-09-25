
import User, { Employe, Client } from "../models/user.model.js"
import userValidation from "../validations/user.validation.js"
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import Image from "../models/image.model.js"
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)


const register = async(req,res)=>{
    try {
        const {body} = req
        if(!body){
            return res.status(400).json({message: "No data in the request"})
        }
        const {error} = userValidation(body).userCreate
        if(error){
            return res.status(401).json(error.details[0].message)
        }
        const searchUser = await User.findOne({email: body.email})
        if(searchUser){
            return res.status(401).json({message: "user already exists"})
        }
        
        let newUser
        if (body.role === "client") {
            newUser = await Client.create(body)
        } else if (body.role === "employe") {
            newUser = await Employe.create(body)
        } else if (body.role === "admin") {
            newUser = await User.create(body)
        } else {
            return res.status(400).json({message: "Role invalide"})
        }
        
        return res.status(201).json(newUser)        
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const login = async(req, res) => {
    try {
        const {email, password } = req.body
        const { error } = userValidation(req.body).userLogin
    
        if(error){
            return res.status(401).json(error.details[0].message)
        }

        const user = await User.findOne({ email: email})
        if(!user){
            return res.status(400).json({message: "invalid credentials"})
        }
        const isMatch = await bcrypt.compare(password, user.password)
        if(!isMatch){
            return res.status(400).json({message: "invalid invalides"})
        }
        // Ajouter le poste si employé pour que le frontend puisse le stocker
        let poste = undefined
        if (user.role === 'employe') {
            const employeDoc = await Employe.findById(user._id)
            poste = employeDoc?.poste
        }
        res.status(200).json({
            message: user.email+" is connected",
            token: jwt.sign({ id: user._id, email:  user.email, role: user.role }, process.env.SECRET_KEY, { expiresIn: "12h" }),
            user: {
                id: user._id,
                email: user.email,
                role: user.role,
                nom: user.nom,
                prenom: user.prenom,
                poste
            }
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const getAllUsers = async(req, res) => {
    try {
        const users = await User.find()
        return res.status(200).json(users)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const getAllEmployes = async(req, res) => {
    try {
        const employes = await Employe.find().populate('images')
        return res.status(200).json(employes)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const getEmployeById = async(req, res) => {
    try {
        const employe = await Employe.findById(req.params.id).populate('images')
        if(!employe){
            return res.status(404).json({message: "employee doesn't exist"})
        }
        return res.status(200).json(employe)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const getUserById = async(req,res) => {
    try {
        const user = await User.findById(req.params.id)
        if(!user){
            return res.status(404).json({message: "user doesn't exist"})
        }
        return res.status(200).json(user)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const updateUser = async(req,res) => {
    try {
        const {body} = req
        if(!body){
            return res.status(400).json({message: "No data in the request"})
        }

        const {error} = userValidation(body).userUpdate
        if(error){
            return res.status(401).json(error.details[0].message)
        }
        const updatedUser = await User.findByIdAndUpdate(req.params.id, body, {new: true})
        if(!updatedUser){
            res.status(404).json({message: "user doesn't exist"})
        }
        return res.status(200).json(updatedUser)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const deleteUser = async(req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id)
        if(!user){
            return res.status(404).json({message: "user doesn't exist"})
        }
        return res.status(200).json({message: "user a été supprimé"})
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const updateEmploye = async(req, res) => {
    try {
        const { body } = req
        if (!body) {
            return res.status(400).json({ message: "No data in the request" })
        }
        if (body.role && body.role !== 'employe') {
            return res.status(400).json({ message: "Seuls les employés peuvent être mis à jour via cette route" })
        }

        const { error } = userValidation({ ...body, role: 'employe' }).userUpdate
        if (error) {
            return res.status(401).json(error.details[0].message)
        }

        const updated = await Employe.findByIdAndUpdate(
            req.params.id,
            { ...body, role: 'employe' },
            { new: true }
        )
        if (!updated) {
            return res.status(404).json({ message: "employee doesn't exist" })
        }
        return res.status(200).json(updated)
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: "Server error", error: error })
    }
}

// Ajouter des images à un employé (évite les doublons)
const addEmployeImages = async(req, res) => {
    try {
        const { body } = req
        if (!body || !body.images) {
            return res.status(400).json({ message: "Pas de données dans la requête" })
        }

        // Vérifier que toutes les images existent
        for (const imageId of body.images) {
            const image = await Image.findById(imageId)
            if (!image) {
                return res.status(404).json({ message: `l'image ${imageId} n'existe pas` })
            }
        }

        const employe = await Employe.findById(req.params.id)
        if (!employe) {
            return res.status(404).json({ message: `l'employé ${req.params.id} n'existe pas` })
        }

        // Ajout sans doublons
        const updated = await Employe.findByIdAndUpdate(
            req.params.id,
            { $addToSet: { images: { $each: body.images } } },
            { new: true }
        )
        const populated = await Employe.findById(updated._id).populate('images')
        return res.status(200).json(populated)
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: "Erreur serveur", error: error })
    }
}

// Retirer des images d'un employé
const removeEmployeImages = async(req, res) => {
    try {
        const { body } = req
        if (!body || !body.images) {
            return res.status(400).json({ message: "Pas de données dans la requête" })
        }

        // Vérifier que toutes les images existent
        for (const imageId of body.images) {
            const image = await Image.findById(imageId)
            if (!image) {
                return res.status(404).json({ message: `l'image ${imageId} n'existe pas` })
            }
        }

        const employe = await Employe.findById(req.params.id)
        if (!employe) {
            return res.status(404).json({ message: `l'employé ${req.params.id} n'existe pas` })
        }

        const updated = await Employe.findByIdAndUpdate(
            req.params.id,
            { $pull: { images: { $in: body.images } } },
            { new: true }
        )
        const populated = await Employe.findById(updated._id).populate('images')
        return res.status(200).json(populated)
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: "Erreur serveur", error: error })
    }
}

// Mettre à jour l'avatar d'un employé
const updateEmployeAvatar = async(req, res) => {
    try {
        const employeId = req.params.id
        const file = req.file

        // Debug logging
        console.log('Avatar update request:', {
            employeId,
            hasFile: !!file,
            fileInfo: file ? { filename: file.filename, mimetype: file.mimetype, size: file.size } : null,
            body: req.body,
            headers: req.headers['content-type']
        })

        if (!file) {
            return res.status(400).json({ message: "Aucun fichier d'avatar fourni" })
        }

        // Vérifier que l'employé existe
        const employe = await Employe.findById(employeId)
        if (!employe) {
            // Supprimer le fichier uploadé si l'employé n'existe pas
            fs.unlinkSync(file.path)
            return res.status(404).json({ message: "Employé non trouvé" })
        }

        // Supprimer l'ancien avatar s'il existe
        if (employe.avatar) {
            const oldAvatarPath = path.join(__dirname, '..', 'uploadAvatar', employe.avatar)
            if (fs.existsSync(oldAvatarPath)) {
                fs.unlinkSync(oldAvatarPath)
            }
        }

        // Mettre à jour l'avatar dans la base de données
        const updatedEmploye = await Employe.findByIdAndUpdate(
            employeId,
            { avatar: file.filename },
            { new: true }
        )

        return res.status(200).json({
            message: "Avatar mis à jour avec succès",
            employe: updatedEmploye
        })
    } catch (error) {
        console.log(error)
        // Supprimer le fichier uploadé en cas d'erreur
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path)
        }
        res.status(500).json({ message: "Erreur serveur", error: error })
    }
}

// Assigner un avatar existant à un employé
const assignEmployeAvatar = async(req, res) => {
    try {
        const employeId = req.params.id
        const { avatarId } = req.body

        if (!avatarId) {
            return res.status(400).json({ message: "ID de l'avatar manquant" })
        }

        // Vérifier que l'image existe
        const image = await Image.findById(avatarId)
        if (!image) {
            return res.status(404).json({ message: "Image non trouvée" })
        }

        // Vérifier que l'employé existe
        const employe = await Employe.findById(employeId)
        if (!employe) {
            return res.status(404).json({ message: "Employé non trouvé" })
        }

        // Mettre à jour l'avatar dans la base de données
        const updatedEmploye = await Employe.findByIdAndUpdate(
            employeId,
            { avatar: image.image }, // Utiliser le champ 'image' qui contient l'URL complète
            { new: true }
        )

        return res.status(200).json({
            message: "Avatar assigné avec succès",
            employe: updatedEmploye
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: "Erreur serveur", error: error })
    }
}


export { register, login, getAllUsers, getAllEmployes, getEmployeById, getUserById, updateUser, updateEmploye, updateEmployeAvatar, assignEmployeAvatar, addEmployeImages, removeEmployeImages, deleteUser, }

// Modifier le mot de passe d'un utilisateur (sécurisé)
export const changePassword = async (req, res) => {
    try {
        const userIdParam = req.params.id
        const { error } = userValidation(req.body).passwordChange
        if (error) {
            return res.status(400).json(error.details[0].message)
        }
        const { oldPassword, newPassword } = req.body

        // Vérifier que l'appelant est bien le propriétaire du compte (ou étendre plus tard pour admin)
        if (!req.user || (req.user.id !== userIdParam)) {
            return res.status(403).json({ message: "Non autorisé" })
        }

        const user = await User.findById(userIdParam)
        if (!user) {
            return res.status(404).json({ message: "Utilisateur introuvable" })
        }

        const ok = await bcrypt.compare(oldPassword, user.password)
        if (!ok) {
            return res.status(400).json({ message: "Ancien mot de passe incorrect" })
        }

        // Mise à jour: le hook pre('findOneAndUpdate') re-hash le mot de passe
        await User.findByIdAndUpdate(userIdParam, { password: newPassword }, { new: true })
        return res.status(200).json({ message: "Mot de passe mis à jour" })
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: "Erreur serveur", error: error })
    }
}