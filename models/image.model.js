import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema({
    image: {
      type: String,
      required: true
    },
    avatar: {
      type: Boolean,
      default: false
    },
    alt: {
      type: String,
    },
    // ordre: {
    //   type: Number
    // }
}, { timestamps: true });

export default mongoose.model('Image', imageSchema);
