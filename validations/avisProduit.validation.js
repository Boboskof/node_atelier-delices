import joi from "joi";

export default function avisProduitValidation(body){
    const avisProduitCreate = joi.object({
      note: joi.string(),
      commentaire: joi.string()
    })

    const avisProduitUpdate = joi.object({
      note: joi.string(),
      commentaire: joi.string()
    })

    return {
        avisProduitCreate: avisProduitCreate.validate(body),
        avisProduitUpdate: avisProduitUpdate.validate(body),
    }
}
