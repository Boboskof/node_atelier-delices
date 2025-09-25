import Produit from "../models/produit.model.js"
import produitValidation from "../validations/produit.validation.js"
import Image from "../models/image.model.js"

const createProduit = async(req,res)=>{
    try {
        const {body} = req
        if(!body){
            return res.status(400).json({message: "no data in the request"})
        }
        // Normaliser la charge utile: accepter categorieId/categoryId et le mapper vers categories
        const normalizedBody = { ...body }
        if (body.categorieId && !body.categories) {
            normalizedBody.categories = [body.categorieId]
            delete normalizedBody.categorieId
        }
        if (body.categoryId && !normalizedBody.categories) {
            normalizedBody.categories = [body.categoryId]
            delete normalizedBody.categoryId
        }
        // Convertir prixHT venant d'un formulaire texte
        if (typeof normalizedBody.prixHT === 'string') {
            const parsed = parseFloat(normalizedBody.prixHT)
            if (!Number.isNaN(parsed)) normalizedBody.prixHT = parsed
        }
        // Convertir stock venant d'un formulaire texte
        if (typeof normalizedBody.stock === 'string') {
            const parsedStock = parseInt(normalizedBody.stock, 10)
            if (!Number.isNaN(parsedStock)) normalizedBody.stock = parsedStock
        }
        // Normaliser compositions/allergenes: accepter chaîne séparée par virgules/points-virgules
        const toStringArray = (val) => {
            if (Array.isArray(val)) return val.map(v => String(v).trim()).filter(Boolean)
            if (typeof val === 'string') return val.split(/[,;]+/).map(v => v.trim()).filter(Boolean)
            return undefined
        }
        const normCompo = toStringArray(normalizedBody.compositions)
        if (normCompo) normalizedBody.compositions = normCompo
        const normAllerg = toStringArray(normalizedBody.allergenes)
        if (normAllerg) normalizedBody.allergenes = normAllerg

        const {error} = produitValidation(normalizedBody).produitCreate
        if(error){
            return res.status(400).json(error.details[0].message)
        }
        const produit = new Produit(normalizedBody)
        const newProduit = await produit.save()
        return res.status(201).json(newProduit)        
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const getAllProduits = async(req, res) => {
    try {
        const produits = await Produit.find()
            .populate('images')
            .populate('categories')
        return res.status(200).json(produits)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server Error", error: error})
    }
}

const getProduitById = async(req,res) => {
    try {
        const produit = await Produit.findById(req.params.id)
            .populate('images')
            .populate('categories')

        if(!produit){
            return res.status(404).json({message: "produit doesn't exist"})
        }
        const o = produit.toObject()
        o.image = (Array.isArray(o.images) && o.images[0] && o.images[0].image) ? o.images[0].image : null
        return res.status(200).json(o)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const updateProduit = async(req,res) => {
    try {
        const {body} = req
        if(!body){
            return res.status(400).json({message: "No data in the request"})
        }
        const normalizedBody = { ...body }
        if (body.categorieId && !body.categories) {
            normalizedBody.categories = [body.categorieId]
            delete normalizedBody.categorieId
        }
        if (body.categoryId && !normalizedBody.categories) {
            normalizedBody.categories = [body.categoryId]
            delete normalizedBody.categoryId
        }
        // Convertir prix/stock et normaliser compositions/allergenes si envoyés en texte
        if (typeof normalizedBody.prixHT === 'string') {
            const parsed = parseFloat(normalizedBody.prixHT)
            if (!Number.isNaN(parsed)) normalizedBody.prixHT = parsed
        }
        if (typeof normalizedBody.stock === 'string') {
            const parsedStock = parseInt(normalizedBody.stock, 10)
            if (!Number.isNaN(parsedStock)) normalizedBody.stock = parsedStock
        }
        const toStringArrayU = (val) => {
            if (Array.isArray(val)) return val.map(v => String(v).trim()).filter(Boolean)
            if (typeof val === 'string') return val.split(/[,;]+/).map(v => v.trim()).filter(Boolean)
            return undefined
        }
        const normCompoU = toStringArrayU(normalizedBody.compositions)
        if (normCompoU) normalizedBody.compositions = normCompoU
        const normAllergU = toStringArrayU(normalizedBody.allergenes)
        if (normAllergU) normalizedBody.allergenes = normAllergU
        const {error} = produitValidation(normalizedBody).produitUpdate
        if(error){
            return res.status(400).json(error.details[0].message)
        }
        const updatedProduit = await Produit.findByIdAndUpdate(req.params.id, normalizedBody, {new: true})
        if(!updatedProduit){
            res.status(404).json({message: "produit doesn't exist"})
        }
        const populated = await Produit.findById(updatedProduit._id)
            .populate('images')
            .populate('categories')
        return res.status(200).json(populated)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const deleteProduit = async(req, res) => {
    try {
        const produit = await Produit.findByIdAndDelete(req.params.id)
        if(!produit){
            return res.status(404).json({message: "produit doesn't exist"})
        }
        return res.status(200).json({message: "produit has been deleted"})
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

// Ajouter des images à un produit (évite les doublons)
const addImages = async(req, res) => {
    try {
        const {body} = req
        if(!body || !body.images){
            return res.status(400).json({message: "Pas de données dans la requête"})
        }

        const {error} = produitValidation(body).produitAddOrRemove
        if(error){
            return res.status(401).json(error.details[0].message)
        }

        for(let imageId of body.images){
            const image = await Image.findById(imageId)
            if(!image){
                return res.status(404).json({message: `l'image ${imageId} n'existe pas`})
            }
        }

        const produit = await Produit.findById(req.params.id)
        if(!produit){
            return res.status(404).json({message: `le produit ${req.params.id} n'existe pas`})
        }
        
        for(let imageId of body.images){
            if(!produit.images.includes(imageId)){
                produit.images = [...produit.images, imageId]
            }
        }

        const updatedProduit = await Produit.findByIdAndUpdate(req.params.id, {images: produit.images}, {new: true})

        // ou directement sans le "for...of" précédent on peut utiliser une instruction de MongoDB
        // const updatedJeu = await Jeu.findByIdAndUpdate(req.params.id, { $addToSet: { images: { $each: body.images } } }, { new : true })
        return res.status(200).json(updatedProduit)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Erreur serveur", error: error})
    }
}

// Retirer des images d'un produit
const removeImages = async(req, res) => {
    try {
        const {body} = req
        if(!body || !body.images){
            return res.status(400).json({message: "Pas de données dans la requête"})
        }

        const {error} = produitValidation(body).produitAddOrRemove
        if(error){
            return res.status(401).json(error.details[0].message)
        }

        for(let imageId of body.images){
            const image = await Image.findById(imageId)
            if(!image){
                return res.status(404).json({message: `l'image ${imageId} n'existe pas`})
            }
        }

        const produit = await Produit.findById(req.params.id)
        if(!produit){
            return res.status(404).json({message: `le produit ${req.params.id} n'existe pas`})
        }
        console.log(produit.images)
        const updatedProduit = await Produit.findByIdAndUpdate(req.params.id, { $pull: { images: { $in: body.images } } }, { new : true })
        return res.status(200).json(updatedProduit)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Erreur serveur", error: error})
    }
}

export { createProduit, getAllProduits, getProduitById, updateProduit, deleteProduit, addImages, removeImages }