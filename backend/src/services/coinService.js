const Coin = require('../models/coinModel');
const JewelleryPricing = require('../models/jewelleryPricingModel');

/**
 * Calculates silver coin base price from the 10g daily rate:
 * 1 gm price = silverRate10g / 10
 * base price = 1 gm price * weightGrams
 */
function calculateSilverCoinPrice({ silverRate10g = 0, weightGrams = 10 }) {
  const rate10g = Math.max(0, Number(silverRate10g) || 0);
  const weight = Math.max(0, Number(weightGrams) || 0);
  const perGramRate = Math.round((rate10g / 10) * 100) / 100;
  const basePrice = Math.round(perGramRate * weight);

  return {
    rate_10g: rate10g,
    per_gram_rate: perGramRate,
    weight_grams: weight,
    base_price: basePrice
  };
}

async function getLatestPricingRates() {
  try {
    return await JewelleryPricing.findOne().sort({ updatedAt: -1 }).lean();
  } catch (_) {
    return null;
  }
}

async function resolveCoinBasePrice({ coinType, weightGrams, fallbackPrice = 0, rates = null }) {
  const numericPrice = Number(fallbackPrice) || 0;
  const weight = Number(weightGrams) || 10;
  const typeLower = String(coinType || 'gold').toLowerCase();

  const liveRates = rates || await getLatestPricingRates();
  if (liveRates) {
    if (typeLower === 'silver' && Number(liveRates.silver_coin_rate_10g) > 0) {
      return calculateSilverCoinPrice({
        silverRate10g: liveRates.silver_coin_rate_10g,
        weightGrams: weight
      }).base_price;
    }
    if (typeLower === 'gold' && Number(liveRates.gold_rate_24k) > 0) {
      return Math.round(Number(liveRates.gold_rate_24k) * weight);
    }
  }

  return numericPrice;
}

/**
 * Calculates coin price according to standard jewellery formula:
 * (price + makking + gst) - discount
 *
 * When silver_coin_rate_10g (or gold_rate_24k) and weight_grams are supplied,
 * dynamically derives 1 gm price and multiplies by weight_grams for base metal price.
 *
 * @param {Object} params
 * @param {number} params.price Base metal price (fallback when live daily rate is unavailable)
 * @param {number} params.making_charges Making charges (makking)
 * @param {number} params.gst_percent GST percentage (default 3%)
 * @param {number} params.discount_percent Discount percentage
 * @returns {Object} Full breakdown of calculations
 */
function calculateCoinPricing({
  price = 0,
  making_charges = 0,
  gst_percent = 3,
  discount_percent = 0,
  coin_type,
  weight_grams,
  silver_coin_rate_10g,
  gold_rate_24k
}) {
  const typeLower = String(coin_type || '').toLowerCase();
  const weight = Math.max(0, Number(weight_grams) || 0);
  let basePrice = Math.max(0, Number(price) || 0);
  let perGramRate = weight > 0 ? Math.round((basePrice / weight) * 100) / 100 : 0;

  if (typeLower === 'silver' && Number(silver_coin_rate_10g) > 0 && weight > 0) {
    const silverCalc = calculateSilverCoinPrice({
      silverRate10g: silver_coin_rate_10g,
      weightGrams: weight
    });
    perGramRate = silverCalc.per_gram_rate;
    basePrice = silverCalc.base_price;
  } else if (typeLower === 'gold' && Number(gold_rate_24k) > 0 && weight > 0) {
    perGramRate = Math.round(Number(gold_rate_24k) * 100) / 100;
    basePrice = Math.round(perGramRate * weight);
  }

  const makingCharges = Math.max(0, Number(making_charges) || 0);
  const rawGst = (gst_percent === undefined || gst_percent === null || gst_percent === '') ? 3 : Number(gst_percent);
  const gstPct = Math.max(0, Number.isFinite(rawGst) ? rawGst : 3);
  const discountPct = Math.max(0, Math.min(100, Number(discount_percent) || 0));

  // Subtotal before tax = base price + making charges
  const subtotal = basePrice + makingCharges;

  // GST on (price + makking)
  const gstAmount = Math.round((subtotal * (gstPct / 100)) * 100) / 100;

  // Gross total / MRP before discount = price + makking + gst
  const grossTotal = Math.round((subtotal + gstAmount) * 100) / 100;

  // Discount amount in INR = grossTotal * (discount% / 100)
  const discountAmount = Math.round((grossTotal * (discountPct / 100)) * 100) / 100;

  // Final selling price = (price + gst + makking) - discount
  const finalPrice = Math.max(0, Math.round(grossTotal - discountAmount));

  return {
    per_gram_rate: perGramRate,
    base_price: basePrice,
    making_charges: makingCharges,
    subtotal: Math.round(subtotal),
    gst_percent: gstPct,
    gst_amount: gstAmount,
    gross_total: Math.round(grossTotal), // (price + gst + makking)
    discount_percent: discountPct,
    discount_amount: discountAmount,
    final_price: finalPrice, // (price + gst + makking) - discount
    savings: discountAmount
  };
}

