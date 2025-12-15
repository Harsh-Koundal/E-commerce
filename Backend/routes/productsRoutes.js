import express from "express";
import { getAllProducts } from "../controllers/ProductsController.js";

const router = express.Router();

router.get("/", getAllProducts);

export default router;
