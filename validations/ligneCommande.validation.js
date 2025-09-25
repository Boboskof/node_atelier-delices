import joi from "joi";

export default function ligneCommandeValidation(body){
    const ligneCommandeCreate = joi.object({
      ref: joi.string().regex(/^[0-9a-fA-F]{24}$/).required(),
      commande: joi.string().regex(/^[0-9a-fA-F]{24}$/).required(),
      quantite: joi.number().integer().min(1).default(1),
      prixUnitaireHT: joi.number().positive().required(),
      tva: joi.number().min(0).max(1).default(0.055)
    })

    const ligneCommandeUpdate = joi.object({
      quantite: joi.number().integer().min(1),
      prixUnitaireHT: joi.number().positive(),
      tva: joi.number().min(0).max(1)
    })

    return {
        ligneCommandeCreate: ligneCommandeCreate.validate(body),
        ligneCommandeUpdate: ligneCommandeUpdate.validate(body),
    }
}
