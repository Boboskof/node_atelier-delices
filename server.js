import express from "express"
import db from "./db/db.js"
import path from "node:path"
import { fileURLToPath } from "node:url"
import cors from "cors"
import userRouter from "./routes/user.route.js"
import produitRouter from "./routes/produit.route.js"
import imagesRouter from "./routes/image.route.js"
import categoriesRouter from "./routes/categorie.route.js"
import ligneCommandeRouter from "./routes/ligneCommande.route.js"
import commandeRouter from "./routes/commande.route.js"
import paymentRouter from './routes/payment.route.js';
import { webhookHandler } from "./controllers/payment.controller.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express()
const port = process.env.PORT || 3000

app.use(cors())
app.post('/webhook', express.raw({type: 'application/json'}), webhookHandler); // route pour le webhook Stripe
app.use(express.json())

// Gestion des erreurs de JSON invalide
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && 'body' in err) {
        return res.status(400).json({ erreur: 'JSON invalide', details: err.message })
    }
    next(err)
})

// Routes
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/uploadAvatar", express.static(path.join(__dirname, "uploadAvatar")));
app.use("/user", userRouter)
app.use("/produit", produitRouter)
app.use("/image", imagesRouter)
app.use("/ligneCommande", ligneCommandeRouter)
app.use("/commande", commandeRouter)
app.use("/categorie", categoriesRouter)
app.use("/api/payment", paymentRouter);

// Connexion à la base de données
db()

app.listen(port, () => {
    console.log(`Le serveur écoute sur le port ${port}`)
})

