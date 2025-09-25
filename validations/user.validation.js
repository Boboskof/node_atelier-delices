import joi from "joi";

export default function userValidation(body){
    const baseFields = {
      email: joi.string().email().lowercase().required(),
      password: joi.string().regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/).required(),
      nom: joi.string().pattern(/^[A-Za-zÀ-ÖØ-öø-ÿ' -]{2,50}$/).required(),
      prenom: joi.string().pattern(/^[A-Za-zÀ-ÖØ-öø-ÿ' -]{2,50}$/).required(),
      role: joi.string().valid('admin','employe','client').required()
    }

    const userCreate = joi.object({
      ...baseFields,
      // Champs spécifiques client
      adresse: joi.string().min(5).when('role', { is: 'client', then: joi.required(), otherwise: joi.forbidden() }),
      telephone: joi.string().pattern(/^(\+33|0)[1-9](\d{2}){4}$/).when('role', { is: 'client', then: joi.required(), otherwise: joi.forbidden() }),
      commande: joi.array().items(joi.string()),
      panier: joi.array().items(joi.string()),
      // Champs spécifiques employé
      poste: joi.string().valid(
        'Chef Pâtissier',
        'Chef Chocolatier',
        'Second Pâtissier',
            'Chef de Partie',
        'Commis',
        'Responsable Boutique'
      ).when('role', { is: 'employe', then: joi.required(), otherwise: joi.forbidden() }),
      adressePro: joi.string().min(5).when('role', { is: 'employe', then: joi.optional(), otherwise: joi.forbidden() }),
      telephonePro: joi.string().pattern(/^(\+33|0)[1-9](\d{2}){4}$/).when('role', { is: 'employe', then: joi.optional(), otherwise: joi.forbidden() })
    })

    const userUpdate = joi.object({
      email: joi.string().email().lowercase(),
      password: joi.string().regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/),
      nom: joi.string().pattern(/^[A-Za-zÀ-ÖØ-öø-ÿ' -]{2,50}$/),
      prenom: joi.string().pattern(/^[A-Za-zÀ-ÖØ-öø-ÿ' -]{2,50}$/),
      role: joi.string().valid('admin','employe','client'),
      // Client
      adresse: joi.string().min(5).when('role', { is: 'client', then: joi.required() }),
      telephone: joi.string().pattern(/^(\+33|0)[1-9](\d{2}){4}$/).when('role', { is: 'client', then: joi.required() }),
      commande: joi.array().items(joi.string()),
      panier: joi.array().items(joi.string()),
      // Employé
      poste: joi.string().valid(
        'Chef Pâtissier',
        'Chef Chocolatier',
        'Second Pâtissier',
        'Chef de Partie',
        'Commis',
        'Responsable Boutique'
      ),
      adressePro: joi.string().min(5),
      telephonePro: joi.string().pattern(/^(\+33|0)[1-9](\d{2}){4}$/)
    })

    const userLogin = joi.object({
      email: joi.string().email().required(),
      password: joi.string().required(),
    })

    // Changement de mot de passe (utilisé par /user/:id/password)
    const userPasswordChange = joi.object({
      oldPassword: joi.string().required(),
      newPassword: joi.string()
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/)
        .required()
    })

    return {
        userCreate: userCreate.validate(body),
        userUpdate: userUpdate.validate(body),
        userLogin: userLogin.validate(body),
        passwordChange: userPasswordChange.validate(body),
    }
}
