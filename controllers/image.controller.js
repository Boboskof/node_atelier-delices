
import Image from "../models/image.model.js"
import imageValidation from "../validations/image.validation.js"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const createImage = async (req, res) => {
    try {
        const { body } = req
        console.log('[IMAGE/NEW] content-type:', req.headers['content-type'])
        console.log('[IMAGE/NEW] query:', req.query)
        console.log('[IMAGE/NEW] body keys:', Object.keys(body || {}))
        console.log('[IMAGE/NEW] req.file exists:', !!req.file, 'req.files exists:', !!req.files)
        if (req.file) {
            console.log('[IMAGE/NEW] file:', { fieldname: req.file.fieldname, mimetype: req.file.mimetype, filename: req.file.filename })
        }
        if (req.files && !Array.isArray(req.files)) {
            for (const k of Object.keys(req.files)) {
                const filesArray = req.files[k]
                if (Array.isArray(filesArray) && filesArray.length > 0) {
                    const f = filesArray[0]
                    console.log(`[IMAGE/NEW] files[${k}] ->`, { fieldname: f.fieldname, mimetype: f.mimetype, filename: f.filename })
                }
            }
        } else if (Array.isArray(req.files) && req.files.length > 0) {
            console.log('[IMAGE/NEW] req.files (array) ->', req.files.map(f => ({ fieldname: f.fieldname, filename: f.filename })))
        }

        if ((!body || Object.keys(body).length === 0) && !req.file && !req.files) {
            return res.status(400).json({ message: "Pas de données dans la requête" })
        }

        if (req.file) {
            const queryAvatar = (req.query.avatar === 'true' || req.query.avatar === '1')
            const bodyAvatarFlag = (body.avatar === true || body.avatar === 'true' || body.avatar === '1' || body.avatar === 'on')
            const isAvatar = queryAvatar || bodyAvatarFlag || req.file.fieldname === 'avatar'
            body.avatar = Boolean(isAvatar)
            const basePath = isAvatar ? 'uploadAvatar' : 'uploads'
            body.image = `${req.protocol}://${req.get("host")}/${basePath}/${req.file.filename}`
            console.log('[IMAGE/NEW] resolved url:', body.image, 'isAvatar:', isAvatar)
        } else if (Array.isArray(req.files) && req.files.length > 0) {
            const f = req.files[0]
            const queryAvatar = (req.query.avatar === 'true' || req.query.avatar === '1')
            const bodyAvatarFlag = (body.avatar === true || body.avatar === 'true' || body.avatar === '1' || body.avatar === 'on')
            const isAvatar = queryAvatar || bodyAvatarFlag || f.fieldname === 'avatar'
            body.avatar = Boolean(isAvatar)
            const basePath = isAvatar ? 'uploadAvatar' : 'uploads'
            body.image = `${req.protocol}://${req.get("host")}/${basePath}/${f.filename}`
            console.log('[IMAGE/NEW] resolved url (files array):', body.image, 'isAvatar:', isAvatar)
        }

        const { error } = imageValidation(body).imageCreate
        if (error) {
            return res.status(401).json(error.details[0].message)
        }

        const image = new Image(body)
        const newImage = await image.save()
        return res.status(201).json(newImage)
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: "Erreur serveur", error: error })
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