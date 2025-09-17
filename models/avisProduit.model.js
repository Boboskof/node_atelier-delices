import mongoose from 'mongoose';

const avisProduitSchema = new mongoose.Schema({
    note: {
      type: String
    },
    commentaire: {
      type: String
    }
}, { timestamps: true });

export default mongoose.model('AvisProduit', avisProduitSchema);
