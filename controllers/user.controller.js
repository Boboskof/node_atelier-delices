
import User, { Employe, Client } from "../models/user.model.js"
import userValidation from "../validations/user.validation.js"
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'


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
        res.status(200).json({
            message: user.email+" is connected",
            token: jwt.sign({ id: user._id, email:  user.email, role: user.role }, process.env.SECRET_KEY, { expiresIn: "12h" }),
            user: {
                id: user._id,
                email: user.email,
                role: user.role,
                nom: user.nom,
                prenom: user.prenom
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
        const employes = await Employe.find()
        return res.status(200).json(employes)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const getEmployeById = async(req, res) => {
    try {
        const employe = await Employe.findById(req.params.id)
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

export { register, login, getAllUsers, getAllEmployes, getEmployeById, getUserById, updateUser, updateEmploye, deleteUser }