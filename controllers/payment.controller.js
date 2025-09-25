import Stripe from "stripe"
import dotenv from "dotenv"
import Commande from "../models/commande.model.js"
import ligneCommande from "../models/ligneCommande.model.js"
import Produit from "../models/produit.model.js"

dotenv.config()
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
// Créer une session de paiement
export const createCheckoutSession = async (req, res) => {
    try {
      const {id} = req.params
        const commande = await Commande.findById(id).populate("user", "email nom prenom");
        if(!commande){
            return res.status(404).json({message: "Commande non trouvée"});
        }
        const lignesCommande = await ligneCommande.find({ commande: id }).populate("ref", "prix titre");
        let items = []
        if(lignesCommande.length == 0){
            return res.status(400).json({message: "Le panier est vide"});
        }
        lignesCommande.map((line) => {
          let item = {
            price_data: {
              currency: "eur",
              product_data: {
                name: line.ref.titre,
              },
              // Stripe requires an integer number of cents; guard against float precision
              unit_amount: Math.round(Number(line.ref.prix) * 100),
            },
            quantity: line.quantity,
          };
          items.push(item);
        });

    const client = await stripe.customers.create({
        name: `${commande.user.prenom} ${commande.user.nom}`,
        email: commande.user.email,
        address: {
            line1: commande.user.adresse,
            postal_code: commande.user.zipcode,
            city: commande.user.ville,
            country: 'FR',
        },
        metadata: {
            commandId: id,
        },
    });

    const session = await stripe.checkout.sessions.create({
        customer: client.id,
        payment_method_types: ["card"],
        line_items: items, // les produits envoyés depuis le frontend
        mode: "payment",
    // les url à adapter en cas de succè ou échec de la transaction
        success_url: "http://localhost:5173/success",
        cancel_url: "http://localhost:5173/cancel",
        metadata: { commandId: id },
        invoice_creation: { enabled: true },
    });
        res.json({ url: session.url }); // URL vers la page de paiement Stripe
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Webhook : Stripe informe le backend quand un paiement est validé
export const webhookHandler = async(req, res) => {
    const sig = req.headers["stripe-signature"];
    let event;
      try {
        event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
        );
      } catch (err) {
    return res.status(400).send(`⚠ Webhook error: ${err.message}`);
  }
// Traitement selon le type d'événement
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      console.log("💰 Paiement réussi :", session);
      // Si paiement créé via route commande
      const commandeId = session?.metadata?.commandId || session?.metadata?.commandeId
      if (commandeId) {
        try {
          const commande = await Commande.findById(commandeId)
          if (commande) {
            // Décrémenter le stock pour chaque ligne liée à la commande
            const lignes = await ligneCommande.find({ commande: commandeId })
            for (const line of lignes) {
              const qty = Number(line?.quantite ?? line?.quantity ?? 1)
              if (Array.isArray(line?.produits) && line.produits.length > 0) {
                for (const pid of line.produits) {
                  await Produit.findByIdAndUpdate(pid, { $inc: { stock: -qty } })
                }
              } else if (line?.ref) {
                await Produit.findByIdAndUpdate(line.ref, { $inc: { stock: -qty } })
              }
            }
            // Marquer la commande comme payée
            commande.statut = false
            try {
              if (session.invoice) {
                const invoice = await stripe.invoices.retrieve(session.invoice)
                commande.facturePDF = invoice?.hosted_invoice_url || commande.facturePDF
              }
            } catch {}
            await commande.save()
          }
        } catch (e) {
          console.log('Webhook post-traitement erreur:', e)
        }
      } else {
        // Paiement issu du panier direct: gérer la création de commande ici si souhaité
        // On pourrait lire session.display_items / line_items via l'API si besoin (Stripe API v2022+)
      }
    }
  res.json({ received: true });
};

// Créer une session depuis le panier (pas de commande BDD)
export const createCheckoutSessionFromCart = async (req, res) => {
  try {
    const { items, customer, metadata } = req.body || {}
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "items requis (array non vide)" })
    }
    const normalized = []
    for (const it of items) {
      const name = String(it?.name || '').trim()
      const unit_amount = Number(it?.unit_amount)
      const quantity = Number(it?.quantity || 1)
      if (!name || !Number.isFinite(unit_amount) || unit_amount < 1 || !Number.isFinite(quantity) || quantity < 1) {
        return res.status(400).json({ message: "Chaque item doit avoir name, unit_amount (centimes), quantity (>=1)" })
      }
      normalized.push({ name, unit_amount: Math.round(unit_amount), quantity: Math.floor(quantity) })
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: customer?.email || undefined,
      line_items: normalized.map((it) => ({
        price_data: {
          currency: "eur",
          product_data: { name: it.name },
          unit_amount: it.unit_amount,
        },
        quantity: it.quantity,
      })),
      success_url: process.env.CHECKOUT_SUCCESS_URL || "http://localhost:5173/success",
      cancel_url: process.env.CHECKOUT_CANCEL_URL || "http://localhost:5173/cancel",
      metadata: {
        ...(metadata || {}),
        source: "cart",
      },
      invoice_creation: { enabled: true },
    })
    return res.status(200).json({ url: session.url })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ message: "Erreur création session", error: error?.message || String(error) })
  }
}