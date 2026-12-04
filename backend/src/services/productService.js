const Product = require('../models/productModel');
const Category = require('../models/categoryModel');
const Coin = require('../models/coinModel');
const { formatCoinForCatalog, getLatestPricingRates } = require('./coinService');

const categoryMap = {
  '1': 'Rings',
  '2': 'Earrings',
  '3': 'Necklaces',
  '4': 'Bracelets',
  '5': 'Bangles',
  '6': 'Pendants',
  '7': 'Chains',
  '11': 'Jewellery Set'
};

const subcategoryMap = {
  '1': 'Engagement Rings',
  '2': 'Solitaire Rings',
  '3': 'Casual Rings',
  '4': 'Cocktail Rings',
  '5': 'Band Rings',
  '6': 'Stud Earrings',
  '7': 'Hoop Earrings',
  '8': 'Drop Earrings',
  '9': 'Diamond'
};

const genderMap = {
  '1': 'Male',
  '2': 'Female',
  '3': 'Unisex',
  '4': 'Kids'
};

const metalMap = {
  '1': 'White Gold',
  '2': 'Yellow Gold',
  '3': 'Rose Gold',
  '4': 'Platinum',
  '5': 'Silver'
};

async function getCategoryName(categoryId) {
  if (!categoryId) return null;
  
  if (categoryMap[categoryId]) {
    return categoryMap[categoryId];
  }
  
  try {
    let category = null;
    if (categoryId.match(/^[0-9a-fA-F]{24}$/)) {
      category = await Category.findById(categoryId).lean();
    }
    if (!category) {
      category = await Category.findOne({ slug: categoryId }).lean();
    }
    if (category) {
      return category.name;
    }
  } catch (err) {
    console.error("Error looking up category name:", err);
  }
  
  return categoryId;
}

function getSubcategoryName(subcategoryId) {
  if (!subcategoryId) return null;
  return subcategoryMap[subcategoryId] || subcategoryId;
}

function getGenderName(genderId) {
  if (!genderId) return null;
  return genderMap[genderId] || genderId;
}

function getMetalTypeName(metalType) {
  if (!metalType) return null;
  return metalType
    .split(',')
    .map(id => id.trim())
    .map(id => metalMap[id] || id)
    .join(', ');
}

