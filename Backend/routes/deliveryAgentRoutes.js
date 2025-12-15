import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getOnlineAgents } from "../controllers/agentContoller.js";
import { getDeliveries } from "../controllers/agentContoller.js";
import {
  addAddress,
  getAddresses,
  updateAddress,
  deleteAddress
} from "../controllers/agentContoller.js";

import {
  registerAgent,
  loginAgent,
  logoutAgent,
} from "../controllers/agentAuth.controller.js";
import { getVehicleDetails } from "../controllers/agentContoller.js";
import {
  getProfile,
  updateProfile,
  updateAvailability,
} from "../controllers/agentProfile.controller.js";
import {
  getAssignedOrders,
  updateOrderStatus,
} from "../controllers/agentOrders.controller.js";
import { updateLocation } from "../controllers/agentLocation.controller.js";
import { getEarnings } from "../controllers/agentContoller.js";
import { getNotifications } from "../controllers/agentNotification.controller.js";
import { contactSupport } from "../controllers/agentSupport.controller.js";
import { updateVehicleDetails } from "../controllers/agentContoller.js";

import { getAgentRating } from "../controllers/agentContoller.js";

const router = express.Router();

// Auth
router.post("/auth/register", registerAgent);
router.post("/auth/login", loginAgent);
router.post("/auth/logout", authMiddleware, logoutAgent);

// Profile
router.get("/profile", authMiddleware, getProfile);
router.put("/update-profile", authMiddleware, updateProfile);
router.post("/availability", authMiddleware, updateAvailability);
router.put("/update-vehicle", authMiddleware, updateVehicleDetails);
router.get("/vehicle", authMiddleware, getVehicleDetails);
router.get("/deliveries", authMiddleware, getDeliveries);
router.get("/rating", authMiddleware, getAgentRating);
// Orders
router.get("/orders/assigned", authMiddleware, getAssignedOrders);
router.patch("/orders/:id/status", authMiddleware, updateOrderStatus);

// Location
router.post("/location", authMiddleware, updateLocation);

// Earnings
router.get("/earnings", authMiddleware, getEarnings);

// Notifications
router.get("/notifications", authMiddleware, getNotifications);

// Support
router.post("/support/request", authMiddleware, contactSupport);
//get online agents
router.get("/onlineagents", authMiddleware, getOnlineAgents);
//address management 


router.post("/address", authMiddleware, addAddress);
router.get("/address", authMiddleware, getAddresses);
router.put("/address/:id", authMiddleware, updateAddress);
router.delete("/address/:id", authMiddleware, deleteAddress);
export default router;
