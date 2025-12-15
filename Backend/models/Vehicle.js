import mongoose from "mongoose";

const vehicleSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Agent", // ya "User" depending on who owns the vehicle
      required: true,
      unique: true, // ek user ke liye sirf ek vehicle
    },
    vehicleType: {
      type: String,
      enum: ["Bike", "Scooter", "Car", "Van", "Truck"],
      required: true,
    },
    vehicleNumber: {
      type: String,
      required: true,
      unique: true,
    },
    model: {
      type: String,
      required: true,
    },
    color: {
      type: String,
      required: true,
    },
    rcDocument: {
      type: String, // file URL ya path
    },
    insuranceDocument: {
      type: String, // file URL ya path
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Vehicle", vehicleSchema);
