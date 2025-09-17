import mongoose from 'mongoose';

const commandeSchema = new mongoose.Schema({
    numero: {
      type: String,
      required: true
    },
    statut: {
      type: Boolean,
      required: true
    },
    totalHT: {
      type: Number,
      required: true
    },
    tva: {
      type: Number,
      required: true
    },
    totalTTC: {
      type: Number,
      required: true
    },
    fraisLivraison: {
      type: Number,
      required: true
    },
    facturePDF: {
      type: String
    }
}, { timestamps: true });

export default mongoose.model('Commande', commandeSchema);
