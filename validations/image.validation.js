import joi from "joi";

export default function imageValidation(body){
    const imageCreate = joi.object({
      image: joi.string(),
      avatar: joi.boolean().default(false),
      alt: joi.string(),
      // ordre: joi.number()
    })

    const imageUpdate = joi.object({
      image: joi.string(),
      avatar: joi.boolean(),
      alt: joi.string(),
      // ordre: joi.number()
    })

    return {
        imageCreate: imageCreate.validate(body),
        imageUpdate: imageUpdate.validate(body),
    }
}
