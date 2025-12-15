import Agent from "../models/Agent.js";
import sendResponse from "../utils/sendResponse.js";
import Order from "../models/Order.js";
import Vehicle from "../models/Vehicle.js";
import Address from "../models/Address.js";

export const addAddress = async (req, res) => {
  try {
    const userId = req.userId;

    // If first address → make it default
    const existing = await Address.findOne({ user: userId });

    const address = await Address.create({
      user: userId,
      ...req.body,
      isDefault: existing ? false : true
    });

    return res.status(201).json({
      success: true,
      message: "Address added successfully",
      data: address
    });

  } catch (error) {
    console.log("ADD ADDRESS ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};
export const getAddresses = async (req, res) => {
  try {
    const userId = req.userId;

    const addresses = await Address.find({ user: userId }).sort({ isDefault: -1 });

    return res.status(200).json({
      success: true,
      message: "Addresses fetched successfully",
      data: addresses
    });

  } catch (error) {
    console.log("GET ADDRESS ERROR:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
export const updateAddress = async (req, res) => {
  try {
    const userId = req.userId;
    const addressId = req.params.id;

    const address = await Address.findOne({ _id: addressId, user: userId });
    if (!address)
      return res.status(404).json({ success: false, message: "Address not found" });

    // If making default → unset previous defaults
    if (req.body.isDefault === true) {
      await Address.updateMany(
        { user: userId },
        { $set: { isDefault: false } }
      );
    }

    const updated = await Address.findByIdAndUpdate(addressId, req.body, { new: true });

    return res.status(200).json({
      success: true,
      message: "Address updated successfully",
      data: updated
    });

  } catch (error) {
    console.log("UPDATE ADDRESS ERROR:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
export const deleteAddress = async (req, res) => {
  try {
    const userId = req.userId;
    const addressId = req.params.id;

    const address = await Address.findOne({ _id: addressId, user: userId });
    if (!address)
      return res.status(404).json({ success: false, message: "Address not found" });

    await Address.findByIdAndDelete(addressId);

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully"
    });

  } catch (error) {
    console.log("DELETE ADDRESS ERROR:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};


export const getOnlineAgents = async (req, res) => {
  try {
    // Sirf online agents fetch karna
    const agents = await Agent.find({ status: "online" }).select("agentId name phone vehicle");

    if (!agents.length) {
      return sendResponse(res, 404, "No online agents available");
    }

    return sendResponse(res, 200, "Online agents fetched successfully", "success", agents);
  } catch (error) {
    return sendResponse(res, 500, "Error fetching online agents", null, error.message);
  }
};

export const getEarnings = async (req, res) => {
  try {
    const agentId = req.userId;

    // Filters from query parameters
    let filters = { assignedTo: agentId };   // your agent assignment field
    let { startDate, endDate, status } = req.query;

    if (startDate && endDate) {
      filters.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    if (status) {
      filters.status = status;
    }

    // Fetch all orders for agent with filters
    const orders = await Order.find(filters);

    // Calculate totals
    let totalEarnings = 0;
    let weekly = 0;
    let cashToCollect = 0;

    const today = new Date();
    const oneWeekAgo = new Date(today);
    oneWeekAgo.setDate(today.getDate() - 7);

    for (let order of orders) {
      totalEarnings += order.deliveryFee || 0;

      // Weekly earnings
      if (new Date(order.createdAt) >= oneWeekAgo) {
        weekly += order.deliveryFee || 0;
      }

      // Cash to collect
      if (order.paymentMode === "COD") {
        cashToCollect += order.totalAmount || 0;
      }
    }

    return sendResponse(
      res,
      200,
      "Agent earnings fetched successfully",
      "success",
      {
        totalEarnings,
        weekly,
        cashToCollect,
        ordersCount: orders.length
      }
    );
  } catch (error) {
    console.error("Earnings Error:", error);
    return sendResponse(res, 500, "Server Error", "error");
  }
};
export const updateVehicleDetails = async (req, res) => {
  try {
    const agentId = req.userId; // authMiddleware se milta hai
    const { vehicle } = req.body;

    if (!vehicle) {
      return sendResponse(res, 400, "Vehicle details missing", "error");
    }

    const agent = await Agent.findById(agentId);

    if (!agent) {
      return sendResponse(res, 404, "Agent not found", "error");
    }

    agent.vehicle = vehicle;
    await agent.save();

    return sendResponse(res, 200, "Vehicle details updated successfully", "success", {
      vehicle: agent.vehicle,
    });
  } catch (err) {
    console.error("Vehicle Update Error:", err);
    return sendResponse(res, 500, "Server error", "error");
  }
};

export const getVehicleDetails = async (req, res) => {
  try {
    const userId = req.userId; // authMiddleware se milega

    const vehicle = await Vehicle.findOne({ user: userId });

    if (!vehicle) {
      return res.status(404).json({
        message: "Vehicle details not found",
        success: false,
      });
    }

    return res.status(200).json({
      message: "Vehicle details fetched successfully",
      success: true,
      data: vehicle,
    });

  } catch (error) {
    console.error("GET VEHICLE ERROR:", error);
    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};
export const getDeliveries = async (req, res) => {
  try {
    const agentId = req.userId; // assume authMiddleware sets req.userId

    // Fetch all orders assigned to this agent
    const orders = await Order.find({ assignedAgent: agentId })
      .populate("userId", "name email phone") // optional: user info
      .populate("categoryId", "name")        // optional: category info
      .sort({ createdAt: -1 });              // latest first

    if (!orders.length) {
      return sendResponse(res, 200, "No deliveries assigned", "success", []);
    }

    return sendResponse(res, 200, "Deliveries fetched successfully", "success", orders);

  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, "Internal server error", "error");
  }
};
export const getAgentRating = async (req, res) => {
  try {
    const agentId = req.userId; // authMiddleware se aa raha hai

    // Fetch all ratings for this agent
    const ratings = await Agent.find({ agentId })
      .sort({ createdAt: -1 })
      .populate("userId", "name email"); // optional: user info

    if (!ratings.length) {
      return sendResponse(res, 200, "No ratings found for this agent", "success", {
        averageRating: 0,
        totalReviews: 0,
        reviews: [],
      });
    }

    // Calculate average rating
    const totalReviews = ratings.length;
    const averageRating =
      ratings.reduce((sum, r) => sum + r.rating, 0) / totalReviews;

    return sendResponse(res, 200, "Agent ratings fetched successfully", "success", {
      averageRating: Number(averageRating.toFixed(1)),
      totalReviews,
      reviews: ratings,
    });

  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, "Internal server error", "error");
  }
};
/*
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user  = await Agent.findOne({ email });

    // if (!user) return res.status(404).json({ message: "User not found" });
    if (!user) return sendResponse(res, 404, "User not found", "error");


    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetToken = resetToken;
    user.tokenExpiry = Date.now() + 3600000; // 1-hour expiry

    await user.save();
    
    console.log("✅ Stored Token in DB:", resetToken); // <--- LOG TOKEN SAVED IN DB
    console.log("⏳ Token Expiry:", new Date(user.tokenExpiry).toLocaleString());

    const resetLink = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "Password Reset",
      html: `<p>Click <a href="${resetLink}">here</a> to reset your password.</p>`,
    };

    transporter.sendMail(mailOptions, (err, info) => {
      if (err) {
        console.error("❌ Error sending email:", err);
        // return res.status(500).json({ message: "Error sending email" });
        return sendResponse(res, 500, "Error sending email", "error");

      }
      console.log("📧 Reset email sent:", info.response);
      // res.json({ message: "Password reset email sent" });
      sendResponse(res, 200, "Password reset email sent", "success");

    });

  } catch (error) {
    console.error("❌ Forgot Password Error:", error);
    // res.status(500).json({ message: "Server error" });
    sendResponse(res,500,"Server error", "error",error)
  }
}
  */
