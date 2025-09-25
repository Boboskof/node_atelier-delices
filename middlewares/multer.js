
// Middleware d'upload d'images avec Multer
// - Normalise les noms de fichiers (accents/espaces -> tirets, minuscules)
// - Sépare les dossiers: images générales (/uploads) et avatars (/uploadAvatar)
// - Filtre les types MIME autorisés (jpg/png/gif) et limite la taille/nombre
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

// Récupération des chemins absolus pour construire les répertoires d'upload
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Répertoires de destination
const uploadDir = path.join(__dirname, '../uploads')          // images "classiques"
const uploadAvatarDir = path.join(__dirname, '../uploadAvatar') // images d'avatar uniquement
// Création des répertoires si absents
if(!fs.existsSync(uploadDir)) {fs.mkdirSync(uploadDir, {recursive: true})}
if(!fs.existsSync(uploadAvatarDir)) {fs.mkdirSync(uploadAvatarDir, {recursive: true})}

// Storage par défaut: enregistre dans /uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir)
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase()
        let baseName = path.basename(file.originalname, ext)
        // Normalisation du nom de fichier: retirer accents, espaces, caractères spéciaux
        baseName = baseName
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^a-z0-9-]/g, '')
            .replace(/-+/g, '-')
            .replace(/^-|-$|/g, '')
        const finalName = baseName + '_' + Date.now() + ext
        cb(null, finalName)
    }
})

// Storage avatar: enregistre dans /uploadAvatar
const avatarStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadAvatarDir)
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase()
        let baseName = path.basename(file.originalname, ext)
        // Même normalisation que pour le storage par défaut
        baseName = baseName
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^a-z0-9-]/g, '')
            .replace(/-+/g, '-')
            .replace(/^-|-$|/g, '')
        const finalName = baseName + '_' + Date.now() + ext
        cb(null, finalName)
    }
})

// Storage flexible: route vers /uploadAvatar si avatar, sinon /uploads
const flexibleStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const queryAvatar = req?.query?.avatar === 'true' || req?.query?.avatar === '1'
        const isAvatarField = file.fieldname === 'avatar'
        const dest = (queryAvatar || isAvatarField) ? uploadAvatarDir : uploadDir
        cb(null, dest)
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase()
        let baseName = path.basename(file.originalname, ext)
        baseName = baseName
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^a-z0-9-]/g, '')
            .replace(/-+/g, '-')
            .replace(/^-|-$|/g, '')
        const finalName = baseName + '_' + Date.now() + ext
        cb(null, finalName)
    }
})

// Filtre de types MIME autorisés
// Ajoutez d'autres types si nécessaire (ex: 'image/webp')
const fileFilter = (req, file, cb) => {
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif']
    if(allowedMimeTypes.includes(file.mimetype)){
        cb(null, true)
    }else{
        cb(new Error("Type de fichier non autorisé"), false)
    }
}

// Export: uploader générique (dir /uploads)
export const upload = multer({ 
    storage: storage,
    fileFilter: fileFilter,
    // Limites: 5 Mo par fichier, 5 fichiers max par requête
    limits: { 
        fileSize: 5 * 1024 * 1024,
        files: 5, 
    }
})

// Export: uploader avatars (dir /uploadAvatar)
export const uploadAvatar = multer({
    storage: avatarStorage,
    fileFilter: fileFilter,
    limits: { 
        fileSize: 5 * 1024 * 1024,
        files: 5
    }
})

// Export: uploader flexible (accepte 'image' ou 'avatar', route dossier dynamiquement)
export const uploadFlexible = multer({
    storage: flexibleStorage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 5
    }
})