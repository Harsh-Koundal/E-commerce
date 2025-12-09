import User from "../models/User.js";
import Order from "../models/Order.js";
import AccessoryOrder from "../models/AccessoryOrder.js"
import authMiddleware from "../middleware/authMiddleware.js";
import Vendor from "../models/Vendor.js";
import sendResponse from "../utils/sendResponse.js";
import Category from "../models/Category.js";
import AccessoryCategory from "../models/AccessoryCategory.js";
import Payment from "../models/payment.model.js";


const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password");
        const now = new Date();

        // This Month
        const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const thisMonthEnd = now;

        // Last Month
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
        const totalUsers = await User.countDocuments();

        const thisMonthUsers = await User.countDocuments({
            createdAt: { $gte: thisMonthStart, $lte: thisMonthEnd }
        });

        const lastMonthUsers = await User.countDocuments({
            createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd }
        });

        let percentageChange = 0;

        if (lastMonthUsers === 0 && thisMonthUsers > 0) {
            percentageChange = 100;
        } else if (lastMonthUsers > 0) {
            percentageChange =
                ((thisMonthUsers - lastMonthUsers) / lastMonthUsers) * 100;
        }

        return res.status(200).json({
            success: true,
            users,
            totalUsers,
            usersJoinedThisMonth: thisMonthUsers,
            percentageChange: Number(percentageChange.toFixed(2)),
        });

    } catch (error) {
        console.error("User stats error:", error);
        return res.status(500).json({
            success: false,
            message: "Error fetching stats",
            error: error.message
        });
    }
}

const getAllOrders = async (req, res) => {
    try {
        // First get all successful payment records
        const Payment = (await import("../models/payment.model.js")).default;
        const successfulPayments = await Payment.find({
            paymentStatus: "SUCCESS"
        }).select("orderId");

        // Extract order IDs from successful payments
        const paidOrderIds = successfulPayments.map(payment => payment.orderId);

        // Find orders that have successful payments
        const orders = await Order.find({
            _id: { $in: paidOrderIds }
        })
        .sort({ createdAt: -1 })
        .populate("userId categoryId vendor");

        const ordersWithCloudinaryLinks = orders.map(order => ({
            ...order.toObject(),
            files: order.files,
        }));

        // Monthly analytics

        const now = new Date();

        // This month
        const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const thisMonthEnd = now;

        // Last month
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

        const thisMonthOrders = orders.filter(o =>
            o.createdAt >= thisMonthStart && o.createdAt <= thisMonthEnd
        ).length;

        const lastMonthOrders = orders.filter(o =>
            o.createdAt >= lastMonthStart && o.createdAt <= lastMonthEnd
        ).length;

        let percentageChange = 0;

        if (lastMonthOrders === 0 && thisMonthOrders > 0) {
            percentageChange = 100;
        } else if (lastMonthOrders > 0) {
            percentageChange =
                ((thisMonthOrders - lastMonthOrders) / lastMonthOrders) * 100;
        }

        const totalOrders = orders.length;

        sendResponse(res, 200, "Orders fetched", "success", {
            totalOrders,
            thisMonthOrders,
            lastMonthOrders,
            percentageChange: Number(percentageChange.toFixed(2)),
            orders: ordersWithCloudinaryLinks
        });

    } catch (error) {
        console.error("Error fetching orders:", error);
        sendResponse(res, 500, "Error fetching orders", "error", error.message);
    }
};


const assignVendorToOrder = async (req, res) => {
    try {
        const { vendorId } = req.body;
        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { vendor: vendorId },
            { new: true }
        ).populate("vendor");
        sendResponse(res, 200, "Vendor assigned successfully", "success", order);
    } catch (err) {
        console.error(err);
        sendResponse(res, 500, "Error fetching orders", "error", err.message);
    }
};

const getAllAccessoryOrders = async (req, res) => {
    try {
        const accessoryOrders = await AccessoryOrder.find().populate("userId").sort({ createdAt: -1 });
        // res.json(accessoryOrders);
        sendResponse(res, 200, "Accessory orders fetched", "success", accessoryOrders)
    } catch (error) {
        console.error("Error fetching accessory orders:", error);
        // res.status(500).json({ message: "Error fetching accessory orders", error: error.message });
        sendResponse(res, 500, "Error fetching accessory orders", "error", error.message);
    }
}

const updateUserAddress = async (req, res) => {
    const { email, address, city, state, pincode } = req.body;

    try {
        const updatedUser = await User.findOneAndUpdate(
            { email: email },
            {
                address: {
                    address: address,
                    city: city,
                    state: state,
                    pincode: pincode,
                },
            },
            { new: true } // Return the updated document
        );

        if (!updatedUser) {
            // return res.status(404).json({ message: "User not found" });
            return sendResponse(res, 404, "User not found", "error");
        }

        // res.json(updatedUser);
        sendResponse(res, 200, "User address updated", "success", updatedUser);
    } catch (error) {
        console.error("Error updating address:", error);
        // res.status(500).json({ message: "Internal server error" });
        sendResponse(res, 500, "Error updating address", "error", error.message);
    }
}

const getOrderById = async (req, res) => {
    try {
        const  {id}  = req.params;
        const order = await Order.findById(id)
            .populate("userId", "email address")
            .populate("categoryId", "name")
            .populate("vendor", "name email pressName");

        if (!order) {
            return sendResponse(res, 404, "Order not found", "error", error.message);
        }
        sendResponse(res, 200, "Order fetched successfully", "success", order);
    } catch (error) {
        console.error("Error updating order:", error);
        // res.status(500).json({ message: "Error updating order", error: error.message });
        sendResponse(res, 500, "Error updating order", "error", error.message);
    }
}

