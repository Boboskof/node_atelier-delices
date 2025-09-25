
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

// Schéma de base Utilisateur (attributs communs)
const userSchema = new mongoose.Schema({
    email: { type: String, required: true, lowercase: true, unique: true },
    password: { type: String, required: true },
    nom: { type: String, required: true },
    prenom: { type: String, required: true },
    avatar: { type: String }, // chemin vers l'image d'avatar
    role: { type: String, enum: ['admin', 'employe', 'client'], default: 'client', required: true }
  }, {
    timestamps: true,
    discriminatorKey: 'role'
  });

// Hash du mot de passe à la création/mise à jour
userSchema.pre("save", async function(){
  if(this.isModified("password")){
    this.password = await bcrypt.hash(this.password, 10)
  }
})

userSchema.pre("findOneAndUpdate", async function () {
  const update = this.getUpdate();
  if (update && update.password) {
    const hashed = await bcrypt.hash(update.password, 10);
    this.setUpdate({
      ...update,
      password: hashed
    });
  }
})

// Modèle de base
const User = mongoose.model('User', userSchema);

// Discriminator Employe (attributs spécifiques employé)
const EmployeSchema = new mongoose.Schema({
  poste: { 
    type: String,
    enum: [
      'Chef Pâtissier',
      'Chef Chocolatier',
      'Second Pâtissier',
      'Chef de Partie',
      'Commis',
      'Responsable Boutique'
    ]
  },
  adressePro: { type: String },
  telephonePro: { type: String },
  images: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Image'
      }]
});

// Discriminator Client (attributs spécifiques client)
const ClientSchema = new mongoose.Schema({
  adresse: { type: String, required: true },
  telephone: { type: String, required: true },
  commande: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Commande' }],
  panier: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Commande' }]
});

export const Employe = User.discriminator('employe', EmployeSchema);
export const Client = User.discriminator('client', ClientSchema);

export default User;
