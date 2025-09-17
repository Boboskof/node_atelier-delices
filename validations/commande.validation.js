import joi from "joi";

export default function commandeValidation(body){
    const commandeCreate = joi.object({
      numero: joi.string().required(),
      statut: joi.boolean().required(),
      totalHT: joi.any().required(),
      tva: joi.any().required(),
      totalTTC: joi.any().required(),
      fraisLivraison: joi.any().required(),
      facturePDF: joi.string()
    })

    const commandeUpdate = joi.object({
      numero: joi.string(),
      statut: joi.boolean(),
      totalHT: joi.any(),
      tva: joi.any(),
      totalTTC: joi.any(),
      fraisLivraison: joi.any(),
      facturePDF: joi.string()
    })

    return {
        commandeCreate: commandeCreate.validate(body),
        commandeUpdate: commandeUpdate.validate(body),
    }
}
