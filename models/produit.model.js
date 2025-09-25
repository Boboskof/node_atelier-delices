import mongoose from 'mongoose';

const produitSchema = new mongoose.Schema({
    nom: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    prixHT: {
      type: Number,
      required: true
    },
    stock: {
      type: Number,
      required: true
    },
    compositions: {
      type: [String],
      default: []
    },
    allergenes: {
      type: [String],
      default: []
    },
    statut: {
      type: Boolean,
      default: true
    },
    categories: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Categorie'
    }],
    commandes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Commande'
    }],
    ligneCommandes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LigneCommande'
    }],
    images: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Image'
    }]
  }, { timestamps: true });

// Méthode pour convertir le prix en centimes (requis par Stripe)
produitSchema.methods.getPrixStripe = function() {
    return Math.round(this.prixHT * 100);
};

// Méthode statique pour convertir un prix en centimes
produitSchema.statics.convertirEnCentimes = function(prixEnEuros) {
    return Math.round(prixEnEuros * 100);
};

// Méthode statique pour convertir des centimes en euros
produitSchema.statics.convertirEnEuros = function(prixEnCentimes) {
    return prixEnCentimes / 100;
};

export default mongoose.model('Produit', produitSchema);
