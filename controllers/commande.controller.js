import Commande from "../models/commande.model.js"
import LigneCommande from "../models/ligneCommande.model.js"
import commandeValidation from "../validations/commande.validation.js"

const createCommande = async (req, res) => {
  try {
    const { body } = req
    if (!body || Object.keys(body).length === 0) {
      return res.status(400).json({ message: "Données manquantes" })
    }

    // optionnel : associer un user
    if (body.userId) {
      const user = await User.findById(body.userId)
      if (!user) return res.status(404).json({ message: "User introuvable" })
      body.user = user._id
    }

    const commande = new Commande(body)
    await commande.save()
    return res.status(201).json(commande)
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: "Erreur serveur", error })
  }
}

export const createOrGetCommande = async (commandeId, userId) => {
  if (commandeId) {
    const existing = await Commande.findById(commandeId).exec()
    if (existing) return existing
  }

  const numero = `CMD-${Date.now().toString().slice(-8)}-${Math.floor(Math.random() * 1000)}`

  const newCommande = new Commande({
    user: userId || undefined,
    numero,
    totalHT: 0,
    tva: 0,
    totalTTC: 0,
    fraisLivraison: 0
  })

  await newCommande.save()
  return newCommande
}

const getAllCommandes = async (req, res) => {
  try {
    const commandes = await Commande.find().populate('client', 'nom prenom email').exec()
    return res.status(200).json(commandes)
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: "Server Error", error })
  }
}

// Récupérer une commande par id (avec lignes peuplées)
const getCommandeById = async (req, res) => {
  try {
    const commande = await Commande.findById(req.params.id)
      .populate('client', 'nom prenom email')
      .exec()
    if (!commande) return res.status(404).json({ message: "Commande introuvable" })
    // peupler les lignes associées (si vous enregistrez les lignes séparément)
    const lignes = await LigneCommande.find({ commande: commande._id }).populate('produit').exec()
    return res.status(200).json({ commande, lignes })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: "Server Error", error })
  }
}

// Mettre à jour une commande
const updateCommande = async (req, res) => {
  try {
    const updated = await Commande.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!updated) return res.status(404).json({ message: "Commande introuvable" })
    return res.status(200).json(updated)
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: "Server error", error })
  }
}

// Supprimer une commande et ses lignes associées
const deleteCommande = async (req, res) => {
  try {
    const commande = await Commande.findByIdAndDelete(req.params.id)
    if (!commande) return res.status(404).json({ message: "Commande introuvable" })
    await LigneCommande.deleteMany({ commande: commande._id })
    return res.status(200).json({ message: "Commande supprimée" })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: "Server error", error })
  }
}

// Récupérer le panier actif de l'utilisateur courant
const getPanier = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié" })
    }

    // Trouver la commande active de l'utilisateur
    const commande = await Commande.findOne({ user: req.user.id, statut: true }).exec()
    if (!commande) {
      return res.status(404).json({ message: "Panier introuvable" })
    }

    // Récupérer les lignes du panier et peupler les produits
    const lignes = await LigneCommande.find({ commande: commande._id })
      .populate({
        path: 'ref',
        select: 'nom prixHT images description',
        populate: {
          path: 'images',
          select: 'image avatar'
        }
      })
      .exec()

    // Calculer le total HT (priorité au prixUnitaireHT s'il existe)
    const totalHT = lignes.reduce((sum, l) => {
      const prixSource = (typeof l.prixUnitaireHT === 'number')
        ? l.prixUnitaireHT
        : Number(l.ref?.prixHT ?? 0)
      const quantite = Number(l.quantite ?? 0)
      return sum + (Number(prixSource) * quantite)
    }, 0)

    // Dériver une image principale par ligne depuis ref.images[0]
    const lignesWithImage = lignes.map(l => {
      const obj = l.toObject()
      let image
      const firstImage = Array.isArray(obj.ref?.images) ? obj.ref.images[0] : undefined
      if (firstImage && typeof firstImage === 'object') {
        const folder = 'uploads'
        const host = `${(req.protocol || 'http')}://${req.get('host')}`
        image = `${host}/${folder}/${firstImage.image}`
      }
      return { ...obj, image }
    })

    return res.status(200).json({
      commande: commande,
      lignes: lignesWithImage,
      totalHT
    })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: "Server error", error })
  }
}

// Créer explicitement un panier pour l'utilisateur courant si absent
const createPanier = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié" })
    }

    let commande = await Commande.findOne({ user: req.user.id, statut: true }).exec()
    if (commande) {
      return res.status(200).json(commande)
    }

    const numero = `PAN-${Date.now()}`
    commande = await Commande.create({
      user: req.user.id,
      numero,
      statut: true,
      totalHT: 0,
      tva: 0,
      totalTTC: 0,
      fraisLivraison: 0
    })
    return res.status(201).json(commande)
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: "Server error", error })
  }
}

export { createCommande, getAllCommandes, getCommandeById, updateCommande, deleteCommande, getPanier, createPanier }