import mongoose from "mongoose";

const subCategorySchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    description: String,
    image: String,

    material: String,
    sizeOptions: [String],
    colorOptions: [String],
    customizationOptions: String,
    baseCost: Number,
    customizationCosts: Object,
    availableSizes: [String],
    availableColors: [String],

    colorType: Object,
    costPerCopy: Object,
    paperTypes: Object,
    printQualities: Object,
    printedSides: Object,
    bindingOptions: Object,
    laminationOptions: Object,
    pageOrientations: Object,
    coverPages: Object,
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    //Basic info
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: String,
    image: String,

    paperSize: String,
    colorType: Object,
    costPerCopy: Object,
    paperTypes: Object,
    printQualities: Object,
    printedSides: Object,
    bindingOptions: Object,
    laminationOptions: Object,
    pageOrientations: Object,
    coverPages: Object,

    dynamicPricing: Boolean,
    cost: Number,

    //subcategories
    subcategories: [subCategorySchema],

    //Status 
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Products = mongoose.model(
  "Products",
  productSchema
);

export default Products;