/**
 * Format coin document for public product catalog & category pages
 */
function formatCoinForCatalog(coin, rates = null) {
  const pricing = calculateCoinPricing({
    price: coin.price,
    making_charges: coin.making_charges,
    gst_percent: coin.gst_percent,
    discount_percent: coin.discount_percent,
    coin_type: coin.coin_type,
    weight_grams: coin.weight_grams,
    silver_coin_rate_10g: rates?.silver_coin_rate_10g,
    gold_rate_24k: rates?.gold_rate_24k
  });

  const primaryImage = coin.image || (Array.isArray(coin.images) && coin.images[0]) || '';
  const images = Array.isArray(coin.images) && coin.images.length > 0 
    ? coin.images 
    : (primaryImage ? [primaryImage] : []);

  const rawType = String(coin.coin_type || '').toLowerCase();
  const rawTitle = String(coin.title || '').toLowerCase();
  const isSilver = rawType === 'silver' || rawTitle.includes('silver');
  const isPlatinum = rawType === 'platinum' || rawTitle.includes('platinum');

  const coinTypeLabel = isSilver ? 'Silver' : (isPlatinum ? 'Platinum' : (coin.coin_type ? coin.coin_type.charAt(0).toUpperCase() + coin.coin_type.slice(1) : 'Gold'));
  const categoryName = isSilver ? 'Silver Coin' : (isPlatinum ? 'Platinum Coin' : 'Gold Coins');
  const defaultPurity = isSilver ? '999 Fine Silver' : (isPlatinum ? '950 Platinum' : '24K (999)');
  const coinPurity = coin.purity && String(coin.purity).trim() ? String(coin.purity).trim() : defaultPurity;

  return {
    _id: coin._id,
    id: coin._id.toString(),
    product_id: coin._id.toString(),
    name: coin.title,
    product_title: coin.title,
    product_category: categoryName,
    category: categoryName,
    product_subcategory: `${coinTypeLabel} Coins`,
    subcategory: `${coinTypeLabel} Coins`,
    product_type: 'coin',
    coin_type: isSilver ? 'silver' : (isPlatinum ? 'platinum' : (coin.coin_type || 'gold')),
    metal_type: coinTypeLabel,
    defaultMetal: coinTypeLabel,
    material: `${coinPurity} Pure ${coinTypeLabel}`,
    tags: ['coin', 'coins', coinTypeLabel.toLowerCase(), `${coinTypeLabel.toLowerCase()} coin`, `${coinTypeLabel.toLowerCase()} coins`],
    weight: coin.weight_grams,
    product_weight: coin.weight_grams,
    gold_weight: (!isSilver && !isPlatinum) ? coin.weight_grams : 0,
    purity: coinPurity,
    price: pricing.final_price, // (price + gst + makking) - discount
    originalPrice: pricing.gross_total, // (price + gst + makking)
    basePrice: pricing.base_price,
    per_gram_rate: pricing.per_gram_rate,
    discount: pricing.discount_amount,
    discount_percent: pricing.discount_percent,
    making_charges: coin.making_charges,
    gst_percent: coin.gst_percent,
    gst_amount: pricing.gst_amount,
    pricing_breakdown: pricing,
    price_breakup: {
      base_price: pricing.base_price,
      making_charges: pricing.making_charges,
      gst: pricing.gst_amount,
      discount: pricing.discount_amount,
      calculated_total: pricing.final_price
    },
    image: primaryImage,
    images: images,
    gallery: images,
    stock: coin.stock !== undefined ? coin.stock : 10,
    description: coin.description,
    sku: coin.sku,
    status: coin.status || '1',
    is_coin: true,
    createdAt: coin.createdAt
  };
}

