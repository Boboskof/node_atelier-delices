import mongoose from 'mongoose';

const commandeSchema = new mongoose.Schema({
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    numero: {
      type: String,
      required: true
    },
    statut: {
      type: Boolean,
      default: true
    },
    totalHT: {
      type: Number,
      default: 0
    },
    tva: {
      type: Number,
      default: 0
    },
    totalTTC: {
      type: Number,
      default: 0
    },
    fraisLivraison: {
      type: Number,
      default: 0
    },
    facturePDF: {
      type: String
    }
}, { timestamps: true });

export default mongoose.model('Commande', commandeSchema);