const getAccessoryOrderById = async (req, res) => {
    try {
        const order = await AccessoryOrder.findById(req.params.orderId);
        if (!order) return sendResponse(res, 404, "Accessory Order not found", "error");

        order.status = req.body.status || order.status;

        if (req.body.totalCost !== undefined) {
            if (typeof req.body.totalCost !== "number" || req.body.totalCost < 0) {
                // return res.status(400).json({ message: "Invalid total cost" });
                sendResponse(res, 200, "Accessory Order updated", "success", order);
            }
            order.totalCost = req.body.totalCost;
        }

        await order.save();

        // res.json({ message: "Accessory Order updated", order });
        sendResponse(res, 200, "Accessory Order updated", "success", order);

    } catch (error) {
        console.error("Error updating accessory order:", error);
        // res.status(500).json({ message: "Error updating accessory order", error: error.message });
        sendResponse(res, 200, "Accessory Order updated", "success", error);
    }
}

const getAllVendors = async (req, res) => {
    try {
        const vendors = await Vendor.find();
        // res.status(200).json(vendors);
        sendResponse(res, 200, "Vendors fetched successfully", "success", vendors);
    } catch (err) {
        // res.status(500).json({ error: "Failed to fetch vendors" });
        sendResponse(res, 500, "Failed to fetch vendors", "error", err.message);
    }
}

export const getTopProducts = async (req, res) => {
    try {
        const limit = Number(req.query.limit) || 4;
        const successfulPayment = await Payment.find({ paymentStatus: "SUCCESS" }).select("orderId");

        const paidOrderIds = successfulPayment.map(payment => payment.orderId);
        if(paidOrderIds.length === 0){
            return sendResponse(
                res,
                200,
                "No orders found",
                "success",
                []
            );
        }

        const topProducts = await Order.aggregate([
            {
                $match:{
                    _id:{$in:paidOrderIds}
                }
            },
            // Group subcategory stats
            {
                $group: {
                    _id: "$subCategory",
                    totalOrders: { $sum: 1 },
                    totalRevenue: { $sum: "$totalCost" },
                    averagePrice: { $avg: "$totalCost" },
                    latestOrder: { $last: "$$ROOT" }
                }
            },

            // Sort by most ordered
            { $sort: { totalOrders: -1 } },

            // Limit to top 3–4
            { $limit: limit },

            // Format data
            {
                $project: {
                    _id: 0,
                    subCategory: "$_id",
                    totalOrders: 1,
                    totalRevenue: 1,
                    averagePrice: { $round: ["$averagePrice", 2] },
                    lastOrderPrice: "$latestOrder.totalCost"
                }
            }
        ]);

        return sendResponse(
            res,
            200,
            "Top products with user and price fetched successfully",
            "success",
            topProducts
        );

    } catch (error) {
        console.error("Error fetching top products:", error);
        return sendResponse(res, 500, "Internal Server Error", "error");
    }
};

export const getTotalProducts = async (req, res) => {
    try{
        const mainCategories = await Category.find().lean();
        const accessoryCategories = await AccessoryCategory.find().lean();
        let totalProducts = 0;

        mainCategories.forEach(category => {
            totalProducts += category.subcategories.length;
        });

        accessoryCategories.forEach(category => {
            totalProducts += category.subcategories.length;
        });
        return res.status(200).json({
            success: true,
            totalProducts,
            message: "Total products fetched successfully"
        });
    }catch (error) {
        console.error("Error fetching total products:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message
        });
    }
};

// revenue 
export const getRevenue = async (req, res) => {
    try {
        const now = new Date();

        // This Month
        const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        // Last Month
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

        const filter = {
            status: "completed",
            transactionId: { $ne: null }
        };

        // Current month revenue
        const currentAgg = await Order.aggregate([
            {
                $match: {
                    ...filter,
                    createdAt: { $gte: currentMonthStart, $lte: currentMonthEnd }
                }
            },
            { $group: { _id: null, revenue: { $sum: "$totalCost" } } }
        ]);

        const currentRevenue = Math.floor(currentAgg[0]?.revenue) || 0;

        // Last month revenue
        const lastAgg = await Order.aggregate([
            {
                $match: {
                    ...filter,
                    createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd }
                }
            },
            { $group: { _id: null, revenue: { $sum: "$totalCost" } } }
        ]);

        const lastMonthRevenue = lastAgg[0]?.revenue || 0;

        // % Change
        let percentageChange = 0;

        if (lastMonthRevenue === 0 && currentRevenue > 0) {
            percentageChange = 100;
        } else if (lastMonthRevenue > 0) {
            percentageChange =
                ((currentRevenue - lastMonthRevenue) / lastMonthRevenue) * 100;
        }


        return res.status(200).json({
            success: true,
            currentRevenue,
            lastMonthRevenue,
            percentageChange: Number(percentageChange.toFixed(2)),
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong",
            error: error.message
        });
    }
};




export {
    getAllUsers,
    getAllOrders,
    assignVendorToOrder,
    getAllAccessoryOrders,
    updateUserAddress,
    getOrderById,
    getAccessoryOrderById,
    getAllVendors
};