function sanitizeSlug(raw, fallbackTitle = '') {
  const source = (raw && String(raw).trim()) ? String(raw) : String(fallbackTitle || '');
  return source
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

class ProductService {
  async getAllProducts({ page, limit, category, subcategory, sort = -1, select } = {}) {
    let query = {};
    if (category) query.product_category = category;
    if (subcategory) query.product_subcategory = subcategory;

    let queryBuilder = Product.find(query).sort({ create_date: sort }).lean();

    if (select) {
      queryBuilder = queryBuilder.select(select);
    }

    if (page && limit) {
      const pageNum = Math.max(1, Number(page));
      const limitNum = Math.max(1, Number(limit));
      const skip = (pageNum - 1) * limitNum;

      const [products, total] = await Promise.all([
        queryBuilder.skip(skip).limit(limitNum),
        Product.countDocuments(query)
      ]);

      return {
        products,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum)
        }
      };
    }

    const products = await queryBuilder;

    // If query is for all products or specifically for coins category, include active coins
    const isCoinsCategory = category && String(category).toLowerCase().includes('coin');
    const isAllProducts = !category && !subcategory && !page && !limit;

    if (isAllProducts || isCoinsCategory) {
      try {
        const coinFilter = {
          $or: [
            { status: '1' },
            { status: 1 },
            { status: { $exists: false } }
          ]
        };
        if (isCoinsCategory) {
          const catLower = String(category).toLowerCase();
          if (catLower.includes('silver')) {
            coinFilter.coin_type = { $regex: /silver/i };
          } else if (catLower.includes('gold')) {
            coinFilter.coin_type = { $regex: /gold/i };
          }
        }
        const [activeCoins, liveRates] = await Promise.all([
          Coin.find(coinFilter).sort({ weight_grams: 1, createdAt: -1 }).lean(),
          getLatestPricingRates()
        ]);
        const formattedCoins = activeCoins.map(coin => formatCoinForCatalog(coin, liveRates));
        return [...products, ...formattedCoins];
      } catch (coinErr) {
        console.error('Error fetching coins in getAllProducts:', coinErr);
      }
    }

    return products;
  }

  async getProductById(id) {
    if (!id || typeof id !== 'string') {
      return null;
    }

    let cleanId = id.trim();
    try {
      cleanId = decodeURIComponent(cleanId).trim();
    } catch (_) {}
    const normalizedSlug = sanitizeSlug(cleanId);
    let product = null;

    if (cleanId.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(cleanId).lean();
    }
    if (!product) {
      const orClauses = [
        { product_id: cleanId },
        { product_slug: cleanId },
        { slug: cleanId },
        { product_slug: cleanId.toLowerCase() },
        { slug: cleanId.toLowerCase() }
      ];
      if (normalizedSlug) {
        orClauses.push({ product_slug: normalizedSlug }, { slug: normalizedSlug });
      }
      product = await Product.findOne({ $or: orClauses }).lean();
    }
    if (!product) {
      try {
        let coin = null;
        if (cleanId.match(/^[0-9a-fA-F]{24}$/)) {
          coin = await Coin.findById(cleanId).lean();
        }
        if (!coin) {
          coin = await Coin.findOne({
            $or: [
              { sku: cleanId },
              { slug: cleanId },
              { coin_slug: cleanId },
              { sku: cleanId.toLowerCase() },
              { slug: cleanId.toLowerCase() }
            ]
          }).lean();
        }
        if (coin) {
          const liveRates = await getLatestPricingRates();
          return formatCoinForCatalog(coin, liveRates);
        }
      } catch (coinErr) {
        console.error('Error fetching coin in getProductById:', coinErr);
      }
    }
    return product;
  }

  async createProduct(productData) {
    if (!productData.product_id) {
      throw new Error('Product ID is required.');
    }

    const existing = await Product.findOne({ product_id: productData.product_id });
    if (existing) {
      throw new Error('Product ID is already in use.');
    }

    if (productData.product_title) {
      productData.name = productData.product_title;
    }

    const cleanProductSlug = sanitizeSlug(productData.product_slug || productData.slug, productData.product_title || productData.product_id);
    if (cleanProductSlug) {
      productData.product_slug = cleanProductSlug;
      productData.slug = cleanProductSlug;
    }

    if (productData.category_id) {
      productData.product_category = await getCategoryName(productData.category_id);
      productData.category = productData.product_category || productData.category_id;
    }

    if (productData.subcategory_id) {
      productData.product_subcategory = getSubcategoryName(productData.subcategory_id);
    }

    if (productData.gender) {
      productData.gender = getGenderName(productData.gender);
    }

    if (productData.metal_type) {
      productData.metal_type = getMetalTypeName(productData.metal_type);
    }

    if (productData.solitaire_weight !== undefined || productData.solitaires_weight !== undefined) {
      const weight = Number(productData.solitaire_weight || productData.solitaires_weight || 0);
      productData.solitaire_weight = weight;
      productData.solitaires_weight = weight;
    }

    const isSetCategory = String(productData.product_category || '').toLowerCase().includes('set') ||
      String(productData.category_id || '').toLowerCase().includes('set') ||
      productData.category_id === '11' ||
      productData.is_set === true ||
      (Array.isArray(productData.set_items) && productData.set_items.length > 0);

    if (isSetCategory) {
      productData.is_set = true;
      if (!Array.isArray(productData.set_items)) {
        productData.set_items = [];
      }
    }

    if (!productData.create_date || !(productData.create_date instanceof Date) || isNaN(productData.create_date.getTime())) {
      if (typeof productData.create_date === 'string' && !isNaN(new Date(productData.create_date).getTime())) {
        productData.create_date = new Date(productData.create_date);
      } else {
        productData.create_date = new Date();
      }
    }
    productData.modify_date = new Date();

    const product = new Product(productData);
    if (productData.gallery !== undefined) {
      product.markModified('gallery');
    }
    if (productData.custom_diamond_rates !== undefined) {
      product.markModified('custom_diamond_rates');
    }
    if (productData.custom_solitaire_prices !== undefined) {
      product.markModified('custom_solitaire_prices');
    }
    return await product.save();
  }

  async updateProduct(id, updateData) {
    if (!id || typeof id !== 'string') {
      throw new Error('Valid Product ID must be provided.');
    }

    let product = null;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(id);
    }
    if (!product) {
      product = await Product.findOne({ product_id: id });
    }
    if (!product) {
      throw new Error('Product not found in database.');
    }

    // Check unique constraints for product_id if it's being updated
    if (updateData.product_id && updateData.product_id !== product.product_id) {
      const existing = await Product.findOne({ product_id: updateData.product_id });
      if (existing) {
        throw new Error('Target Product ID is already allocated to another item.');
      }
    }

    if (updateData.product_title) {
      updateData.name = updateData.product_title;
    }

    if (updateData.product_slug || updateData.slug) {
      const cleanProductSlug = sanitizeSlug(updateData.product_slug || updateData.slug, updateData.product_title || product.product_title);
      if (cleanProductSlug) {
        updateData.product_slug = cleanProductSlug;
        updateData.slug = cleanProductSlug;
      }
    }

    if (updateData.category_id) {
      updateData.product_category = await getCategoryName(updateData.category_id);
      updateData.category = updateData.product_category || updateData.category_id;
    }

    if (updateData.subcategory_id) {
      updateData.product_subcategory = getSubcategoryName(updateData.subcategory_id);
    }

    if (updateData.gender) {
      updateData.gender = getGenderName(updateData.gender);
    }

    if (updateData.metal_type) {
      updateData.metal_type = getMetalTypeName(updateData.metal_type);
    }

    if (updateData.solitaire_weight !== undefined || updateData.solitaires_weight !== undefined) {
      const weight = Number(updateData.solitaire_weight ?? updateData.solitaires_weight ?? 0);
      updateData.solitaire_weight = weight;
      updateData.solitaires_weight = weight;
    }

    const isSetCategory = String(updateData.product_category || '').toLowerCase().includes('set') ||
      String(updateData.category_id || '').toLowerCase().includes('set') ||
      updateData.category_id === '11' ||
      updateData.is_set === true ||
      product.is_set === true ||
      (Array.isArray(updateData.set_items) && updateData.set_items.length > 0);

    if (isSetCategory) {
      updateData.is_set = true;
      product.is_set = true;
    }

    if (updateData.set_items !== undefined) {
      product.set_items = updateData.set_items;
      product.markModified('set_items');
    }

    // Do not allow client payload to corrupt or change create_date on existing items
    if ('create_date' in updateData) {
      delete updateData.create_date;
    }

    // Ensure existing product has a valid create_date
    if (!product.create_date || !(product.create_date instanceof Date) || isNaN(product.create_date.getTime())) {
      product.create_date = (product._id && typeof product._id.getTimestamp === 'function')
        ? product._id.getTimestamp()
        : new Date();
    }

    // Always refresh modify_date to current timestamp
    product.modify_date = new Date();
    delete updateData.modify_date;

    // Explicitly handle and mark Mongoose Mixed schema fields as modified to ensure persistence
    if (updateData.gallery !== undefined) {
      product.gallery = updateData.gallery;
      product.markModified('gallery');
    }

    if (updateData.custom_diamond_rates !== undefined) {
      product.custom_diamond_rates = updateData.custom_diamond_rates;
      product.markModified('custom_diamond_rates');
    }

    if (updateData.custom_solitaire_prices !== undefined) {
      product.custom_solitaire_prices = updateData.custom_solitaire_prices;
      product.markModified('custom_solitaire_prices');
    }

    // Assign fields dynamically
    Object.keys(updateData).forEach(key => {
      // Exclude _id, __v, and timestamps
      if (key !== '_id' && key !== '__v' && key !== 'createdAt' && key !== 'updatedAt') {
        const val = updateData[key];
        // Defensive check: do not assign empty plain objects to fields that expect primitive or date types
        if (val && typeof val === 'object' && !Array.isArray(val) && !(val instanceof Date) && Object.keys(val).length === 0) {
          if (!['custom_diamond_rates', 'custom_solitaire_prices', 'gallery'].includes(key)) {
            return;
          }
        }
        product[key] = val;
      }
    });

    return await product.save();
  }

  async deleteProduct(id) {
    if (!id || typeof id !== 'string') {
      throw new Error('Valid Product ID must be provided.');
    }
    let product = null;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findByIdAndDelete(id);
    }
    if (!product) {
      product = await Product.findOneAndDelete({ product_id: id });
    }
    if (!product) {
      throw new Error('Product not found in database.');
    }
    return product;
  }

  async deleteMultipleProducts(ids) {
    if (!Array.isArray(ids) || ids.length === 0) {
      throw new Error('An array of product IDs must be provided.');
    }

    const objectIds = ids.filter(id => typeof id === 'string' && id.match(/^[0-9a-fA-F]{24}$/));
    
    const result = await Product.deleteMany({
      $or: [
        { _id: { $in: objectIds } },
        { product_id: { $in: ids } }
      ]
    });

    return result;
  }
}

module.exports = new ProductService();
