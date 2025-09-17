import joi from "joi";

export default function ligneCommandeValidation(body){
    const ligneCommandeCreate = joi.object({
      quantite: joi.any(),
      tva: joi.any().required()
    })

    const ligneCommandeUpdate = joi.object({
      quantite: joi.any(),
      tva: joi.any()
    })

    return {
        ligneCommandeCreate: ligneCommandeCreate.validate(body),
        ligneCommandeUpdate: ligneCommandeUpdate.validate(body),
    }
}
