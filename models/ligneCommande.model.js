import mongoose from 'mongoose';

const ligneCommandeSchema = new mongoose.Schema({
  ref: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Produit',
    required: true
  },
  quantite: {
    type: Number,
    required: true,
    default: 1
  },
  prixUnitaireHT: {
    type: Number,
    required: true
  },
  tva: {
    type: Number,
    required: true
  },
  commande: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Commande',
    required: true
  }
}, { timestamps: true });

export default mongoose.model('LigneCommande', ligneCommandeSchema);
