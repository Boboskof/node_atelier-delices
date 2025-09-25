import LigneCommande from "../models/ligneCommande.model.js"
import Commande from "../models/commande.model.js"
import Produit from "../models/produit.model.js"
import ligneCommandeValidation from "../validations/ligneCommande.validation.js"

const createLigneCommande = async(req,res)=>{
    try {
        const { body } = req
        if(!body || Object.keys(body).length === 0){
            return res.status(400).json({message: "no data in the request"})
        }

        // Aligne avec la référence: déduire la commande active depuis l'utilisateur authentifié
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: "Non authentifié" })
        }
        const commande = await Commande.findOne({ user: req.user.id, statut: true })
        if (!commande) {
            return res.status(404).json({ message: "Panier introuvable" })
        }

        // produitId peut venir sous plusieurs noms (produitId, produit, ref)
        const produitId = body.produitId || body.produit || body.ref
        if (!produitId) {
            return res.status(400).json({ message: "produitId requis" })
        }
        const produit = await Produit.findById(produitId)
        if (!produit) {
            return res.status(404).json({ message: "Produit introuvable" })
        }

        // Construire le payload final attendu par le schéma (ref + commande)
        const finalPayload = {
            ...body,
            ref: String(produit._id),
            commande: String(commande._id),
        }

        // Supprimer uniquement les clés clientes inutiles
        delete finalPayload.produitId
        delete finalPayload.produit
        delete finalPayload.commandeId

        // Valeurs par défaut si absentes
        if (typeof finalPayload.prixUnitaireHT === 'undefined') {
            finalPayload.prixUnitaireHT = Number(produit.prixHT || 0)
        } else {
            finalPayload.prixUnitaireHT = Number(finalPayload.prixUnitaireHT)
        }
        if (typeof finalPayload.tva === 'undefined') {
            finalPayload.tva = 0.055
        } else {
            finalPayload.tva = Number(finalPayload.tva)
        }
        if (typeof finalPayload.quantite === 'undefined') {
            finalPayload.quantite = 1
        } else {
            finalPayload.quantite = Number(finalPayload.quantite)
        }

        // Validation
        const validated = ligneCommandeValidation(finalPayload).ligneCommandeCreate
        if(validated.error){
            return res.status(400).json({ message: validated.error.details[0].message })
        }

        const ligneCommande = new LigneCommande(validated.value)
        const newLigneCommande = await ligneCommande.save()
        return res.status(201).json(newLigneCommande)        
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const getAllLigneCommandes = async(req, res) => {
    try {
        const ligneCommandes = await LigneCommande.find()
        return res.status(200).json(ligneCommandes)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server Error", error: error})
    }
}

const getLigneCommandeById = async(req,res) => {
    try {
        const ligneCommande = await LigneCommande.findById(req.params.id)
        if(!ligneCommande){
            return res.status(404).json({message: "ligneCommande doesn't exist"})
        }
        return res.status(200).json(ligneCommande)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const updateLigneCommande = async(req,res) => {
    try {
        const {body} = req
        if(!body){
            return res.status(400).json({message: "No data in the request"})
        }

        const {error} = ligneCommandeValidation(body).ligneCommandeUpdate
        if(error){
            return res.status(401).json(error.details[0].message)
        }
        const updatedLigneCommande = await LigneCommande.findByIdAndUpdate(req.params.id, body, {new: true})
        if(!updatedLigneCommande){
            res.status(404).json({message: "ligneCommande doesn't exist"})
        }
        return res.status(200).json(updatedLigneCommande)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const deleteLigneCommande = async(req, res) => {
    try {
        const ligneCommande = await LigneCommande.findByIdAndDelete(req.params.id)
        if(!ligneCommande){
            return res.status(404).json({message: "ligneCommande doesn't exist"})
        }
        return res.status(200).json({message: "ligneCommande has been deleted"})
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

export { createLigneCommande, getAllLigneCommandes, getLigneCommandeById, updateLigneCommande, deleteLigneCommande }