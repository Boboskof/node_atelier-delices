import Commande from "../models/commande.model.js"
import commandeValidation from "../validations/commande.validation.js"

const createCommande = async(req,res)=>{
    try {
        const {body} = req
        if(!body){
            return res.status(400).json({message: "no data in the request"})
        }
        const {error} = commandeValidation(body).commandeCreate
        if(error){
            return res.status(401).json(error.details[0].message)
        }
        const commande = new Commande(body)
        const newCommande = await commande.save()
        return res.status(201).json(newCommande)        
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const getAllCommandes = async(req, res) => {
    try {
        const commandes = await Commande.find()
        return res.status(200).json(commandes)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server Error", error: error})
    }
}

const getCommandeById = async(req,res) => {
    try {
        const commande = await Commande.findById(req.params.id)
        if(!commande){
            return res.status(404).json({message: "commande doesn't exist"})
        }
        return res.status(200).json(commande)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const updateCommande = async(req,res) => {
    try {
        const {body} = req
        if(!body){
            return res.status(400).json({message: "No data in the request"})
        }

        const {error} = commandeValidation(body).commandeUpdate
        if(error){
            return res.status(401).json(error.details[0].message)
        }
        const updatedCommande = await Commande.findByIdAndUpdate(req.params.id, body, {new: true})
        if(!updatedCommande){
            res.status(404).json({message: "commande doesn't exist"})
        }
        return res.status(200).json(updatedCommande)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const deleteCommande = async(req, res) => {
    try {
        const commande = await Commande.findByIdAndDelete(req.params.id)
        if(!commande){
            return res.status(404).json({message: "commande doesn't exist"})
        }
        return res.status(200).json({message: "commande has been deleted"})
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

export { createCommande, getAllCommandes, getCommandeById, updateCommande, deleteCommande }