class CoinService {
  /**
   * Get all coins with optional filtering and pricing calculation
   */
  async getAllCoins(query = {}) {
    const filter = {};

    if (query.status !== undefined && query.status !== 'all') {
      filter.status = query.status;
    }

    if (query.coin_type && query.coin_type !== 'all') {
      filter.coin_type = query.coin_type.toLowerCase();
    }

    if (query.search) {
      filter.$or = [
        { title: { $regex: query.search, $options: 'i' } },
        { purity: { $regex: query.search, $options: 'i' } },
        { sku: { $regex: query.search, $options: 'i' } }
      ];
    }

    const [coins, rates] = await Promise.all([
      Coin.find(filter).sort({ createdAt: -1 }).lean(),
      getLatestPricingRates()
    ]);

    return coins.map(coin => ({
      ...coin,
      pricing: calculateCoinPricing({
        price: coin.price,
        making_charges: coin.making_charges,
        gst_percent: coin.gst_percent,
        discount_percent: coin.discount_percent,
        coin_type: coin.coin_type,
        weight_grams: coin.weight_grams,
        silver_coin_rate_10g: rates?.silver_coin_rate_10g,
        gold_rate_24k: rates?.gold_rate_24k
      })
    }));
  }

  /**
   * Get active coins formatted for consumer catalog
   */
  async getActiveCoinsCatalog(query = {}) {
    const filter = { status: '1' };
    if (query.coin_type && query.coin_type !== 'all') {
      filter.coin_type = query.coin_type.toLowerCase();
    }
    const [coins, rates] = await Promise.all([
      Coin.find(filter).sort({ weight_grams: 1, createdAt: -1 }).lean(),
      getLatestPricingRates()
    ]);
    return coins.map(coin => formatCoinForCatalog(coin, rates));
  }

  /**
   * Get single coin by ID
   */
  async getCoinById(id) {
    const [coin, rates] = await Promise.all([
      Coin.findById(id).lean(),
      getLatestPricingRates()
    ]);
    if (!coin) return null;
    return {
      ...coin,
      pricing: calculateCoinPricing({
        price: coin.price,
        making_charges: coin.making_charges,
        gst_percent: coin.gst_percent,
        discount_percent: coin.discount_percent,
        coin_type: coin.coin_type,
        weight_grams: coin.weight_grams,
        silver_coin_rate_10g: rates?.silver_coin_rate_10g,
        gold_rate_24k: rates?.gold_rate_24k
      })
    };
  }

  /**
   * Create coin
   */
  async createCoin(data) {
    const images = Array.isArray(data.images) ? data.images : (data.image ? [data.image] : []);
    const primaryImage = data.image || (images.length > 0 ? images[0] : '');
    const coinType = (data.coin_type || 'gold').toLowerCase();
    const weightGrams = Number(data.weight_grams) || 10;
    const rates = await getLatestPricingRates();
    const resolvedPrice = await resolveCoinBasePrice({
      coinType,
      weightGrams,
      fallbackPrice: data.price,
      rates
    });

    if (!resolvedPrice || resolvedPrice <= 0) {
      const err = new Error('Base price could not be resolved from daily rates; please set daily rates or provide a price.');
      err.statusCode = 400;
      throw err;
    }

    const defaultPurity = coinType === 'silver' ? '999 Fine Silver' : (coinType === 'platinum' ? '950 Platinum' : '24K (999)');

    const coin = new Coin({
      title: data.title,
      coin_type: coinType,
      weight_grams: weightGrams,
      purity: data.purity || defaultPurity,
      price: resolvedPrice,
      making_charges: Number(data.making_charges) || 0,
      gst_percent: data.gst_percent !== undefined ? Number(data.gst_percent) : 3,
      discount_percent: Number(data.discount_percent) || 0,
      image: primaryImage,
      images: images,
      stock: data.stock !== undefined ? Number(data.stock) : 10,
      sku: data.sku || `COIN-${(data.coin_type || 'AU').toUpperCase().slice(0, 2)}-${data.weight_grams || 10}G-${Date.now().toString().slice(-4)}`,
      description: data.description || '',
      status: data.status || '1'
    });

    await coin.save();

    return {
      ...coin.toObject(),
      pricing: calculateCoinPricing({
        price: coin.price,
        making_charges: coin.making_charges,
        gst_percent: coin.gst_percent,
        discount_percent: coin.discount_percent,
        coin_type: coin.coin_type,
        weight_grams: coin.weight_grams,
        silver_coin_rate_10g: rates?.silver_coin_rate_10g,
        gold_rate_24k: rates?.gold_rate_24k
      })
    };
  }

