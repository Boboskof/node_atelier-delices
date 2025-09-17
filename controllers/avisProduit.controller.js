import AvisProduit from "../models/avisProduit.model.js"
import avisProduitValidation from "../validations/avisProduit.validation.js"

const createAvisProduit = async(req,res)=>{
    try {
        const {body} = req
        if(!body){
            return res.status(400).json({message: "no data in the request"})
        }
        const {error} = avisProduitValidation(body).avisProduitCreate
        if(error){
            return res.status(401).json(error.details[0].message)
        }
        const avisProduit = new AvisProduit(body)
        const newAvisProduit = await avisProduit.save()
        return res.status(201).json(newAvisProduit)        
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const getAllAvisProduits = async(req, res) => {
    try {
        const avisProduits = await AvisProduit.find()
        return res.status(200).json(avisProduits)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server Error", error: error})
    }
}

const getAvisProduitById = async(req,res) => {
    try {
        const avisProduit = await AvisProduit.findById(req.params.id)
        if(!avisProduit){
            return res.status(404).json({message: "avisProduit doesn't exist"})
        }
        return res.status(200).json(avisProduit)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const updateAvisProduit = async(req,res) => {
    try {
        const {body} = req
        if(!body){
            return res.status(400).json({message: "No data in the request"})
        }

        const {error} = avisProduitValidation(body).avisProduitUpdate
        if(error){
            return res.status(401).json(error.details[0].message)
        }
        const updatedAvisProduit = await AvisProduit.findByIdAndUpdate(req.params.id, body, {new: true})
        if(!updatedAvisProduit){
            res.status(404).json({message: "avisProduit doesn't exist"})
        }
        return res.status(200).json(updatedAvisProduit)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

const deleteAvisProduit = async(req, res) => {
    try {
        const avisProduit = await AvisProduit.findByIdAndDelete(req.params.id)
        if(!avisProduit){
            return res.status(404).json({message: "avisProduit doesn't exist"})
        }
        return res.status(200).json({message: "avisProduit has been deleted"})
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Server error", error: error})
    }
}

export { createAvisProduit, getAllAvisProduits, getAvisProduitById, updateAvisProduit, deleteAvisProduit }