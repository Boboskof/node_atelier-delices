import joi from "joi";

export default function produitValidation(body){
    const produitCreate = joi.object({
      nom: joi.string().min(2).max(100).required().messages({
        'string.min': 'Le nom doit contenir au moins 2 caractères',
        'string.max': 'Le nom ne peut pas dépasser 100 caractères',
        'any.required': 'Le nom est requis'
      }),
      description: joi.string().min(10).max(500).required().messages({
        'string.min': 'La description doit contenir au moins 10 caractères',
        'string.max': 'La description ne peut pas dépasser 500 caractères',
        'any.required': 'La description est requise'
      }),
      compositions: joi.array().items(joi.string()).default([]).optional(),
      prixHT: joi.number().positive().precision(2).required().messages({
        'number.positive': 'Le prix doit être positif',
        'number.precision': 'Le prix ne peut avoir que 2 décimales maximum',
        'any.required': 'Le prix HT est requis'
      }),
      stock: joi.number().integer().min(0).required().messages({
        'number.integer': 'Le stock doit être un nombre entier',
        'number.min': 'Le stock ne peut pas être négatif',
        'any.required': 'Le stock est requis'
      }),
      statut: joi.boolean().default(true),
      allergenes: joi.array().items(joi.string()).default([]).optional(),
      categories: joi.array().items(
        joi.string().pattern(/^[0-9a-fA-F]{24}$/).messages({
          'string.pattern.base': 'ID de catégorie invalide (ObjectId attendu)'
        })
      ).optional(),
      commandes: joi.array().items(
        joi.string().pattern(/^[0-9a-fA-F]{24}$/).messages({
          'string.pattern.base': 'ID de commande invalide (ObjectId attendu)'
        })
      ).optional(),
      ligneCommandes: joi.array().items(
        joi.string().pattern(/^[0-9a-fA-F]{24}$/).messages({
          'string.pattern.base': 'ID de ligne de commande invalide (ObjectId attendu)'
        })
      ).optional()
    })

    const produitUpdate = joi.object({
      nom: joi.string().min(2).max(100).messages({
        'string.min': 'Le nom doit contenir au moins 2 caractères',
        'string.max': 'Le nom ne peut pas dépasser 100 caractères'
      }),
      description: joi.string().min(10).max(500).messages({
        'string.min': 'La description doit contenir au moins 10 caractères',
        'string.max': 'La description ne peut pas dépasser 500 caractères'
      }),
      compositions: joi.array().items(joi.string()).optional(),
      prixHT: joi.number().positive().precision(2).messages({
        'number.positive': 'Le prix doit être positif',
        'number.precision': 'Le prix ne peut avoir que 2 décimales maximum'
      }),
      stock: joi.number().integer().min(0).messages({
        'number.integer': 'Le stock doit être un nombre entier',
        'number.min': 'Le stock ne peut pas être négatif'
      }),
      statut: joi.boolean(),
      allergenes: joi.array().items(joi.string()).optional(),
      categories: joi.array().items(
        joi.string().pattern(/^[0-9a-fA-F]{24}$/).messages({
          'string.pattern.base': 'ID de catégorie invalide (ObjectId attendu)'
        })
      ),
      commandes: joi.array().items(
        joi.string().pattern(/^[0-9a-fA-F]{24}$/).messages({
          'string.pattern.base': 'ID de commande invalide (ObjectId attendu)'
        })
      ),
      ligneCommandes: joi.array().items(
        joi.string().pattern(/^[0-9a-fA-F]{24}$/).messages({
          'string.pattern.base': 'ID de ligne de commande invalide (ObjectId attendu)'
        })
      )
    })

    const produitSearch = joi.object({
      nom: joi.string().optional(),
      prixMin: joi.number().positive().optional(),
      prixMax: joi.number().positive().optional(),
      stockMin: joi.number().integer().min(0).optional(),
      categories: joi.array().items(
        joi.string().pattern(/^[0-9a-fA-F]{24}$/)
      ).optional(),
      statut: joi.boolean().optional()
    })

    const produitAddOrRemove = joi.object({
      images: joi.array().items(joi.string().regex(/^[0-9a-fA-F]{24}$/)),
    })

    return {
        produitCreate: produitCreate.validate(body),
        produitUpdate: produitUpdate.validate(body),
        produitSearch: produitSearch.validate(body),
        produitAddOrRemove: produitAddOrRemove.validate(body)
    }
}
