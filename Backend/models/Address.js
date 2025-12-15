import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: String,
    phone: String,
    addressLine: String,
    city: String,
    state: String,
    pincode: String,
    landmark: String,
    type: { type: String, enum: ["home", "office", "other"], default: "home" },
    isDefault: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("Address", addressSchema);
