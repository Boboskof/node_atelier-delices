import Produit from "../models/produit.model.js"
import produitValidation from "../validations/produit.validation.js"

const createProduit = async(req,res)=>{
    try {
        const {body} = req
        if(!body){
            return res.status(400).json({message: "no data in the request"})
        }
        const {error} = produitValidation(body).produitCreate
        if(error){
            return res.status(401).json(error.details[0].message)
        }
        const produit = new Produit(body)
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
        return res.status(200).json(produits)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server Error", error: error})
    }
}

const getProduitById = async(req,res) => {
    try {
        const produit = await Produit.findById(req.params.id)
        if(!produit){
            return res.status(404).json({message: "produit doesn't exist"})
        }
        return res.status(200).json(produit)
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

        const {error} = produitValidation(body).produitUpdate
        if(error){
            return res.status(401).json(error.details[0].message)
        }
        const updatedProduit = await Produit.findByIdAndUpdate(req.params.id, body, {new: true})
        if(!updatedProduit){
            res.status(404).json({message: "produit doesn't exist"})
        }
        return res.status(200).json(updatedProduit)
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

export { createProduit, getAllProduits, getProduitById, updateProduit, deleteProduit }