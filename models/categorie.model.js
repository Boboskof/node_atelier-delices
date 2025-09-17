import mongoose from 'mongoose';

const categorieSchema = new mongoose.Schema({
    nom: {
      type: String
    },
    images: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Image'
    }],
    produits: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Produit'
    }]
}, { timestamps: true });

export default mongoose.model('Categorie', categorieSchema);
