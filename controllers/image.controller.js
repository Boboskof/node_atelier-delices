
import Image from "../models/image.model.js"
import imageValidation from "../validations/image.validation.js"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const createImage = async(req,res)=>{
    try {
        const {body} = req
        if(!body){
            return res.status(400).json({message: "Pas de données dans la requête"})
        }
        const {error} = imageValidation(body).imageCreate
        if(error){
            return res.status(401).json(error.details[0].message)
        }

        if(req.file){
            // Décide via le nom du champ
            const isAvatar = req.file.fieldname === 'avatar'
            body.avatar = Boolean(isAvatar)
            const basePath = isAvatar ? 'uploadAvatar' : 'uploads'
            body.image = `${req.protocol}://${req.get("host")}/${basePath}/${req.file.filename}`
        }


        const image = new Image(body)
        const newImage = await image.save()
        return res.status(201).json(newImage)        
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Erreur serveur", error: error})
    }
}

const getAllImages = async(req, res) => {
    try {
        const images = await Image.find()
        return res.status(200).json(images)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const getImageById = async(req,res) => {
    try {
        const image = await Image.findById(req.params.id)
        if(!image){
            return res.status(404).json({message: "image doesn't exist"})
        }
        return res.status(200).json(image)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const deleteImage = async(req, res) => {
    try {
        const image = await Image.findById(req.params.id)
        if(!image){
            return res.status(404).json({message: "image doesn't exist"})
        }
        if(image.image){
            const oldPath = path.join(__dirname, '../uploads/', image.image.split('/').at(-1))
            if(fs.existsSync(oldPath)) {fs.unlinkSync(oldPath)}
        }
        await image.deleteOne()
        return res.status(200).json({message: "image has been deleted"})
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

export { createImage, getAllImages, getImageById, deleteImage }