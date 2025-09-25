import { connect } from "mongoose";

function db() {
    const dbUri = process.env.DB_URI || "mongodb://localhost:27017/node_atelierDelice"
    connect(dbUri)
        .then(() => console.log("Connexion à la base de données réussie"))
        .catch((error) => {console.error("Erreur de connexion à la base de données:", error)})
}

export default db;