  /**
   * Update coin
   */
  async updateCoin(id, data) {
    const updateData = { ...data };

    if (updateData.images && Array.isArray(updateData.images)) {
      if (!updateData.image && updateData.images.length > 0) {
        updateData.image = updateData.images[0];
      }
    }

    if (updateData.coin_type) {
      updateData.coin_type = updateData.coin_type.toLowerCase();
    }
    if (updateData.weight_grams !== undefined) updateData.weight_grams = Number(updateData.weight_grams);
    if (updateData.price !== undefined) updateData.price = Number(updateData.price);
    const rates = await getLatestPricingRates();
    if (updateData.coin_type !== undefined || updateData.weight_grams !== undefined || updateData.price === undefined) {
      const existing = await Coin.findById(id).lean();
      if (existing) {
        const nextType = updateData.coin_type || existing.coin_type;
        const nextWeight = updateData.weight_grams !== undefined ? updateData.weight_grams : existing.weight_grams;
        const resolved = await resolveCoinBasePrice({
          coinType: nextType,
          weightGrams: nextWeight,
          fallbackPrice: updateData.price !== undefined ? updateData.price : existing.price,
          rates
        });
        if (resolved > 0 || updateData.price === undefined) {
          updateData.price = resolved;
        }
      }
    }
    if (updateData.making_charges !== undefined) updateData.making_charges = Number(updateData.making_charges);
    if (updateData.gst_percent !== undefined) updateData.gst_percent = Number(updateData.gst_percent);
    if (updateData.discount_percent !== undefined) updateData.discount_percent = Number(updateData.discount_percent);
    if (updateData.stock !== undefined) updateData.stock = Number(updateData.stock);

    const updated = await Coin.findByIdAndUpdate(id, updateData, { new: true }).lean();
    if (!updated) return null;

    return {
      ...updated,
      pricing: calculateCoinPricing({
        price: updated.price,
        making_charges: updated.making_charges,
        gst_percent: updated.gst_percent,
        discount_percent: updated.discount_percent,
        coin_type: updated.coin_type,
        weight_grams: updated.weight_grams,
        silver_coin_rate_10g: rates?.silver_coin_rate_10g,
        gold_rate_24k: rates?.gold_rate_24k
      })
    };
  }

  /**
   * Delete coin
   */
  async deleteCoin(id) {
    return await Coin.findByIdAndDelete(id);
  }

  /**
   * Standalone price calculation helper (supports live silver 10g rate -> 1g rate * weight)
   */
  async calculatePrice(params) {
    const coinType = (params.coin_type || '').toLowerCase();
    const needsRates = (coinType === 'silver' && params.silver_coin_rate_10g === undefined)
      || (coinType === 'gold' && params.gold_rate_24k === undefined);
    const rates = needsRates ? await getLatestPricingRates() : null;

    return calculateCoinPricing({
      ...params,
      silver_coin_rate_10g: params.silver_coin_rate_10g ?? rates?.silver_coin_rate_10g,
      gold_rate_24k: params.gold_rate_24k ?? rates?.gold_rate_24k
    });
  }
}

module.exports = new CoinService();
module.exports.calculateSilverCoinPrice = calculateSilverCoinPrice;
module.exports.calculateCoinPricing = calculateCoinPricing;
module.exports.formatCoinForCatalog = formatCoinForCatalog;
module.exports.getLatestPricingRates = getLatestPricingRates;

