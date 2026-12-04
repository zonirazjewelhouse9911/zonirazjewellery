const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  product_id: {
    type: String,
    required: true,
    unique: true
  },
  category_id: {
    type: String,
    required: true
  },
  product_category: {
    type: String,
    required: false
  },
  product_subcategory: {
    type: String,
    required: false
  },
  subcategory_id: {
    type: String,
    required: true
  },
  product_title: {
    type: String,
    required: true
  },
  product_code: {
    type: String,
    required: true
  },
  hsn_code: {
    type: String,
    default: "00"
  },
  product_type: {
    type: String,
    default: "diamond"
  },
  product_slug: {
    type: String,
    required: true
  },
  name: {
    type: String
  },
  slug: {
    type: String
  },
  description: {
    type: String
  },
  price: {
    type: Number,
    default: 0
  },
  basePrice: {
    type: Number,
    default: 0
  },
  making_charges: {
    type: Number,
    default: 0
  },
  makingCharges: {
    type: Number,
    default: 0
  },
  discount: {
    type: Number,
    default: 0
  },
  stock: {
    type: Number,
    default: 0
  },
  gender: {
    type: String
  },
  size_id: {
    type: String // Comma-separated sizes (e.g. "1,2,3...")
  },
  ringsize_id: {
    type: String
  },
  banglesize_id: {
    type: String
  },
  chainsize_id: {
    type: String,
    default: "384"
  },
  karat_id: {
    type: String // Comma-separated karats (e.g. "1,2")
  },
  metal_type: {
    type: String // Comma-separated metal types (e.g. "2,3")
  },
  gallery: {
    type: mongoose.Schema.Types.Mixed // Can store parsed JSON object or raw JSON string
  },
  height: {
    type: Number,
    default: 0
  },
  diamond_quality: {
    type: String
  },
  diamond_rate_ij_si: {
    type: Number,
    default: 0
  },
  diamond_rate_gh_vs: {
    type: Number,
    default: 0
  },
  diamond_rate_ef_vvs: {
    type: Number,
    default: 0
  },
  diamond_rate_fg_si: {
    type: Number,
    default: 0
  },
  custom_diamond_rates: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  width: {
    type: Number,
    default: 0
  },
  noof_gem: {
    type: Number,
    default: 0
  },
  gold_weight: {
    type: Number,
    default: 0
  },
  diamond_weight: {
    type: Number,
    default: 0
  },
  diamond_count: {
    type: Number,
    default: 0
  },
  solitaires_weight: {
    type: Number,
    default: 0
  },
  solitaire_weight: {
    type: Number,
    default: 0
  },
  solitaires_price: {
    type: Number,
    default: 0
  },

  solitaires_quality: {
    type: String
  },
  solitaire_price_ij_si: {
    type: Number,
    default: 0
  },
  solitaire_price_gh_vs: {
    type: Number,
    default: 0
  },
  solitaire_price_ef_vvs: {
    type: Number,
    default: 0
  },
  solitaire_price_fg_si: {
    type: Number,
    default: 0
  },
  custom_solitaire_prices: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  solitaire_setting: {
    type: String,
    default: "Prong Setting"
  },
  solitaires_setting: {
    type: String,
    default: "Prong Setting"
  },
  product_weight: {
    type: Number,
    default: 0
  },
  center_diamond_weight: {
    type: Number,
    default: null
  },
  center_diamond_price: {
    type: Number,
    default: null
  },
  custom_type: {
    type: String,
    default: "0"
  },
  color_stone: {
    type: String,
    default: null
  },
  color_stone_weight: {
    type: Number,
    default: 0
  },
  color_stone_count: {
    type: Number,
    default: 0
  },
  color_stone_price: {
    type: Number,
    default: 0
  },
  gemstone_info: {
    type: String,
    default: null
  },
  gemstone_weight: {
    type: Number,
    default: 0
  },
  gemstone_price: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    default: "1"
  },
  feature: {
    type: String,
    default: "0"
  },
  topselling: {
    type: String,
    default: "0"
  },
  sessional: {
    type: String,
    default: "0"
  },
  meta_title: {
    type: String
  },
  meta_keyword: {
    type: String
  },
  meta_description: {
    type: String
  },
  is_set: {
    type: Boolean,
    default: false
  },
  set_items: {
    type: mongoose.Schema.Types.Mixed,
    default: []
  },
  create_date: {
    type: Date,
    default: Date.now
  },
  modify_date: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: {
    createdAt: "create_date",
    updatedAt: "modify_date"
  }
});

// Step 4b — MongoDB Indexes for fast queries
productSchema.index({ category_id: 1, status: 1 });
productSchema.index({ subcategory_id: 1, status: 1 });
productSchema.index({ product_category: 1, status: 1 });
productSchema.index({ product_subcategory: 1, status: 1 });
productSchema.index({ product_slug: 1 });
productSchema.index({ slug: 1 });
productSchema.index({ product_code: 1 });
productSchema.index({ feature: 1, status: 1 });
productSchema.index({ topselling: 1, status: 1 });
productSchema.index({ is_trending: 1, status: 1 });
productSchema.index({ is_bestseller: 1, status: 1 });
productSchema.index({ is_popular: 1, status: 1 });
productSchema.index({ tags: 1 });
productSchema.index({ create_date: -1 });

// Full-text search index for keyword searching in titles, descriptions, and codes
productSchema.index({ product_title: "text", description: "text", product_code: "text" });

// Compound indexes for category/subcategory filtering combined with price & date sorting
productSchema.index({ category_id: 1, price: 1, status: 1 });
productSchema.index({ category_id: 1, create_date: -1, status: 1 });
productSchema.index({ product_category: 1, price: 1, status: 1 });
productSchema.index({ product_category: 1, create_date: -1, status: 1 });
productSchema.index({ price: 1, status: 1 });

const Product = mongoose.model("Product", productSchema);
module.exports = Product;
