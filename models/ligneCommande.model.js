import mongoose from 'mongoose';

const ligneCommandeSchema = new mongoose.Schema({
  produits: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Produit'
  }],
    quantite: {
      type: Number,
      default: 0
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
      ref: 'Commande'
    } 
}, { timestamps: true });

export default mongoose.model('LigneCommande', ligneCommandeSchema);
