import express from "express";
import { createCheckoutSession, createCheckoutSessionFromCart } from "../controllers/payment.controller.js";

const router = express.Router();

// Option commande (ID en param)
router.post("/checkout/:id", createCheckoutSession);
// Option panier direct
router.post("/checkout", createCheckoutSessionFromCart);

export default router;