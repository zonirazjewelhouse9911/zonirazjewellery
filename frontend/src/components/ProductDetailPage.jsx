import React, { useState, useEffect, useRef, useContext, useMemo } from 'react';
import { API_BASE_URL } from '../config';
import { cachedFetch } from '../utils/apiCache';
import { products } from '../data/products';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import {
  Star,
  Sparkles,
  Heart,
  Share2,
  MapPin,
  Calendar,
  ShieldCheck,
  RotateCcw,
  Repeat,
  Shield,
  Coins,
  Gem,
  Ruler,
  Info,
  Award,
  Maximize2,
  X,
  Mic,
  PhoneOff,
  ChevronRight
} from 'lucide-react';
const ringVideo = "https://media.zoniraz.com/uploads/zoniraz_frontend/videos/zoniraz_ring_.mp4";
const banglesVideo = "https://media.zoniraz.com/uploads/zoniraz_frontend/videos/Bangles.mp4";

// Lifestyle / model images from Unsplash (free to use)
const lifestyleImages = [
  'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573408301185-9519f94815b3?w=600&auto=format&fit=crop&q=80',
];

const sizeOptions = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
const colorOptions = [
  { id: 'Yellow', name: 'Yellow Gold', colorCode: '#E5C158' },
  { id: 'Rose', name: 'Rose Gold', colorCode: '#E09B8D' },
  { id: 'White', name: 'White Gold', colorCode: '#D5D9E0' }
];

export default function ProductDetailPage({ product, products: propProducts = [], isLoading = false, wishlist = {}, setWishlist, cart = {}, setCart, onBack }) {
  const { formatPrice } = useCurrency();
  const catStr = (product?.product_category || product?.category || product?.category_id || '').toLowerCase();
  const nameStr = (product?.product_name || product?.name || '').toLowerCase();
  
  const isEarring = 
    catStr.includes('earring') || nameStr.includes('earring') ||
    catStr.includes('tops') || nameStr.includes('tops') ||
    catStr.includes('stud') || nameStr.includes('stud') ||
    catStr.includes('jhumk') || nameStr.includes('jhumk') ||
    catStr.includes('bali') || nameStr.includes('bali') ||
    catStr.includes('drop') || nameStr.includes('drop') ||
    catStr.includes('hoop') || nameStr.includes('hoop') ||
    catStr.includes('sui dhaga') || nameStr.includes('sui dhaga') ||
    product?.category_id === '6';

  const isPendant = 
    catStr.includes('pendant') ||
    product?.category_id === '2' ||
    String(product?.category_id || '').toLowerCase() === 'pendant' ||
    String(product?.category_id || '').toLowerCase() === 'pendants' ||
    (!catStr.includes('necklace') && !catStr.includes('neckless') && nameStr.includes('pendant'));

  const isNosePin = 
    catStr.includes('nose') || nameStr.includes('nose') ||
    catStr.includes('nath') || nameStr.includes('nath') ||
    product?.category_id === '3';

  const isNecklace = 
    !isPendant &&
    (catStr.includes('necklace') || catStr.includes('neckless') || nameStr.includes('necklace') || nameStr.includes('neckless') || product?.category_id === '10' || String(product?.category_id || '').toLowerCase() === 'necklace' || String(product?.category_id || '').toLowerCase() === 'necklaces') &&
    !catStr.includes('chain') && !nameStr.includes('chain');

  const isSet = Boolean(
    product?.is_set ||
    (Array.isArray(product?.set_items) && product.set_items.length > 0) ||
    catStr.includes('set') ||
    nameStr.includes('set') ||
    product?.category_id === '11'
  );

  const isCoinProduct = useMemo(() => {
    return Boolean(
      product?.is_coin ||
      String(product?.product_type || '').toLowerCase() === 'coin' ||
      catStr.includes('coin') ||
      nameStr.includes('coin') ||
      String(product?.subcategory || product?.product_subcategory || '').toLowerCase().includes('coin') ||
      (Array.isArray(product?.tags) && product.tags.some(t => String(t).toLowerCase().includes('coin')))
    );
  }, [product, catStr, nameStr]);

  const isRing = !isEarring && !isPendant && !isNosePin && !isNecklace && !isCoinProduct && !isSet &&
    (catStr === 'rings' || catStr === 'ring' || catStr.includes('rings') ||
     (catStr.includes('ring') && !catStr.includes('earring')) ||
     nameStr.includes('ring') || product?.category_id === '1');

  const isBangle = !isEarring && !isRing && !isSet && !isCoinProduct &&
    (catStr.includes('bangle') || nameStr.includes('bangle') || product?.category_id === '4' || product?.category_id === '5');

  const isChain = !isEarring && !isRing && !isSet && !isCoinProduct &&
    (catStr === 'chains' || catStr === 'chain' || nameStr.includes('chain') || (catStr.includes('chain') && !catStr.includes('pendant')));

  const isMangalsutra = !isEarring && !isRing && !isSet && !isCoinProduct &&
    (catStr.includes('mangalsutra') || nameStr.includes('mangalsutra') || product?.category_id === '7');

  const isTennisBracelet = !isEarring && !isRing && !isBangle && !isSet && !isCoinProduct &&
    (catStr.includes('bracelet') || nameStr.includes('bracelet') || product?.category_id === '8' || product?.category_id === '9');

  const isAanaSizeProduct = !isCoinProduct && (isChain || isMangalsutra || isTennisBracelet);
  const showSizing = !isCoinProduct && (isRing || isBangle || isAanaSizeProduct || Boolean(product?.size_id && String(product?.size_id).trim() && product?.size_id !== '0'));

  const coinMetal = useMemo(() => {
    if (!isCoinProduct) return 'Gold';
    const rawCoinType = String(product?.coin_type || '').toLowerCase();
    const rawMetalType = String(product?.metal_type || '').toLowerCase();
    const rawDefaultMetal = String(product?.defaultMetal || '').toLowerCase();

    if (rawCoinType === 'silver' || rawMetalType.includes('silver') || rawDefaultMetal.includes('silver') || nameStr.includes('silver') || catStr.includes('silver')) {
      return 'Silver';
    }
    if (rawCoinType === 'platinum' || rawMetalType.includes('platinum') || rawDefaultMetal.includes('platinum') || nameStr.includes('platinum')) {
      return 'Platinum';
    }
    if (rawCoinType === 'gold' || rawMetalType.includes('gold') || rawDefaultMetal.includes('gold') || nameStr.includes('gold') || catStr.includes('gold')) {
      return 'Gold';
    }
    return product?.metal_type || (product?.coin_type ? (product.coin_type.charAt(0).toUpperCase() + product.coin_type.slice(1)) : 'Gold');
  }, [isCoinProduct, product, nameStr, catStr]);

  const isSilverCoin = isCoinProduct && coinMetal === 'Silver';

  const coinPurity = useMemo(() => {
    if (!isCoinProduct) return '';
    if (product?.purity && String(product.purity).trim()) {
      const p = String(product.purity).trim();
      if (coinMetal === 'Silver' && (p.includes('14') || p.includes('18') || p.includes('24'))) {
        return '999 Fine Silver';
      }
      return p;
    }
    if (coinMetal === 'Silver') return '999 Fine Silver';
    if (coinMetal === 'Platinum') return '950 Platinum';
    return '24K (999)';
  }, [isCoinProduct, product?.purity, coinMetal]);

  const coinWeight = useMemo(() => {
    if (!isCoinProduct) return 0;
    return Number(product?.weight_grams || product?.weight || product?.product_weight || product?.gold_weight || 10);
  }, [isCoinProduct, product]);

  const isPlainGold = useMemo(() => {
    if (isCoinProduct) return true;
    const pType = String(product?.product_type || '').toLowerCase().trim();
    const cType = String(product?.custom_type || '').toLowerCase().trim();
    return (
      pType === 'gold' ||
      pType === 'plain gold' ||
      pType === 'plain gold jewelry' ||
      pType === 'plain gold jewellery' ||
      pType === 'plan gold jewelry' ||
      pType === 'plan gold jewellery' ||
      pType === 'plain_gold' ||
      pType === 'plain-gold' ||
      pType.includes('plain gold') ||
      pType.includes('plan gold') ||
      cType === 'gold' ||
      cType.includes('plain gold') ||
      cType.includes('plan gold')
    );
  }, [isCoinProduct, product?.product_type, product?.custom_type]);

  const hasSolitaire = useMemo(() => {
    if (isCoinProduct) return false;
    return Boolean(
      Number(product?.solitaires_weight || product?.solitaire_weight || 0) > 0 ||
      Number(product?.solitaires_price || 0) > 0 ||
      Number(product?.solitaire_price_ij_si || 0) > 0 ||
      Number(product?.solitaire_price_gh_vs || 0) > 0 ||
      Number(product?.solitaire_price_ef_vvs || 0) > 0 ||
      Number(product?.solitaire_price_fg_si || 0) > 0 ||
      (product?.solitaires_quality && product?.solitaires_quality !== '0')
    );
  }, [isCoinProduct, product]);

  const solitaireOptions = useMemo(() => {
    if (!product?.solitaires_quality || product.solitaires_quality === '0') {
      return ['IJ-SI', 'GH-VS', 'EF-VVS', 'FG-SI'];
    }
    const rawList = String(product.solitaires_quality).split(',').map(s => s.trim());
    const mapped = rawList.map(item => {
      if (item === '0' || !item) return null;
      if (item === '1' || item.toUpperCase() === 'IJ-SI') return 'IJ-SI';
      if (item === '2' || item.toUpperCase() === 'GH-VS') return 'GH-VS';
      if (item === '3' || item.toUpperCase() === 'EF-VVS') return 'EF-VVS';
      if (item === '4' || item.toUpperCase() === 'FG-SI') return 'FG-SI';
      return item;
    }).filter(Boolean);

    if (product?.custom_solitaire_prices && typeof product.custom_solitaire_prices === 'object') {
      Object.keys(product.custom_solitaire_prices).forEach(k => {
        if (k && !mapped.includes(k)) {
          mapped.push(k);
        }
      });
    }

    return mapped.length > 0 ? mapped : ['IJ-SI', 'GH-VS', 'EF-VVS', 'FG-SI'];
  }, [product?.solitaires_quality, product?.custom_solitaire_prices]);

  const parseBangleAana = (sz) => {
    const parts = String(sz).split('.');
    const inch = parseInt(parts[0], 10) || 0;
    const aana = parseInt(parts[1], 10) || 0;
    return inch * 16 + aana;
  };

  const defaultRingSize = useMemo(() => {
    if (!product) return '12';
    if (product.ringsize_id && String(product.ringsize_id).trim() && String(product.ringsize_id).trim() !== '0') {
      return String(product.ringsize_id).trim();
    }
    if (product.size_id && String(product.size_id).trim() && String(product.size_id).trim() !== '0') {
      const raw = String(product.size_id).split(',').map(s => s.trim()).filter(Boolean);
      if (raw.length > 0) {
        return raw.includes('12') ? '12' : raw[0];
      }
    }
    return '12';
  }, [product]);

  const getProductSizes = () => {
    if (!product) return [];
    const sortRingSizes = (list) => [...list].sort((a, b) => {
      const na = Number(a);
      const nb = Number(b);
      return (!isNaN(na) && !isNaN(nb)) ? (na - nb) : a.localeCompare(b);
    });
    if (product.size_id) {
      const raw = product.size_id.split(',').map(s => s.trim()).filter(Boolean);
      if (isBangle) {
        return raw.sort((a, b) => parseBangleAana(a) - parseBangleAana(b));
      }
      if (isRing) {
        const list = [...raw];
        if (product.ringsize_id && String(product.ringsize_id).trim() && String(product.ringsize_id).trim() !== '0') {
          const defRing = String(product.ringsize_id).trim();
          if (!list.includes(defRing)) list.push(defRing);
        }
        return sortRingSizes(list);
      }
      return raw;
    }
    if (isRing) {
      const defaults = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map(String);
      if (product.ringsize_id && String(product.ringsize_id).trim() && String(product.ringsize_id).trim() !== '0') {
        const defRing = String(product.ringsize_id).trim();
        if (!defaults.includes(defRing)) defaults.push(defRing);
      }
      return sortRingSizes(defaults);
    }
    if (isBangle) {
      return ['2.2', '2.4', '2.6', '2.8', '2.10', '3.0'];
    }
    if (isChain) {
      // Chain sizes in Aana (1 Inch = 16 Aana / 0.0625") - Default 20" (320)
      return ['256', '288', '320', '352', '384', '416', '448'];
    }
    if (isMangalsutra) {
      // Mangalsutra sizes in Aana (1 Inch = 16 Aana / 0.0625") - Default 18" (288)
      return ['224', '256', '288', '320', '352', '384'];
    }
    if (isTennisBracelet) {
      // Tennis Bracelet sizes in Aana (1 Inch = 16 Aana / 0.0625") - Default 20" (320)
      return ['256', '288', '320', '352', '384'];
    }
    return [];
  };

  const activeSizes = getProductSizes();

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    isChain
      ? (product?.chainsize_id && product?.chainsize_id !== '0'
          ? String(product.chainsize_id).trim()
          : (activeSizes.includes('384') ? '384' : (activeSizes[0] || '384')))
      : isMangalsutra
        ? '288' // Default 18 Inches in Aana (288 * 0.0625 = 18)
        : isTennisBracelet
          ? '320' // 20 Inches in Aana
          : isBangle
            ? (product?.banglesize_id && product?.banglesize_id !== '0'
                ? product.banglesize_id
                : (activeSizes.includes('2.6') ? '2.6' : (activeSizes[0] || '2.6')))
            : isRing
              ? defaultRingSize
              : (product?.size_id && String(product.size_id).trim() && product.size_id !== '0'
                  ? String(product.size_id).split(',')[0].trim()
                  : 'Standard')
  );
  const [isCustomSizeSelected, setIsCustomSizeSelected] = useState(false);
  const [customSizeInput, setCustomSizeInput] = useState('');
  const getAvailableColors = () => {
    if (!product) return [];
    if (isCoinProduct) {
      if (coinMetal === 'Silver') {
        return [{ id: 'Silver', name: 'Fine Silver', colorCode: '#E0E0E0' }];
      }
      if (coinMetal === 'Platinum') {
        return [{ id: 'Platinum', name: 'Platinum', colorCode: '#E5E8EC' }];
      }
      return [{ id: 'Yellow', name: 'Pure Gold', colorCode: '#E5C158' }];
    }

    // 1. Check if Admin explicitly configured metal_type for this product
    // (1 = White Gold, 2 = Yellow Gold, 3 = Rose Gold)
    const rawMetal = product.metal_type;
    let configuredMetals = [];

    if (rawMetal !== undefined && rawMetal !== null && rawMetal !== '' && rawMetal !== '0') {
      if (Array.isArray(rawMetal)) {
        configuredMetals = rawMetal.map(m => String(m).trim().toLowerCase());
      } else {
        configuredMetals = String(rawMetal).split(',').map(m => m.trim().toLowerCase());
      }
    }

    if (configuredMetals.length > 0) {
      const allowed = colorOptions.filter(c => {
        const colorId = c.id.toLowerCase();
        return configuredMetals.some(m => {
          if (colorId === 'white') return m === '1' || m === 'white' || m.includes('white');
          if (colorId === 'yellow') return m === '2' || m === 'yellow' || m.includes('yellow');
          if (colorId === 'rose') return m === '3' || m === 'rose' || m.includes('rose');
          return false;
        });
      });

      if (allowed.length > 0) {
        return allowed;
      }
    }

    // 2. Fallback to gallery object keys or image filename analysis if metal_type is not configured
    let parsedGallery = {};
    if (product.gallery) {
      if (typeof product.gallery === 'string') {
        try {
          parsedGallery = JSON.parse(product.gallery);
        } catch (e) {
          console.error("Failed to parse product gallery string", e);
        }
      } else {
        parsedGallery = product.gallery;
      }
    }

    return colorOptions.filter(c => {
      const colorId = c.id.toLowerCase();
      if (product.gallery) {
        let list = [];
        if (colorId === 'white') list = parsedGallery['1'] || parsedGallery['white'] || [];
        else if (colorId === 'yellow') list = parsedGallery['2'] || parsedGallery['yellow'] || [];
        else if (colorId === 'rose') list = parsedGallery['3'] || parsedGallery['rose'] || [];
        if (Array.isArray(list) && list.length > 0) return true;
      }

      if (product.images && product.images.length > 0) {
        const match = product.images.some(imgUrl => {
          const urlLower = String(imgUrl).toLowerCase();
          if (colorId === 'rose') return urlLower.includes('rose') || urlLower.includes('pink');
          if (colorId === 'white') return urlLower.includes('white') || urlLower.includes('silver');
          if (colorId === 'yellow') return urlLower.includes('yellow') || urlLower.includes('gold');
          return false;
        });
        if (match) return true;
      }
      return colorId === 'yellow';
    });
  };

  const availableColors = getAvailableColors();

  const [selectedColor, setSelectedColor] = useState(() => {
    const active = getAvailableColors();
    return active[0]?.id || 'Yellow';
  });

  useEffect(() => {
    const active = getAvailableColors();
    setSelectedColor(active[0]?.id || 'Yellow');
  }, [product]);

  const diamondOptions = useMemo(() => {
    if (isPlainGold || isCoinProduct) return [];
    if (!product?.diamond_quality) {
      return ['IJ-SI', 'GH-VS', 'EF-VVS', 'FG-SI'];
    }
    const rawList = String(product.diamond_quality).split(',').map(s => s.trim());
    const mapped = rawList.map(item => {
      if (item === '0' || !item) return null;
      if (item === '1' || item.toUpperCase() === 'IJ-SI') return 'IJ-SI';
      if (item === '2' || item.toUpperCase() === 'GH-VS') return 'GH-VS';
      if (item === '3' || item.toUpperCase() === 'EF-VVS') return 'EF-VVS';
      if (item === '4' || item.toUpperCase() === 'FG-SI') return 'FG-SI';
      return item;
    }).filter(Boolean);

    if (product?.custom_diamond_rates && typeof product.custom_diamond_rates === 'object') {
      Object.keys(product.custom_diamond_rates).forEach(k => {
        if (k && !mapped.includes(k)) {
          mapped.push(k);
        }
      });
    }

    return mapped.length > 0 ? mapped : ['IJ-SI', 'GH-VS', 'EF-VVS', 'FG-SI'];
  }, [isPlainGold, isCoinProduct, product?.diamond_quality, product?.custom_diamond_rates]);

  const karatOptions = useMemo(() => {
    if (isCoinProduct) {
      return [coinPurity || '999'];
    }
    if (!product) return ['14 KT', '18 KT'];

    const rawKarat = product.karat_id ? String(product.karat_id) : '';
    const rawMetal = product.metal_type ? String(product.metal_type) : '';
    const productType = product.product_type ? String(product.product_type).toLowerCase() : '';

    let options = [];

    // Parse karat_id (1 = 18K, 2 = 22K, 3 = 14K, 4 = 9K)
    if (rawKarat) {
      const parts = rawKarat.split(',').map(s => s.trim());
      parts.forEach(p => {
        if (!p || p === '0') return;
        if (p === '1' || p.toLowerCase().includes('18')) {
          if (!options.includes('18 KT')) options.push('18 KT');
        } else if (p === '2' || p.toLowerCase().includes('22')) {
          if (!options.includes('22 KT')) options.push('22 KT');
        } else if (p === '3' || p.toLowerCase().includes('14')) {
          if (!options.includes('14 KT')) options.push('14 KT');
        } else if (p === '4' || p.toLowerCase().includes('9')) {
          if (!options.includes('9 KT')) options.push('9 KT');
        } else if (p.toLowerCase().includes('24')) {
          if (!options.includes('24 KT')) options.push('24 KT');
        }
      });
    }

    // Parse metal_type (4 = Platinum) or product_type for Platinum
    if (rawMetal) {
      const metalParts = rawMetal.split(',').map(s => s.trim());
      metalParts.forEach(m => {
        if (m === '4' || m.toLowerCase().includes('platinum')) {
          if (!options.includes('Platinum')) options.push('Platinum');
        }
      });
    }

    if (productType === 'platinum' && !options.includes('Platinum')) {
      options.push('Platinum');
    }

    if (options.length === 0) {
      options = isPlainGold ? ['22 KT', '18 KT', '14 KT'] : ['14 KT', '18 KT'];
    }

    const order = isPlainGold
      ? ['22 KT', '24 KT', '18 KT', '14 KT', '9 KT', 'Platinum']
      : ['14 KT', '18 KT', '22 KT', '24 KT', '9 KT', 'Platinum'];
    options.sort((a, b) => order.indexOf(a) - order.indexOf(b));

    return options;
  }, [isCoinProduct, coinPurity, isPlainGold, product?.karat_id, product?.metal_type, product?.product_type]);

  const defaultKaratChoice = useMemo(() => {
    if (isCoinProduct) {
      return coinPurity || '999';
    }
    if (isPlainGold && karatOptions.includes('22 KT')) {
      return '22 KT';
    }
    return karatOptions[0] || (isPlainGold ? '22 KT' : '14 KT');
  }, [isCoinProduct, coinPurity, isPlainGold, karatOptions]);

  const [selectedKarat, setSelectedKarat] = useState(defaultKaratChoice);
  const selectedMetal = isCoinProduct
    ? `${coinPurity} ${coinMetal}`
    : (selectedKarat === 'Platinum' ? 'Platinum' : `${selectedKarat} ${selectedColor}`);

  useEffect(() => {
    if (karatOptions && karatOptions.length > 0) {
      if (!selectedKarat || !karatOptions.includes(selectedKarat)) {
        setSelectedKarat(defaultKaratChoice);
      }
    }
  }, [karatOptions, defaultKaratChoice]);
  const [selectedDiamond, setSelectedDiamond] = useState(isPlainGold ? '' : 'IJ-SI');
  const [selectedSolitaire, setSelectedSolitaire] = useState('IJ-SI');

  useEffect(() => {
    if (isPlainGold) {
      setSelectedDiamond('');
      return;
    }
    if (diamondOptions && diamondOptions.length > 0) {
      if (!selectedDiamond || !diamondOptions.includes(selectedDiamond)) {
        setSelectedDiamond(diamondOptions[0] || 'IJ-SI');
      }
    }
  }, [isPlainGold, diamondOptions]);

  useEffect(() => {
    if (solitaireOptions && solitaireOptions.length > 0) {
      if (!selectedSolitaire || selectedSolitaire === '0' || !solitaireOptions.includes(selectedSolitaire)) {
        setSelectedSolitaire(solitaireOptions[0] || 'IJ-SI');
      }
    }
  }, [solitaireOptions]);
  const [pincode, setPincode] = useState('');
  const [pincodeMsg, setPincodeMsg] = useState('');
  const [activeTab, setActiveTab] = useState('details'); // 'details' | 'price'
  const [stickyVisible, setStickyVisible] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const [isZoomed, setIsZoomed] = useState(false);
  const [sizingVideoOpen, setSizingVideoOpen] = useState(false);
  const { addToCart } = useContext(CartContext);
  const { requireAuth } = useContext(AuthContext);

  // Reset selected image when metal karat or color changes
  useEffect(() => {
    setSelectedImage(0);
  }, [selectedKarat, selectedColor]);

  // Ensure default size (2.6 for bangles, 384 for chains, defaultRingSize for rings) is selected when product loads
  useEffect(() => {
    setIsCustomSizeSelected(false);
    setCustomSizeInput('');
    if (isBangle) {
      const def = (product?.banglesize_id && product?.banglesize_id !== '0')
        ? product.banglesize_id
        : (activeSizes.includes('2.6') ? '2.6' : (activeSizes[0] || '2.6'));
      setSelectedSize(def);
    } else if (isChain) {
      const def = (product?.chainsize_id && product?.chainsize_id !== '0')
        ? String(product.chainsize_id).trim()
        : (activeSizes.includes('384') ? '384' : (activeSizes[0] || '384'));
      setSelectedSize(def);
    } else if (isRing) {
      setSelectedSize(defaultRingSize);
    }
  }, [product?.product_slug, product?.product_id, product?._id, isBangle, isChain, isRing, defaultRingSize]);

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPos({ x, y });
  };

  const initialSolitaireCost = useMemo(() => {
    if (!product) return 0;
    return (
      Number(product.solitaire_price_ij_si) ||
      Number(product.solitaire_price_gh_vs) ||
      Number(product.solitaire_price_ef_vvs) ||
      Number(product.solitaire_price_fg_si) ||
      Number(product.solitaires_price) ||
      0
    );
  }, [product]);

  const isSetProduct = Boolean(
    product?.is_set ||
    (Array.isArray(product?.set_items) && product.set_items.length > 0) ||
    String(product?.category_name || product?.category || product?.product_category || '').toLowerCase().includes('set')
  );

  const [pricingDetails, setPricingDetails] = useState({
    price: product?.price || 0,
    goldCost: isCoinProduct
      ? (product?.price_breakup?.base_price ?? product?.basePrice ?? product?.price ?? 0)
      : Math.round((product?.price || 0) * (isPlainGold ? 1.0 : 0.65)),
    diamondCost: (isPlainGold || isCoinProduct) ? 0 : Math.round((product?.price || 0) * 0.25),
    solitaireCost: isCoinProduct ? 0 : initialSolitaireCost,
    gemstoneCost: 0,
    colorStoneCost: 0,
    makingCharges: isCoinProduct ? (product?.price_breakup?.making_charges ?? product?.making_charges ?? 0) : 0,
    gst: isCoinProduct ? (product?.price_breakup?.gst ?? product?.gst_amount ?? 0) : 0,
    discount: isCoinProduct ? (product?.price_breakup?.discount ?? product?.discount ?? 0) : 0,
    subtotal: product?.price || 0,
    goldWeight: isCoinProduct ? (coinMetal === 'Silver' ? 0 : coinWeight) : (product?.gold_weight || 0),
    silverWeight: isCoinProduct && coinMetal === 'Silver' ? coinWeight : 0,
    grossWeight: isCoinProduct ? coinWeight : (product?.product_weight || product?.gross_weight || product?.weight || product?.gold_weight || 0),
    isSet: Boolean(product?.is_set || (Array.isArray(product?.set_items) && product.set_items.length > 0)),
    setItemsPricing: Array.isArray(product?.set_items) ? product.set_items : []
  });

  const setPieces = (Array.isArray(pricingDetails?.setItemsPricing) && pricingDetails.setItemsPricing.length > 0)
    ? pricingDetails.setItemsPricing
    : (Array.isArray(product?.set_items) ? product.set_items : []);

  useEffect(() => {
    if (initialSolitaireCost > 0 && (!pricingDetails.solitaireCost || pricingDetails.solitaireCost === 0)) {
      setPricingDetails(prev => ({
        ...prev,
        solitaireCost: initialSolitaireCost
      }));
    }
  }, [initialSolitaireCost]);

  useEffect(() => {
    let active = true;
    const fetchBasePricing = async () => {
      try {
        if (isCoinProduct) return;
        const prodId = product?._id || product?.product_id || product?.id;
        if (!prodId) return;

        const data = await cachedFetch(`${API_BASE_URL}/api/productBasePricing`);
        if (data.success && active && Array.isArray(data.data)) {
          const matched = data.data.find(item => String(item._id) === String(prodId) || String(item.product_id) === String(prodId));
          if (matched) {
            const goldCost = matched.gold_price !== undefined ? matched.gold_price : 0;
            const diamondCost = isPlainGold ? 0 : (matched.diamond_price !== undefined ? matched.diamond_price : 0);

            const solitaireCost = (matched.solitaire_price && matched.solitaire_price > 0) ? matched.solitaire_price : initialSolitaireCost;
            const gemstoneCost = (product.gemstone_weight || 0) * 1500;
            const makingCharges = matched.making_charges !== undefined ? matched.making_charges : (product.making_charges || 0);
            const subtotal = goldCost + diamondCost + solitaireCost + gemstoneCost + makingCharges;
            const gst = matched.gst_amount !== undefined ? matched.gst_amount : Math.round(subtotal * 0.03);
            const price = isPlainGold ? (subtotal + gst) : matched.base_price_withGST;

            setPricingDetails({
              price: price,
              goldCost: goldCost,
              diamondCost: diamondCost,
              solitaireCost: solitaireCost,
              gemstoneCost: gemstoneCost,
              makingCharges: makingCharges,
              gst: gst,
              subtotal: subtotal,
              goldWeight: matched.gold_weight !== undefined ? matched.gold_weight : (product?.gold_weight || 0),
              grossWeight: matched.gross_weight || matched.product_weight || product?.product_weight || product?.gross_weight || 0,
              isSet: matched.is_set ?? (product?.is_set || (Array.isArray(product?.set_items) && product.set_items.length > 0)),
              setItemsPricing: matched.set_items_pricing || (Array.isArray(product?.set_items) ? product.set_items : [])
            });
          }
        }
      } catch (err) {
        console.error('Failed to load base pricing:', err);
      }
    };
    if (product?._id || product?.id) {
      fetchBasePricing();
    }
    return () => {
      active = false;
    };
  }, [product?._id, product?.id]);

  useEffect(() => {
    if (isCoinProduct) return;
    let active = true;
    const defaultSize = !showSizing
      ? selectedSize
      : isChain
        ? (product?.chainsize_id && product?.chainsize_id !== '0'
            ? String(product.chainsize_id).trim()
            : (activeSizes.includes('384') ? '384' : (activeSizes[0] || '384')))
        : isTennisBracelet
          ? '320'
          : isMangalsutra
            ? '288'
            : isBangle
              ? (product?.banglesize_id && product?.banglesize_id !== '0'
                  ? product.banglesize_id
                  : (activeSizes.includes('2.6') ? '2.6' : (activeSizes[0] || '2.6')))
              : isRing
                ? defaultRingSize
                : 'Standard';
    const defaultKarat = defaultKaratChoice;
    const defaultColor = availableColors[0]?.id || 'Yellow';
    const defaultDiamond = diamondOptions[0] || (isPlainGold ? '' : 'IJ-SI');

    const isCustomized = String(selectedSize) !== String(defaultSize) ||
      selectedKarat !== defaultKarat ||
      selectedColor !== defaultColor ||
      (!isPlainGold && selectedDiamond !== defaultDiamond) ||
      (hasSolitaire && selectedSolitaire !== (solitaireOptions && solitaireOptions[0] ? solitaireOptions[0] : 'IJ-SI'));

    if (!isCustomized) {
      if (product?._id || product?.id) {
        const prodId = product?._id || product?.product_id || product?.id;
        cachedFetch(`${API_BASE_URL}/api/productBasePricing`)
          .then(data => {
            if (data.success && active && Array.isArray(data.data)) {
              const matched = data.data.find(item => String(item._id) === String(prodId) || String(item.product_id) === String(prodId));
              if (matched) {
                const goldCost = matched.gold_price !== undefined ? matched.gold_price : 0;
                const diamondCost = isPlainGold ? 0 : (matched.diamond_price !== undefined ? matched.diamond_price : 0);
                const solitaireCost = (matched.solitaire_price && matched.solitaire_price > 0) ? matched.solitaire_price : initialSolitaireCost;
                const gemstoneCost = (product.gemstone_weight || 0) * 1500;
                const makingCharges = matched.making_charges !== undefined ? matched.making_charges : (product.making_charges || 0);
                const subtotal = goldCost + diamondCost + solitaireCost + gemstoneCost + makingCharges;
                const gst = matched.gst_amount !== undefined ? matched.gst_amount : Math.round(subtotal * 0.03);
                const price = isPlainGold ? (subtotal + gst) : matched.base_price_withGST;

                setPricingDetails({
                  price: price,
                  goldCost: goldCost,
                  diamondCost: diamondCost,
                  solitaireCost: solitaireCost,
                  gemstoneCost: gemstoneCost,
                  makingCharges: makingCharges,
                  gst: gst,
                  subtotal: subtotal,
                  goldWeight: matched.gold_weight !== undefined ? matched.gold_weight : (product?.gold_weight || 0),
                  grossWeight: matched.gross_weight || matched.product_weight || product?.product_weight || product?.gross_weight || product?.weight || product?.gold_weight || 0,
                  isSet: matched.is_set ?? (product?.is_set || (Array.isArray(product?.set_items) && product.set_items.length > 0)),
                  setItemsPricing: matched.set_items_pricing || (Array.isArray(product?.set_items) ? product.set_items : [])
                });
              }
            }
          })
          .catch(err => console.error('Failed to restore base pricing:', err));
      }
      return;
    }

    const fetchCustomPricing = async () => {
      try {
        const prodId = product?._id || product?.product_id || product?.id;
        if (!prodId) return;

        let metalKey = isPlainGold ? "22k" : "14k";
        if (selectedMetal.includes("18")) metalKey = "18k";
        else if (selectedMetal.includes("9")) metalKey = "9k";
        else if (selectedMetal.includes("22")) metalKey = "22k";
        else if (selectedMetal.includes("24")) metalKey = "24k";
        else if (selectedMetal.includes("14")) metalKey = "14k";

        let diamondKey = isPlainGold ? '' : selectedDiamond;
        if (selectedDiamond === "EF-VS") diamondKey = "EF-VVS";

        const [priceRes, ratesRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/productPricing`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              product_id: prodId,
              size: selectedSize,
              metal: metalKey,
              diamond: diamondKey,
              solitaire: selectedSolitaire
            })
          }),
          fetch(`${API_BASE_URL}/api/jewellery-pricing`).catch(() => null)
        ]);

        const data = await priceRes.json();
        const ratesData = ratesRes ? await ratesRes.json().catch(() => null) : null;

        if (data.success && active) {
          const rates = (ratesData && ratesData.success) ? ratesData.data : { gold_rate_24k: 5200, gst_percent: 3 };

          // Compute gold rate based on karat
          let goldRate = isPlainGold ? Math.floor(rates.gold_rate_24k * 0.916) : (rates.gold_rate_14k || 3033);
          if (metalKey === "18k") goldRate = rates.gold_rate_24k * 18 / 24;
          else if (metalKey === "9k") goldRate = rates.gold_rate_24k * 9 / 24;
          else if (metalKey === "22k") goldRate = rates.gold_rate_24k * 0.916;
          else if (metalKey === "24k") goldRate = rates.gold_rate_24k;
          else if (metalKey === "14k") goldRate = rates.gold_rate_14k || Math.floor(rates.gold_rate_24k * 0.585);

          const goldCost = data.gold_price !== undefined ? data.gold_price : Math.round((data.gold_weight || product.gold_weight || 0) * goldRate);

          const customDiamondPrice = (product.custom_diamond_rates && product.custom_diamond_rates[selectedDiamond] !== undefined)
            ? Number(product.custom_diamond_rates[selectedDiamond])
            : 0;

          const fallbackDiamondRate = customDiamondPrice > 0 ? customDiamondPrice :
            selectedDiamond === "IJ-SI" ? (rates.diamond_rate_ij_si || rates.diamond_rate || product.diamond_rate_ij_si || 85000) :
              selectedDiamond === "GH-VS" ? (rates.diamond_rate_gh_vs || rates.diamond_rate || product.diamond_rate_gh_vs || 85000) :
                selectedDiamond === "EF-VVS" ? (rates.diamond_rate_ef_vvs || rates.diamond_rate || product.diamond_rate_ef_vvs || 85000) :
                  selectedDiamond === "FG-SI" ? (rates.diamond_rate_fg_si || rates.diamond_rate || product.diamond_rate_fg_si || 85000) :
                    (rates.diamond_rate || 85000);

          const diamondRateUsed = isPlainGold ? 0 : ((data.diamond_rate_used && data.diamond_rate_used > 0) ? data.diamond_rate_used : fallbackDiamondRate);
          const diamondCost = isPlainGold ? 0 : (data.diamond_price !== undefined ? data.diamond_price : Math.round((data.diamond_weight || product.diamond_weight || 0) * diamondRateUsed));
          const gemstoneCost = (product.gemstone_price && product.gemstone_price > 0)
            ? product.gemstone_price
            : (product.gemstone_weight || 0) * (rates.gemstone_rate || 1500);
          const colorStoneCost = product.color_stone_price || 0;
          const makingCharges = data.making_charges !== undefined ? data.making_charges : (product.making_charges || 0);
          const customSolPrice = (product.custom_solitaire_prices && product.custom_solitaire_prices[selectedSolitaire] !== undefined)
            ? Number(product.custom_solitaire_prices[selectedSolitaire])
            : 0;

          const fallbackSolitaireCost = customSolPrice > 0 ? customSolPrice :
            selectedSolitaire === "IJ-SI" ? (product.solitaire_price_ij_si || product.solitaire_price_gh_vs || product.solitaire_price_ef_vvs || product.solitaire_price_fg_si || product.solitaires_price || 0) :
              selectedSolitaire === "GH-VS" ? (product.solitaire_price_gh_vs || product.solitaire_price_ij_si || product.solitaire_price_ef_vvs || product.solitaire_price_fg_si || product.solitaires_price || 0) :
                selectedSolitaire === "EF-VVS" ? (product.solitaire_price_ef_vvs || product.solitaire_price_ij_si || product.solitaire_price_gh_vs || product.solitaire_price_fg_si || product.solitaires_price || 0) :
                  selectedSolitaire === "FG-SI" ? (product.solitaire_price_fg_si || product.solitaire_price_ij_si || product.solitaire_price_gh_vs || product.solitaire_price_ef_vvs || product.solitaires_price || 0) :
                    (product.solitaire_price_ij_si || product.solitaire_price_gh_vs || product.solitaires_price || 0);

          const solitaireCost = (data.solitaire_price && data.solitaire_price > 0)
            ? data.solitaire_price
            : fallbackSolitaireCost;

          const subtotal = goldCost + diamondCost + gemstoneCost + colorStoneCost + makingCharges + solitaireCost;
          const gst = data.gst_amount !== undefined ? data.gst_amount : Math.round(subtotal * 0.03);
          const price = data.price || (subtotal + gst);

          setPricingDetails({
            price: price,
            goldCost: goldCost,
            diamondCost: diamondCost,
            solitaireCost: solitaireCost,
            gemstoneCost: gemstoneCost,
            colorStoneCost: colorStoneCost,
            makingCharges: makingCharges,
            gst: gst,
            subtotal: subtotal,
            grossWeight: data.gross_weight || product?.product_weight || product?.gross_weight || product?.weight || data.gold_weight || product?.gold_weight || 0,
            goldWeight: data.gold_weight || data.net_gold_weight || product?.gold_weight || 0,
            isSet: data.is_set ?? (product?.is_set || (Array.isArray(product?.set_items) && product.set_items.length > 0)),
            setItemsPricing: data.set_items_pricing || (Array.isArray(product?.set_items) ? product.set_items : [])
          });
        }
      } catch (err) {
        console.error('Failed to load custom pricing:', err);
      }
    };

    fetchCustomPricing();

    return () => {
      active = false;
    };
  }, [selectedSize, selectedMetal, selectedDiamond, selectedSolitaire, product?._id, product?.id]);

  // Try at Home Modal
  const [tryHomeOpen, setTryHomeOpen] = useState(false);
  const [tryForm, setTryForm] = useState({ name: '', phone: '', date: '' });
  const [trySuccess, setTrySuccess] = useState(false);

  // Video Call Modal
  const [videoOpen, setVideoOpen] = useState(false);
  const [callConnected, setCallConnected] = useState(false);
  const [hoveredRelatedId, setHoveredRelatedId] = useState(null);
  const [relatedCardImageIndexes, setRelatedCardImageIndexes] = useState({});

  const nextRelatedCardImage = (e, productId, totalImages) => {
    e.stopPropagation();
    setRelatedCardImageIndexes(prev => {
      const current = prev[productId] || 0;
      return { ...prev, [productId]: (current + 1) % totalImages };
    });
  };

  const prevRelatedCardImage = (e, productId, totalImages) => {
    e.stopPropagation();
    setRelatedCardImageIndexes(prev => {
      const current = prev[productId] || 0;
      return { ...prev, [productId]: (current - 1 + totalImages) % totalImages };
    });
  };

  // Rating & Reviews Mock
  const rating = 4.9;
  const reviews = 2132;

  const topRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const handleScroll = () => {
      setStickyVisible(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (videoOpen) {
      setCallConnected(false);
      const t = setTimeout(() => setCallConnected(true), 2200);
      return () => clearTimeout(t);
    }
  }, [videoOpen]);

  if (!product) {
    if (isLoading || propProducts.length === 0) {
      return (
        <div style={{ minHeight: '65vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '100px 24px' }}>
          <div style={{
            width: '46px',
            height: '46px',
            border: '3px solid rgba(99, 77, 64, 0.15)',
            borderTop: '3px solid #634d40',
            borderRadius: '50%',
            animation: 'zonirazSpin 0.9s cubic-bezier(0.4, 0, 0.2, 1) infinite',
            marginBottom: '20px'
          }}></div>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.4rem', color: '#634d40', margin: '0 0 8px 0', letterSpacing: '0.5px' }}>
            Discovering Jewellery Details
          </h2>
          <p style={{ fontFamily: 'Inter, sans-serif', color: '#888', fontSize: '13px', margin: 0, letterSpacing: '0.3px' }}>
            Retrieving authentic craft details from the Zoniraz vault...
          </p>
          <style>{`
            @keyframes zonirazSpin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      );
    }

    return (
      <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '80px 24px' }}>
        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.2rem', color: '#634d40', marginBottom: '12px' }}>Product Not Found (404)</h1>
        <p style={{ fontFamily: 'Inter, sans-serif', color: '#666', maxWidth: '480px', margin: '0 auto 24px', lineHeight: '1.6' }}>
          The requested jewellery piece is unavailable, discontinued, or may have been renamed.
        </p>
        <button 
          onClick={onBack || (() => { window.history.pushState(null, '', '/'); window.dispatchEvent(new PopStateEvent('popstate')); })} 
          style={{ padding: '12px 32px', background: '#634d40', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px', letterSpacing: '1px', textTransform: 'uppercase' }}
        >
          Return to Showcase
        </button>
      </div>
    );
  }

  const isWishlisted = wishlist[product.id];
  const inCart = (cart[product.id] || 0) > 0;
  const currentPrice = pricingDetails.price;
  const discountPct = product.discount || 0;
  const originalPrice = discountPct > 0 ? Math.round(currentPrice / (1 - discountPct / 100)) : (product.originalPrice || currentPrice);
  const savings = originalPrice - currentPrice;
  const savingsPct = discountPct > 0 ? discountPct : (product.originalPrice > 0 ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0);
  const xPoints = Math.round(currentPrice * 0.03);
  const metalAccentMap = {
    '14 KT Yellow': '#d9a441',
    '14 KT Rose': '#bf7b6b',
    '18 KT Yellow': '#f0b84f',
    '18 KT White': '#d9e3e8',
    Platinum: '#8d97a2',
  };
  const currentMetalAccent = metalAccentMap[selectedMetal] || '#634d40';

  // Resolve gallery images dynamically based on selected metal color
  let colorGalleryImages = null;
  const metalLower = (selectedColor || 'yellow').toLowerCase();

  if (!isCoinProduct && product.gallery) {
    let galleryObj = {};
    if (typeof product.gallery === 'string') {
      try {
        galleryObj = JSON.parse(product.gallery);
      } catch (e) {
        console.error("Failed to parse product gallery string", e);
      }
    } else {
      galleryObj = product.gallery;
    }

    let rawList = [];
    if (metalLower.includes('white')) {
      rawList = galleryObj['1'] || galleryObj['white'] || [];
    } else if (metalLower.includes('yellow')) {
      rawList = galleryObj['2'] || galleryObj['yellow'] || [];
    } else if (metalLower.includes('rose')) {
      rawList = galleryObj['3'] || galleryObj['rose'] || [];
    }

    if (Array.isArray(rawList) && rawList.length > 0) {
      colorGalleryImages = rawList.map(path => {
        if (!path) return '';
        if (path.startsWith('http://') || path.startsWith('https://')) return path;
        return `${API_BASE_URL}${path}`;
      }).filter(Boolean);
    }
  }

  // Fallback color image filtering if product.images array is present
  if (!isCoinProduct && (!colorGalleryImages || colorGalleryImages.length === 0) && product.images && product.images.length > 0) {
    const matchedByUrl = product.images.filter(imgUrl => {
      const urlLower = String(imgUrl).toLowerCase();
      if (metalLower.includes('rose')) return urlLower.includes('rose') || urlLower.includes('pink');
      if (metalLower.includes('white')) return urlLower.includes('white') || urlLower.includes('silver');
      if (metalLower.includes('yellow')) return urlLower.includes('yellow') || urlLower.includes('gold');
      return false;
    });

    if (matchedByUrl.length > 0) {
      colorGalleryImages = matchedByUrl;
    } else if (product.images.length > 1) {
      if (selectedColor === 'Rose' && product.images[1]) {
        colorGalleryImages = [product.images[1]];
      } else if (selectedColor === 'White' && product.images[2]) {
        colorGalleryImages = [product.images[2]];
      } else if (selectedColor === 'Yellow' && product.images[0]) {
        colorGalleryImages = [product.images[0]];
      }
    }
  }

  const allImages = colorGalleryImages && colorGalleryImages.length > 0
    ? colorGalleryImages
    : (product.images && product.images.length > 0 ? product.images : [product.image]);

  const handleColorChange = (colorId) => {
    setSelectedColor(colorId);
    setSelectedImage(0);
  };

  const handleMobileScroll = (e) => {
    const scrollLeft = e.target.scrollLeft;
    const width = e.target.clientWidth;
    if (width > 0) {
      const newIndex = Math.round(scrollLeft / width);
      if (newIndex !== selectedImage && newIndex >= 0 && newIndex < allImages.length) {
        setSelectedImage(newIndex);
      }
    }
  };


  const handleAddToCart = () => {
    const finalMetal = isCoinProduct ? `${coinPurity} ${coinMetal}` : selectedMetal;
    const finalSize = isCoinProduct ? `${coinWeight}g` : (showSizing ? selectedSize : 'Standard');
    const productWithUpdatedPrice = {
      ...product,
      price: pricingDetails?.price || product.price
    };
    addToCart(productWithUpdatedPrice, 1, finalMetal, finalSize, (isPlainGold || isCoinProduct) ? null : selectedDiamond, {
      grossWeight: isCoinProduct ? coinWeight : (pricingDetails?.grossWeight || product?.gross_weight || product?.gold_weight || 0),
      goldWeight: isCoinProduct ? (coinMetal === 'Silver' ? 0 : coinWeight) : (pricingDetails?.goldWeight || product?.gold_weight || 0)
    });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2500);
  };

  const handleWishlist = () => {
    requireAuth(() => {
      setWishlist(prev => ({ ...prev, [product.id]: !prev[product.id] }));
    });
  };

  const handlePincodeCheck = (e) => {
    e.preventDefault();
    if (pincode.length === 6) {
      const days = Math.floor(Math.random() * 3) + 2;
      const date = new Date();
      date.setDate(date.getDate() + days);
      const dateStr = date.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' });
      setPincodeMsg(`✅ Delivery by ${dateStr} | Free Shipping`);
    } else {
      setPincodeMsg('❌ Enter a valid 6-digit pincode');
    }
  };

  const handleTrySubmit = (e) => {
    e.preventDefault();
    setTrySuccess(true);
    setTimeout(() => {
      setTryHomeOpen(false);
      setTrySuccess(false);
      setTryForm({ name: '', phone: '', date: '' });
    }, 2500);
  };

  // Related products
  const relatedProducts = (propProducts && propProducts.length > 0 ? propProducts : products)
    .filter(p => String(p.id) !== String(product.id))
    .slice(0, 4);

  return (
    <div className="pdp-wrapper" ref={topRef}>
      <style>{`
        .pdp-wrapper {
          background: #FAF8F6;
          font-family: 'Plus Jakarta Sans', sans-serif;
          color: #2C2520;
          min-height: 100vh;
          letter-spacing: -0.01em;
        }

        /* Breadcrumb */
        .pdp-breadcrumb {
          max-width: 1280px;
          margin: 0 auto;
          padding: 20px 24px;
          font-size: 11px;
          color: #8C827A;
          text-transform: uppercase;
          letter-spacing: 1px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .pdp-breadcrumb span { cursor: pointer; transition: color 0.2s; }
        .pdp-breadcrumb span:hover { color: #A98E73; }
        .pdp-breadcrumb .active { color: #2C2520; font-weight: 600; }

        /* Main grid layout */
        .pdp-main-grid {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 24px 80px;
          display: grid;
          grid-template-columns: 1fr 420px;
          gap: 40px;
          align-items: start;
        }

        /* LEFT: Image section */
        .pdp-images-col {
          position: relative;
        }
        .pdp-images-layout {
          display: flex;
          gap: 16px;
        }

        /* Vertical thumbnails */
        .pdp-thumbs {
          display: flex;
          flex-direction: column;
          gap: 12px;
          width: 80px;
          flex-shrink: 0;
        }
        .pdp-thumb {
          width: 80px;
          height: 80px;
          border-radius: 8px;
          border: 1px solid #EAE5E0;
          cursor: pointer;
          overflow: hidden;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          background: #FFFFFF;
          box-shadow: 0 2px 8px rgba(0,0,0,0.02);
        }
        .pdp-thumb:hover {
          border-color: #A98E73;
          transform: translateY(-2px);
        }
        .pdp-thumb.active {
          border-color: #A98E73;
          border-width: 2px;
          box-shadow: 0 4px 12px rgba(169, 142, 115, 0.15);
        }
        .pdp-thumb img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 6px;
          transition: transform 0.3s;
        }
        .pdp-thumb:hover img {
          transform: scale(1.05);
        }

        /* Main image display */
        .pdp-main-img-wrap {
          flex-grow: 1;
          position: relative;
          background: #FFFFFF;
          border-radius: 16px;
          overflow: hidden;
          aspect-ratio: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #EAE5E0;
          box-shadow: 0 10px 40px rgba(44, 37, 32, 0.03);
          transition: box-shadow 0.3s;
        }
        .pdp-main-img-wrap:hover {
          box-shadow: 0 15px 50px rgba(44, 37, 32, 0.06);
        }
        .pdp-main-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 30px;
          transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .pdp-main-img-wrap:hover .pdp-main-img {
          transform: scale(1.03);
        }
        .pdp-popular-badge {
          position: absolute;
          top: 20px;
          left: 20px;
          background: rgba(44, 37, 32, 0.9);
          backdrop-filter: blur(4px);
          color: #FAF8F6;
          font-size: 11px;
          font-weight: 600;
          padding: 6px 14px;
          border-radius: 30px;
          letter-spacing: 0.5px;
        }
        .pdp-main-zoom-icon {
          position: absolute;
          bottom: 20px;
          right: 20px;
          background: #FFFFFF;
          border: 1px solid #EAE5E0;
          color: #2C2520;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(0,0,0,0.05);
          transition: all 0.3s;
        }
        .pdp-main-zoom-icon:hover {
          background: #2C2520;
          color: #FFFFFF;
          border-color: #2C2520;
          transform: scale(1.05);
        }

        /* RIGHT: Product Info Panel */
        .pdp-info-col {
          position: sticky;
          top: 100px;
          max-height: calc(100vh - 120px);
          overflow-y: auto;
          padding-right: 8px;
        }
        .pdp-info-col::-webkit-scrollbar {
          width: 4px;
        }
        .pdp-info-col::-webkit-scrollbar-thumb {
          background: #EAE5E0;
          border-radius: 4px;
        }

        .pdp-popular-tag {
          color: #A98E73;
          font-size: 12px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 12px;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        /* Rating Row */
        .pdp-rating-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 16px;
        }
        .pdp-rating-pill {
          background: #FFFFFF;
          border: 1px solid #EAE5E0;
          border-radius: 30px;
          padding: 6px 14px;
          font-size: 12px;
          font-weight: 600;
          color: #2C2520;
          display: flex;
          align-items: center;
          gap: 6px;
          box-shadow: 0 2px 6px rgba(0,0,0,0.01);
        }
        .pdp-star-icon { color: #A98E73; }

        /* Price */
        .pdp-price-row {
          margin-bottom: 6px;
          display: flex;
          align-items: baseline;
          gap: 12px;
          flex-wrap: wrap;
        }
        .pdp-current-price {
          font-size: 32px;
          font-weight: 700;
          color: #2C2520;
        }
        .pdp-original-price {
          font-size: 20px;
          text-decoration: line-through;
          color: #8C827A;
          font-weight: 400;
        }
        .pdp-tax-note {
          font-size: 12px;
          color: #8C827A;
          margin-bottom: 16px;
        }
        .pdp-product-name {
          font-family: 'Playfair Display', serif;
          font-size: 24px;
          font-weight: 600;
          color: #2C2520;
          line-height: 1.3;
          margin-bottom: 12px;
        }
        .pdp-offer-tag {
          font-size: 13px;
          font-weight: 700;
          color: #A98E73;
          margin-bottom: 24px;
          letter-spacing: 0.5px;
        }

        /* Customise Box */
        .pdp-customise-box {
          border: 1px solid #EAE5E0;
          border-radius: 12px;
          display: flex;
          margin-bottom: 16px;
          overflow: hidden;
          background: #FFFFFF;
          box-shadow: 0 4px 20px rgba(44, 37, 32, 0.02);
        }
        .pdp-custom-item {
          flex: 1;
          padding: 12px;
          border-right: 1px solid #EAE5E0;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;
        }
        .pdp-custom-item:last-child {
          border-right: none;
        }
        .pdp-custom-label {
          font-size: 10px;
          font-weight: 600;
          color: #8C827A;
          text-transform: uppercase;
          letter-spacing: 0.8px;
        }
        .pdp-custom-select {
          border: none;
          font-size: 13px;
          font-weight: 700;
          color: #2C2520;
          background: transparent;
          cursor: pointer;
          outline: none;
          width: 100%;
          padding: 2px 0;
        }
        .pdp-customise-btn {
          background: #2C2520;
          color: #FFFFFF;
          border: none;
          padding: 12px 20px;
          font-weight: 700;
          font-size: 11px;
          cursor: pointer;
          text-transform: uppercase;
          letter-spacing: 1px;
          min-width: 105px;
          transition: all 0.3s ease;
        }
        .pdp-customise-btn:hover {
          background: #A98E73;
        }
        .pdp-customise-btn.active {
          background: #A98E73;
        }
        .pdp-customise-card {
          margin-bottom: 20px;
          border: 1px solid #EAE5E0;
          border-radius: 14px;
          padding: 20px;
          background: #FFFFFF;
          box-shadow: 0 10px 30px rgba(44, 37, 32, 0.04);
        }
        .pdp-customise-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 10px;
          margin-bottom: 16px;
        }
        .pdp-customise-card-title {
          font-size: 15px;
          font-weight: 700;
          color: #2C2520;
        }
        .pdp-customise-card-subtitle {
          font-size: 12px;
          color: #8C827A;
          margin-top: 4px;
        }
        .pdp-customise-pill {
          background: #FAF8F6;
          border: 1px solid #EAE5E0;
          color: #8C827A;
          padding: 6px 12px;
          border-radius: 30px;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .pdp-customise-preview {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 16px;
          background: #FAF8F6;
          padding: 16px;
          border-radius: 10px;
          border: 1px solid #EAE5E0;
        }
        .pdp-customise-preview-ring {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          border: 3px solid #2C2520;
          display: flex;
          align-items: center;
          justify-content: center;
          background: radial-gradient(circle at 30% 30%, #fff, #FAF8F6);
          flex-shrink: 0;
          box-shadow: 0 4px 15px rgba(0,0,0,0.05);
        }
        .pdp-customise-preview-stone {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #2C2520;
          box-shadow: inset 0 2px 4px rgba(255,255,255,0.4);
        }
        .pdp-customise-summary {
          flex: 1;
          display: grid;
          gap: 10px;
        }
        .pdp-customise-summary > div {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 13px;
          color: #2C2520;
          border-bottom: 1px solid #EAE5E0;
          padding-bottom: 6px;
        }
        .pdp-customise-summary > div:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }
        .pdp-customise-summary strong {
          color: #8C827A;
          font-weight: 500;
        }
        .pdp-customise-note {
          font-size: 11px;
          color: #8C827A;
          line-height: 1.5;
        }

        /* Ring size learn how */
        .pdp-ring-size-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 13px;
          color: #2C2520;
          margin-bottom: 20px;
          padding: 12px 16px;
          background: #FFFFFF;
          border-radius: 10px;
          border: 1px solid #EAE5E0;
        }
        .pdp-learn-how-link {
          color: #A98E73;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 4px;
          transition: color 0.2s;
        }
        .pdp-learn-how-link:hover {
          color: #2C2520;
        }

        /* CTA Buttons Row */
        .pdp-cta-row {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 24px;
        }
        .pdp-add-to-bag-btn {
          flex-grow: 1;
          background: #2C2520;
          color: #FFFFFF;
          border: none;
          padding: 16px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          text-transform: uppercase;
          letter-spacing: 1px;
          box-shadow: 0 4px 15px rgba(44, 37, 32, 0.15);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .pdp-add-to-bag-btn:hover {
          background: #A98E73;
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(169, 142, 115, 0.3);
        }
        .pdp-add-to-bag-btn.success {
          background: #4B7955;
          box-shadow: 0 4px 15px rgba(75, 121, 85, 0.2);
        }
        .pdp-icon-btn {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          border: 1px solid #EAE5E0;
          background: #FFFFFF;
          color: #2C2520;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          transition: all 0.3s;
          box-shadow: 0 2px 8px rgba(0,0,0,0.02);
        }
        .pdp-icon-btn:hover {
          border-color: #2C2520;
          background: #FAF8F6;
          transform: scale(1.05);
        }
        .pdp-icon-btn.wishlisted {
          background: #FAF8F6;
          border-color: #A98E73;
          color: #A98E73;
        }

        /* Divider */
        .pdp-divider {
          height: 1px;
          background: #EAE5E0;
          margin: 24px 0;
        }

        /* Delivery Section */
        .pdp-section-title {
          font-size: 14px;
          font-weight: 700;
          color: #2C2520;
          margin-bottom: 16px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .pdp-pincode-row {
          display: flex;
          gap: 12px;
          margin-bottom: 12px;
        }
        .pdp-pincode-input {
          flex-grow: 1;
          padding: 12px 16px;
          border: 1px solid #EAE5E0;
          border-radius: 8px;
          font-size: 13px;
          outline: none;
          background: #FFFFFF;
          transition: border-color 0.3s;
        }
        .pdp-pincode-input:focus { border-color: #A98E73; }
        .pdp-locate-btn {
          background: transparent;
          border: none;
          font-size: 13px;
          font-weight: 700;
          color: #2C2520;
          cursor: pointer;
          white-space: nowrap;
          transition: color 0.2s;
        }
        .pdp-locate-btn:hover {
          color: #A98E73;
        }
        .pdp-pincode-msg {
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 14px;
          color: #4B7955;
        }
        .pdp-pincode-msg.error { color: #C85A5A; }

        /* Delivery date row */
        .pdp-delivery-info-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: #8C827A;
          margin-bottom: 16px;
        }

        /* Service & Delivery cards */
        .pdp-trial-store-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 20px;
        }
        .pdp-service-card {
          border: 1px solid #EAE5E0;
          border-radius: 12px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          background: #FFFFFF;
          box-shadow: 0 4px 15px rgba(0,0,0,0.01);
          transition: all 0.3s;
        }
        .pdp-service-card:hover {
          box-shadow: 0 8px 24px rgba(44,37,32,0.04);
          transform: translateY(-2px);
        }
        .pdp-service-icon { font-size: 20px; margin-bottom: 4px; }
        .pdp-service-title {
          font-size: 14px;
          font-weight: 700;
          color: #2C2520;
        }
        .pdp-service-sub {
          font-size: 12px;
          color: #8C827A;
          margin-bottom: 12px;
          flex-grow: 1;
        }
        .pdp-service-btn {
          padding: 10px 16px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          text-align: center;
          border: none;
          transition: all 0.3s;
          letter-spacing: 0.5px;
        }
        .pdp-service-btn.orange-outline {
          border: 1px solid #2C2520;
          background: transparent;
          color: #2C2520;
        }
        .pdp-service-btn.orange-outline:hover {
          background: #2C2520;
          color: #FFFFFF;
        }

        /* Trust Icons Strip */
        .pdp-trust-strip {
          display: flex;
          justify-content: space-around;
          margin-bottom: 24px;
          border: 1px solid #EAE5E0;
          border-radius: 12px;
          padding: 16px 12px;
          background: #FFFFFF;
          box-shadow: 0 4px 15px rgba(0,0,0,0.01);
        }
        .pdp-trust-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
        }
        .pdp-trust-icon { font-size: 24px; }
        .pdp-trust-label {
          font-size: 10px;
          font-weight: 700;
          color: #2C2520;
          text-align: center;
          max-width: 70px;
          line-height: 1.3;
        }

        /* xCLusive points */
        .pdp-xclusive-banner {
          background: linear-gradient(135deg, #2C2520, #1F1A17);
          border-radius: 12px;
          padding: 16px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          box-shadow: 0 8px 24px rgba(44, 37, 32, 0.15);
        }
        .pdp-xclusive-text {
          font-size: 13px;
          font-weight: 500;
          color: #FAF8F6;
          line-height: 1.5;
        }
        .pdp-xclusive-text strong { color: #A98E73; }
        .pdp-xclusive-coin { font-size: 32px; }

        /* Product Details Tabs */
        .pdp-details-tabs {
          max-width: 1280px;
          margin: 0 auto;
          padding: 60px 24px 80px;
          background: #FAF8F6;
        }
        .pdp-tab-row {
          display: flex;
          border-bottom: 1px solid #EAE5E0;
          margin-bottom: 30px;
          gap: 16px;
        }
        .pdp-tab-btn {
          padding: 14px 28px;
          font-size: 13px;
          font-weight: 700;
          color: #8C827A;
          background: none;
          border: none;
          cursor: pointer;
          position: relative;
          text-transform: uppercase;
          letter-spacing: 1px;
          transition: color 0.3s;
        }
        .pdp-tab-btn:hover {
          color: #2C2520;
        }
        .pdp-tab-btn.active {
          color: #2C2520;
        }
        .pdp-tab-btn.active::after {
          content: '';
          position: absolute;
          bottom: -1px;
          left: 0;
          right: 0;
          height: 2px;
          background: #2C2520;
        }

        .pdp-details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
        }
        .pdp-detail-group {
          display: flex;
          flex-direction: column;
          gap: 14px;
          background: #FFFFFF;
          padding: 24px;
          border-radius: 12px;
          border: 1px solid #EAE5E0;
          box-shadow: 0 4px 15px rgba(0,0,0,0.01);
        }
        .pdp-detail-group-title {
          font-size: 13px;
          font-weight: 700;
          color: #2C2520;
          text-transform: uppercase;
          letter-spacing: 1px;
          display: flex;
          align-items: center;
          gap: 8px;
          padding-bottom: 12px;
          border-bottom: 1px solid #EAE5E0;
        }
        .pdp-detail-row {
          display: flex;
          justify-content: space-between;
          font-size: 14px;
        }
        .pdp-detail-key { color: #8C827A; }
        .pdp-detail-val { font-weight: 600; color: #2C2520; }

        /* Certification logos */
        .pdp-cert-strip {
          display: flex;
          gap: 30px;
          align-items: center;
          margin-top: 40px;
          padding-top: 30px;
          border-top: 1px solid #EAE5E0;
        }
        .pdp-cert-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
        }
        .pdp-cert-icon { font-size: 32px; }
        .pdp-cert-name {
          font-size: 11px;
          font-weight: 700;
          color: #2C2520;
          text-align: center;
        }
        .pdp-cert-sub {
          font-size: 10px;
          color: #8C827A;
          text-align: center;
        }

        /* Related Products */
        .pdp-related-section {
          background: #FFFFFF;
          padding: 60px 24px;
          border-top: 1px solid #EAE5E0;
        }
        .pdp-related-inner {
          max-width: 1280px;
          margin: 0 auto;
        }
        .pdp-related-title {
          font-family: 'Playfair Display', serif;
          font-size: 22px;
          font-weight: 700;
          color: #2C2520;
          margin-bottom: 30px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        .pdp-related-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
        }
        .pdp-related-card {
          background: #FFFFFF;
          border-radius: 12px;
          border: 1px solid #EAE5E0;
          overflow: hidden;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 15px rgba(0,0,0,0.01);
        }
        .pdp-related-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 30px rgba(44, 37, 32, 0.08);
          border-color: #A98E73;
        }
        .pdp-related-img-wrapper {
          position: relative;
          overflow: hidden;
          height: 180px;
          background: #FAF8F6;
        }
        .pdp-related-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          padding: 0;
          transition: transform 0.3s;
        }
        .pdp-related-img-wrapper:hover .card-arrow-overlay {
          opacity: 1;
        }
        .card-arrow-overlay {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 100%;
          display: flex;
          justify-content: space-between;
          padding: 0 10px;
          opacity: 0;
          transition: opacity 0.2s;
          z-index: 3;
        }
        .card-slider-arrow {
          background: rgba(255,255,255,0.9);
          border-radius: 50%;
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 6px rgba(0,0,0,0.1);
          font-weight: bold;
          font-size: 14px;
          color: #634d40;
          border: none;
          cursor: pointer;
        }
        .pdp-related-card:hover .pdp-related-img {
          transform: scale(1.02);
        }
        .pdp-related-info {
          padding: 16px;
        }
        .pdp-related-name {
          font-size: 13px;
          font-weight: 600;
          color: #2C2520;
          margin-bottom: 6px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .pdp-related-prices {
          display: flex;
          gap: 8px;
          align-items: baseline;
        }
        .pdp-related-price {
          font-size: 14px;
          font-weight: 700;
          color: #2C2520;
        }
        .pdp-related-old-price {
          font-size: 11px;
          text-decoration: line-through;
          color: #8C827A;
        }

        /* Sticky bottom bar on scroll */
        .pdp-sticky-bar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          background: #FFFFFF;
          border-bottom: 1px solid #EAE5E0;
          padding: 12px 24px;
          display: flex;
          align-items: center;
          gap: 20px;
          z-index: 9000;
          transform: translateY(-100%);
          transition: transform 0.3s;
          box-shadow: 0 4px 20px rgba(0,0,0,0.05);
        }
        .pdp-sticky-bar.visible {
          transform: translateY(0);
        }
        .pdp-sticky-product-img {
          width: 44px;
          height: 44px;
          object-fit: contain;
          border-radius: 6px;
          background: #FAF8F6;
          border: 1px solid #EAE5E0;
        }
        .pdp-sticky-name {
          font-size: 13px;
          font-weight: 600;
          color: #2C2520;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 250px;
        }
        .pdp-sticky-price {
          font-size: 15px;
          font-weight: 700;
          color: #2C2520;
        }
        .pdp-sticky-sep { flex-grow: 1; }
        .pdp-sticky-size-sel {
          border: 1px solid #EAE5E0;
          border-radius: 6px;
          padding: 8px 12px;
          font-size: 13px;
          font-weight: 600;
          color: #2C2520;
          outline: none;
          cursor: pointer;
          background: #FFFFFF;
        }
        .pdp-sticky-add-btn {
          background: #2C2520;
          color: #FFFFFF;
          border: none;
          padding: 10px 24px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.3s;
        }
        .pdp-sticky-add-btn:hover { background: #A98E73; }

        /* Modal */
        .pdp-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(44,37,32,0.4);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10000;
        }
        .pdp-modal-box {
          background: #FFFFFF;
          border-radius: 16px;
          padding: 30px;
          width: 90%;
          max-width: 480px;
          position: relative;
          box-shadow: 0 20px 50px rgba(44, 37, 32, 0.15);
          animation: pdpModalIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .pdp-modal-close {
          position: absolute;
          top: 20px;
          right: 20px;
          font-size: 20px;
          color: #8C827A;
          cursor: pointer;
          background: none;
          border: none;
          line-height: 1;
          transition: color 0.2s;
        }
        .pdp-modal-close:hover { color: #2C2520; }
        .pdp-modal-title {
          font-family: 'Playfair Display', serif;
          font-size: 20px;
          font-weight: 700;
          color: #2C2520;
          margin-bottom: 8px;
        }
        .pdp-modal-sub {
          font-size: 13px;
          color: #8C827A;
          margin-bottom: 20px;
          line-height: 1.5;
        }
        .pdp-modal-input {
          width: 100%;
          padding: 12px 16px;
          border: 1px solid #EAE5E0;
          border-radius: 8px;
          font-size: 14px;
          outline: none;
          margin-bottom: 16px;
          box-sizing: border-box;
          background: #FAF8F6;
          transition: border-color 0.3s;
        }
        .pdp-modal-input:focus { border-color: #A98E73; }
        .pdp-modal-label {
          font-size: 11px;
          font-weight: 600;
          color: #2C2520;
          display: block;
          margin-bottom: 6px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .pdp-modal-submit {
          width: 100%;
          background: #2C2520;
          color: #FFFFFF;
          border: none;
          padding: 14px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          margin-top: 8px;
          box-shadow: 0 4px 12px rgba(44,37,32,0.15);
          transition: all 0.3s;
        }
        .pdp-modal-submit:hover {
          background: #A98E73;
          box-shadow: 0 6px 18px rgba(169, 142, 115, 0.25);
        }
        .pdp-modal-success {
          text-align: center;
          padding: 30px 0;
          color: #4B7955;
          font-size: 15px;
          font-weight: 600;
        }

        /* Video call */
        .pdp-video-screen {
          background: #1F1A17;
          border-radius: 12px;
          height: 240px;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          margin-bottom: 16px;
          box-shadow: inset 0 0 20px rgba(0,0,0,0.5);
        }
        .pdp-video-feed {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .pdp-spinner {
          border: 3px solid rgba(255,255,255,0.1);
          border-top-color: #A98E73;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          animation: pdpSpin 1s linear infinite;
        }
        .pdp-call-controls {
          display: flex;
          justify-content: center;
          gap: 16px;
        }
        .pdp-ctrl-btn {
          width: 46px;
          height: 46px;
          border-radius: 50%;
          border: none;
          cursor: pointer;
          color: #FFFFFF;
          font-size: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          transition: transform 0.2s;
        }
        .pdp-ctrl-btn:hover { transform: scale(1.05); }

        @keyframes pdpModalIn {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes pdpSpin {
          to { transform: rotate(360deg); }
        }

        .pdp-desktop-gallery {
          display: flex;
        }
        .pdp-mobile-gallery {
          display: none;
        }

        @media (max-width: 1000px) {
          .pdp-main-grid {
            grid-template-columns: 1fr;
            gap: 40px;
          }
          .pdp-info-col {
            position: static;
            max-height: none;
            overflow-y: visible;
            padding-right: 0;
          }
          .pdp-related-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .pdp-details-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .pdp-desktop-gallery {
            display: none !important;
          }
          .pdp-mobile-gallery {
            display: block !important;
            position: relative;
            width: calc(100% + 48px);
            margin-left: -24px;
            margin-right: -24px;
            overflow: hidden;
          }
          .pdp-mobile-slider {
            display: flex;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            scroll-behavior: smooth;
            -webkit-overflow-scrolling: touch;
          }
          .pdp-mobile-slider::-webkit-scrollbar {
            display: none;
          }
          .pdp-mobile-slide {
            flex: 0 0 100%;
            width: 100%;
            aspect-ratio: 1 / 1;
            scroll-snap-align: start;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #FFFFFF;
            border-bottom: 1px solid #EAE5E0;
          }
          .pdp-mobile-slide img {
            width: 100%;
            height: 100%;
            object-fit: contain;
            padding: 16px;
          }
          .pdp-mobile-dots {
            display: flex;
            justify-content: center;
            gap: 6px;
            position: absolute;
            bottom: 16px;
            left: 0;
            right: 0;
            z-index: 10;
          }
          .pdp-mobile-dot {
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background: rgba(44, 37, 32, 0.2);
            transition: all 0.3s ease;
          }
          .pdp-mobile-dot.active {
            background: #A98E73;
            width: 16px;
            border-radius: 3px;
          }
        }
      `}</style>

      {/* Sticky top bar on scroll */}
      <div className={`pdp-sticky-bar ${stickyVisible ? 'visible' : ''}`}>
        <img src={product.image} alt={`${product.name} Preview`} className="pdp-sticky-product-img" loading="lazy" decoding="async" width="40" height="40" />
        <div>
          <div className="pdp-sticky-name">{product.name}</div>
          <div className="pdp-sticky-price">{formatPrice(currentPrice)}</div>
        </div>
        {showSizing && (
          <>
            <div className="pdp-sticky-sep" />
            <select
              className="pdp-sticky-size-sel"
              value={isCustomSizeSelected ? 'Custom' : selectedSize}
              onChange={e => {
                const val = e.target.value;
                if (val === 'Custom') {
                  setIsCustomSizeSelected(true);
                } else {
                  setIsCustomSizeSelected(false);
                  setSelectedSize(val);
                }
              }}
            >
              {activeSizes.map(s => (
                <option key={s} value={s}>
                  {isAanaSizeProduct ? `${s} Aana (${(Number(s) * 0.0625).toFixed(1).replace(/\.0$/, '')}")` : s}
                </option>
              ))}
              <option value="Custom">Custom Size...</option>
            </select>
          </>
        )}
        <button className="pdp-sticky-add-btn" onClick={handleAddToCart}>
          ADD TO BAG
        </button>
      </div>

      {/* Breadcrumb */}
      <div className="pdp-breadcrumb">
        <span onClick={() => { window.history.pushState(null, '', '/'); window.dispatchEvent(new PopStateEvent('popstate')); }}>Home</span>
        <ChevronRight size={10} style={{ color: '#8C827A' }} />
        <span onClick={() => { window.history.pushState(null, '', '/' + (product.category || 'rings').toLowerCase().replace(/ /g, '-')); window.dispatchEvent(new PopStateEvent('popstate')); }}>
          {product.category || 'Rings'}
        </span>
        {product.subcategory && (
          <>
            <ChevronRight size={10} style={{ color: '#8C827A' }} />
            <span onClick={() => { window.history.pushState(null, '', '/' + (product.category || 'rings').toLowerCase().replace(/ /g, '-') + '?subcategory=' + product.subcategory.toLowerCase().replace(/ /g, '-')); window.dispatchEvent(new PopStateEvent('popstate')); }}>
              {product.subcategory}
            </span>
          </>
        )}
        <ChevronRight size={10} style={{ color: '#8C827A' }} />
        <span className="active">{product.name}</span>
      </div>

      {/* Main layout */}
      <div className="pdp-main-grid">

        {/* LEFT: Images */}
        <div className="pdp-images-col">
          {/* Desktop/Tablet Gallery */}
          <div className="pdp-images-layout pdp-desktop-gallery">
            {/* Thumbnails column */}
            <div className="pdp-thumbs">
              {allImages.map((img, i) => (
                <div
                  key={i}
                  className={`pdp-thumb ${selectedImage === i ? 'active' : ''}`}
                  onClick={() => setSelectedImage(i)}
                >
                  <img src={img} alt={`View ${i + 1}`} loading="lazy" decoding="async" width="64" height="64" />
                </div>
              ))}
            </div>

            {/* Main image */}
            <div
              className="pdp-main-img-wrap"
              onMouseEnter={() => setIsZoomed(true)}
              onMouseLeave={() => setIsZoomed(false)}
              onMouseMove={handleMouseMove}
              style={{ overflow: 'hidden', position: 'relative' }}
            >
              <img
                src={allImages[selectedImage]}
                alt={product.name}
                className="pdp-main-img"
                decoding="async"
                width="600"
                height="600"
                style={{
                  transform: isZoomed ? 'scale(2.2)' : 'scale(1)',
                  transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                  transition: isZoomed ? 'none' : 'transform 0.3s ease, transform-origin 0.3s ease',
                  cursor: 'zoom-in'
                }}
              />

              <div className="pdp-main-zoom-icon" title="Zoom image">
                <Maximize2 size={16} />
              </div>
            </div>
          </div>

          {/* Mobile Image Slider */}
          <div className="pdp-mobile-gallery">
            <div className="pdp-mobile-slider" onScroll={handleMobileScroll}>
              {allImages.map((img, i) => (
                <div key={i} className="pdp-mobile-slide">
                  <img src={img} alt={`${product.name} ${i + 1}`} loading="lazy" decoding="async" width="400" height="400" />
                </div>
              ))}
            </div>
            {/* Navigation Dots */}
            {allImages.length > 1 && (
              <div className="pdp-mobile-dots">
                {allImages.map((_, i) => (
                  <div
                    key={i}
                    className={`pdp-mobile-dot ${selectedImage === i ? 'active' : ''}`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Product Info */}
        <div className="pdp-info-col">


          {/* Price */}
          <div className="pdp-price-row">
            <span className="pdp-current-price">{formatPrice(currentPrice)}</span>
            {originalPrice > currentPrice && (
              <span className="pdp-original-price">{formatPrice(originalPrice)}</span>
            )}
          </div>
          <div className="pdp-tax-note">(MRP Inclusive of all taxes)</div>

          <h1 className="pdp-product-name" style={{ margin: 0, padding: 0, display: 'block', fontSize: 'inherit', fontWeight: 'inherit', color: 'inherit', fontFamily: 'inherit', lineHeight: 'inherit' }}>{product.name}</h1>
          {isSetProduct && setPieces.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', margin: '8px 0 10px 0' }}>
              <span style={{
                background: 'linear-gradient(135deg, #5d463c, #8c6d58)',
                color: '#fff',
                fontSize: '11px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                padding: '4px 12px',
                borderRadius: '20px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                boxShadow: '0 2px 8px rgba(93,70,60,0.18)'
              }}>
                ✦ Jewellery Set ({setPieces.length} Pieces)
              </span>
              {setPieces.map((p, idx) => (
                <span key={p.id || idx} style={{
                  background: '#fbf9f6',
                  border: '1px solid #e5dcce',
                  color: '#5d463c',
                  fontSize: '11px',
                  fontWeight: 600,
                  padding: '3px 10px',
                  borderRadius: '12px'
                }}>
                  {p.name || p.item_type}
                </span>
              ))}
            </div>
          )}
          <div className="pdp-offer-tag">
            <Sparkles size={14} style={{ display: 'inline', color: '#A98E73', verticalAlign: '-2px', marginRight: '4px' }} />
            Flat {savingsPct}% off on Making Charges
          </div>

          {/* Customise selectors */}
          {isCoinProduct ? (
            <div className="pdp-customise-box pdp-coin-meta-box" style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '12px',
              padding: '14px 16px',
              backgroundColor: '#FAF8F5',
              border: '1px solid #EBE4D8',
              borderRadius: '10px'
            }}>
              <div>
                <span className="pdp-custom-label" style={{ fontSize: '11px', textTransform: 'uppercase', color: '#8c7d75', fontWeight: 700, letterSpacing: '0.5px' }}>
                  Metal Type
                </span>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#231535', marginTop: '3px' }}>
                  {coinMetal}
                </div>
              </div>
              <div>
                <span className="pdp-custom-label" style={{ fontSize: '11px', textTransform: 'uppercase', color: '#8c7d75', fontWeight: 700, letterSpacing: '0.5px' }}>
                  Purity Standard
                </span>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#231535', marginTop: '3px' }}>
                  {coinPurity}
                </div>
              </div>
              <div>
                <span className="pdp-custom-label" style={{ fontSize: '11px', textTransform: 'uppercase', color: '#8c7d75', fontWeight: 700, letterSpacing: '0.5px' }}>
                  Net Weight
                </span>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#231535', marginTop: '3px' }}>
                  {coinWeight} g
                </div>
              </div>
            </div>
          ) : (
            <div className="pdp-customise-box" style={{ flexWrap: 'wrap' }}>
              {showSizing && (
                <div className="pdp-custom-item">
                  <span className="pdp-custom-label">{isAanaSizeProduct ? 'Length' : isBangle ? 'Bangle Size' : 'Ring Size'}</span>
                  <select
                    className="pdp-custom-select"
                    value={isCustomSizeSelected ? 'Custom' : selectedSize}
                    onChange={e => {
                      const val = e.target.value;
                      if (val === 'Custom') {
                        setIsCustomSizeSelected(true);
                      } else {
                        setIsCustomSizeSelected(false);
                        setSelectedSize(val);
                      }
                    }}
                  >
                    {activeSizes.map(s => (
                      <option key={s} value={s}>
                        {isAanaSizeProduct
                          ? `${s} Aana (${(Number(s) * 0.0625).toFixed(1).replace(/\.0$/, '')}")`
                          : s}
                      </option>
                    ))}
                    <option value="Custom">Custom Size...</option>
                  </select>
                </div>
              )}
              <div className="pdp-custom-item">
                <span className="pdp-custom-label">Purity</span>
                <select
                  className="pdp-custom-select"
                  value={selectedKarat}
                  onChange={e => setSelectedKarat(e.target.value)}
                >
                  {karatOptions.map(k => <option key={k} value={k}>{k}</option>)}
                </select>
              </div>
              {!isPlainGold && diamondOptions.length > 0 && (
                <div className="pdp-custom-item">
                  <span className="pdp-custom-label">Diamond</span>
                  <select
                    className="pdp-custom-select"
                    value={selectedDiamond}
                    onChange={e => setSelectedDiamond(e.target.value)}
                  >
                    {diamondOptions.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              )}
              {hasSolitaire && (
                <div className="pdp-custom-item">
                  <span className="pdp-custom-label">Solitaire</span>
                  <select
                    className="pdp-custom-select"
                    value={selectedSolitaire}
                    onChange={e => setSelectedSolitaire(e.target.value)}
                  >
                    {solitaireOptions.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              )}
              <button
                className={`pdp-customise-btn ${isCustomizeOpen ? 'active' : ''}`}
                onClick={() => setIsCustomizeOpen(prev => !prev)}
              >
                {isCustomizeOpen ? 'CLOSE' : 'CUSTOMISE'}
              </button>
            </div>
          )}

          {/* Custom Size Input Box when Custom Size is chosen */}
          {showSizing && isCustomSizeSelected && (
            <div style={{
              margin: '10px 0',
              padding: '12px 16px',
              backgroundColor: '#FAF8F5',
              border: '1px solid #EBE4D8',
              borderRadius: '8px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}>
              <label style={{ fontSize: '11px', fontWeight: '700', color: '#231535', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {isAanaSizeProduct ? 'Enter Custom Length in Aana (1 Inch = 16 Aana / 0.0625")' : 'Enter Custom Size'}
              </label>
              <input
                type="number"
                step="any"
                placeholder={isAanaSizeProduct ? (isChain ? "e.g. 384 for 24 inches, 320 for 20 inches" : isMangalsutra ? "e.g. 288 for 18 inches, 256 for 16 inches" : "e.g. 320 for 20 inches, 288 for 18 inches") : "Enter size..."}
                value={customSizeInput}
                onChange={e => {
                  const val = e.target.value;
                  setCustomSizeInput(val);
                  if (val && !isNaN(val) && Number(val) > 0) {
                    setSelectedSize(val);
                  }
                }}
                style={{
                  padding: '8px 12px',
                  borderRadius: '6px',
                  border: '1px solid #d4c5bd',
                  fontSize: '13px',
                  outline: 'none',
                  backgroundColor: '#fff'
                }}
              />
              {isAanaSizeProduct && customSizeInput && !isNaN(customSizeInput) && Number(customSizeInput) > 0 && (
                <div style={{ fontSize: '12px', color: '#A98E73', fontWeight: '600', marginTop: '2px' }}>
                  Equivalent Length: {(Number(customSizeInput) * 0.0625).toFixed(2).replace(/\.00$/, '')} Inches
                </div>
              )}
            </div>
          )}

          {isCustomizeOpen && (
            <div className="pdp-customise-card" role="region" aria-label="Customization preview">
              <div className="pdp-customise-card-header">
                <div>
                  <div className="pdp-customise-card-title">Your custom style</div>
                  <div className="pdp-customise-card-subtitle">A polished look crafted around your choices</div>
                </div>
                <div className="pdp-customise-pill">Preview</div>
              </div>

              <div className="pdp-customise-preview">
                <div className="pdp-customise-preview-ring" style={{ borderColor: currentMetalAccent }}>
                  <div className="pdp-customise-preview-stone" style={{ background: currentMetalAccent }} />
                </div>
                <div className="pdp-customise-summary">
                  {showSizing && (
                    <div>
                      <strong>{isAanaSizeProduct ? 'Length' : isBangle ? 'Bangle Size' : 'Ring Size'}</strong>
                      <span>
                        {isAanaSizeProduct
                          ? `${selectedSize} Aana (${(Number(selectedSize) * 0.0625).toFixed(2).replace(/\.00$/, '')}")`
                          : selectedSize}
                      </span>
                    </div>
                  )}
                  <div><strong>Purity</strong><span>{selectedKarat}</span></div>
                  {selectedKarat !== 'Platinum' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <strong>Color</strong>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <span style={{
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          backgroundColor: colorOptions.find(c => c.id === selectedColor)?.colorCode || '#E5C158',
                          display: 'inline-block',
                          border: '1px solid #c4b5ac'
                        }} />
                        {colorOptions.find(c => c.id === selectedColor)?.name}
                      </span>
                    </div>
                  )}
                  {!isPlainGold && (
                    <div><strong>Diamond</strong><span>{selectedDiamond}</span></div>
                  )}
                  {hasSolitaire && (
                    <div><strong>Solitaire</strong><span>{selectedSolitaire}</span></div>
                  )}
                </div>
              </div>

              <div className="pdp-customise-note">
                Your choices are ready to be reviewed before checkout. We’ll style this piece to match your preferred finish and sparkle.
              </div>
            </div>
          )}

          {/* Dedicated Choose Color Card between Customise Card and Sizing Guide */}
          {!isCoinProduct && selectedKarat !== 'Platinum' && (
            <div className="pdp-color-picker-card" style={{
              margin: '14px 0',
              padding: '12px 16px',
              backgroundColor: '#FAF8F5',
              border: '1px solid #EBE4D8',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px'
            }}>
              <div>
                <div style={{ fontSize: '12px', fontWeight: '700', color: '#231535', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Choose Metal Color
                </div>
                <div style={{ fontSize: '11px', color: '#736b63', marginTop: '2px' }}>
                  Selected: <span style={{ fontWeight: '600', color: '#231535' }}>{colorOptions.find(c => c.id === selectedColor)?.name}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                {availableColors.map(c => {
                  const isSelected = selectedColor === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleColorChange(c.id)}
                      title={c.name}
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        backgroundColor: c.colorCode,
                        border: isSelected ? '2px solid #231535' : '1px solid #d4c5bd',
                        boxShadow: isSelected ? '0 0 0 2px #A98E73' : '0 1px 3px rgba(0,0,0,0.08)',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        transform: isSelected ? 'scale(1.15)' : 'scale(1)',
                        outline: 'none',
                        padding: 0
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Sizing guide */}
          {(isRing || isBangle) && (
            <div className="pdp-ring-size-row">
              <span>{isRing ? 'Not sure about your ring size?' : 'Not sure about your bangle size?'}</span>
              <span className="pdp-learn-how-link" onClick={() => setSizingVideoOpen(true)} style={{ cursor: 'pointer' }}>LEARN HOW ▶</span>
            </div>
          )}

          {/* CTA Buttons */}
          <div className="pdp-cta-row">
            <button
              className={`pdp-add-to-bag-btn ${addedToCart ? 'success' : ''}`}
              onClick={handleAddToCart}
            >
              {addedToCart ? '✓ Added to Bag!' : 'ADD TO BAG'}
            </button>
            <button
              className={`pdp-icon-btn ${isWishlisted ? 'wishlisted' : ''}`}
              onClick={handleWishlist}
              title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
            >
              {isWishlisted ? <Heart size={20} style={{ fill: '#A98E73', color: '#A98E73' }} /> : <Heart size={20} />}
            </button>
            <button className="pdp-icon-btn" title="Share">
              <Share2 size={20} />
            </button>
          </div>

          <div className="pdp-divider" />

          {/* Delivery Details */}
          <div className="pdp-section-title">Delivery Details</div>

          <form onSubmit={handlePincodeCheck}>
            <div className="pdp-pincode-row">
              <input
                type="text"
                maxLength={6}
                placeholder="Enter Pincode"
                className="pdp-pincode-input"
                value={pincode}
                onChange={e => { setPincode(e.target.value.replace(/\D/g, '')); setPincodeMsg(''); }}
              />
              <button type="submit" className="pdp-locate-btn">CHECK</button>
              <button type="button" className="pdp-locate-btn" onClick={() => {
                setPincode('110001');
                setPincodeMsg('✅ Delivery by Tomorrow | Free Shipping');
              }}>
                <MapPin size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: '4px' }} />
                Locate Me
              </button>
            </div>
          </form>

          {pincodeMsg && (
            <div className={`pdp-pincode-msg ${pincodeMsg.includes('❌') ? 'error' : ''}`}>
              {pincodeMsg}
            </div>
          )}

          <div className="pdp-delivery-info-row">
            <Calendar size={14} style={{ color: '#8C827A' }} />
            <span>Expected Delivery Date — Enter pincode to check</span>
          </div>


          {/* Trust Strip */}
          <div className="pdp-trust-strip">
            <div className="pdp-trust-item">
              <div className="pdp-trust-icon">
                <ShieldCheck size={26} style={{ color: '#A98E73' }} />
              </div>
              <div className="pdp-trust-label">100% Certified</div>
            </div>
            <div className="pdp-trust-item">
              <div className="pdp-trust-icon">
                <RotateCcw size={26} style={{ color: '#A98E73' }} />
              </div>
              <div className="pdp-trust-label">15 Day Money-Back</div>
            </div>
            <div className="pdp-trust-item">
              <div className="pdp-trust-icon">
                <Repeat size={26} style={{ color: '#A98E73' }} />
              </div>
              <div className="pdp-trust-label">Lifetime Exchange</div>
            </div>
            <div className="pdp-trust-item">
              <div className="pdp-trust-icon">
                <Shield size={26} style={{ color: '#A98E73' }} />
              </div>
              <div className="pdp-trust-label">One Year Warranty</div>
            </div>
          </div>
        </div>
      </div>

      {/* Product Details Tabs */}
      <div className="pdp-details-tabs">
        <div className="pdp-tab-row">
          <button
            className={`pdp-tab-btn ${activeTab === 'details' ? 'active' : ''}`}
            onClick={() => setActiveTab('details')}
          >
            {isSetProduct && setPieces.length > 0 ? 'Set Details' : 'Product Details'}
          </button>
          <button
            className={`pdp-tab-btn ${activeTab === 'price' ? 'active' : ''}`}
            onClick={() => setActiveTab('price')}
          >
            {isSetProduct && setPieces.length > 0 ? 'Individual Price Breakup' : 'Price Breakup'}
          </button>
          <button
            className={`pdp-tab-btn ${activeTab === 'weight' ? 'active' : ''}`}
            onClick={() => setActiveTab('weight')}
          >
            {isSetProduct && setPieces.length > 0 ? 'Set Weight Breakup' : 'Weight Breakup'}
          </button>
        </div>

        {activeTab === 'details' && (() => {
          if (isSetProduct && setPieces.length > 0) {
            const totalGross = setPieces.reduce((sum, p) => sum + Number(p.product_weight || p.gross_weight || 0), 0);
            const totalGold = setPieces.reduce((sum, p) => sum + Number(p.net_gold_weight || p.gold_weight || p.product_weight || 0), 0);
            const totalDiamonds = setPieces.reduce((sum, p) => sum + Number(p.diamond_weight || 0), 0);
            const totalDiamondPcs = setPieces.reduce((sum, p) => sum + Number(p.diamond_count || 0), 0);

            return (
              <div className="pdp-details-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                {/* Overall Set Overview Card */}
                <div className="pdp-detail-group" style={{ gridColumn: '1 / -1', background: 'linear-gradient(135deg, #FAF7F2, #FFF)', border: '1.5px solid #E5DCCE' }}>
                  <div className="pdp-detail-group-title" style={{ color: '#5d463c' }}>
                    <Sparkles size={15} style={{ color: '#A98E73' }} />
                    <span>Complete Jewellery Set Overview ({setPieces.length} Pieces)</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginTop: '6px' }}>
                    <div className="pdp-detail-row">
                      <span className="pdp-detail-key">Included Pieces</span>
                      <span className="pdp-detail-val">{setPieces.map(p => p.name || p.item_type).join(', ')}</span>
                    </div>
                    <div className="pdp-detail-row">
                      <span className="pdp-detail-key">Total Set Gross Weight</span>
                      <span className="pdp-detail-val">{totalGross > 0 ? totalGross.toFixed(3) : (product.product_weight || 0)} g</span>
                    </div>
                    <div className="pdp-detail-row">
                      <span className="pdp-detail-key">Total Gold Weight</span>
                      <span className="pdp-detail-val">{totalGold > 0 ? totalGold.toFixed(3) : (product.gold_weight || 0)} g</span>
                    </div>
                    {totalDiamonds > 0 && (
                      <div className="pdp-detail-row">
                        <span className="pdp-detail-key">Total Diamonds</span>
                        <span className="pdp-detail-val">{totalDiamonds.toFixed(2)} ct {totalDiamondPcs > 0 ? `(${totalDiamondPcs} pcs)` : ''}</span>
                      </div>
                    )}
                    <div className="pdp-detail-row">
                      <span className="pdp-detail-key">SKU / Code</span>
                      <span className="pdp-detail-val">ZNR-{product.product_code || product._id || product.id}</span>
                    </div>
                  </div>
                </div>

                {/* Individual Piece Specification Cards */}
                {setPieces.map((item, idx) => (
                  <div key={item.id || idx} className="pdp-detail-group" style={{ border: '1px solid #EAE5E0' }}>
                    <div className="pdp-detail-group-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, color: '#2C2520' }}>
                        #{idx + 1} {item.name || item.item_type}
                      </span>
                      <span style={{ fontSize: '11px', background: '#5d463c', color: '#fff', padding: '2px 8px', borderRadius: '10px' }}>
                        {item.karat || selectedKarat || '14K'}
                      </span>
                    </div>
                    <div className="pdp-detail-row">
                      <span className="pdp-detail-key">Gross Weight</span>
                      <span className="pdp-detail-val">{item.product_weight || item.gross_weight || 0} g</span>
                    </div>
                    <div className="pdp-detail-row">
                      <span className="pdp-detail-key">Gold / Metal Weight</span>
                      <span className="pdp-detail-val">{item.net_gold_weight || item.gold_weight || item.product_weight || 0} g</span>
                    </div>
                    <div className="pdp-detail-row">
                      <span className="pdp-detail-key">Gold Purity</span>
                      <span className="pdp-detail-val">{item.karat || selectedKarat || '14K'}</span>
                    </div>
                    {item.includeDiamond !== false && (item.diamond_weight || 0) > 0 && (
                      <>
                        <div className="pdp-detail-row">
                          <span className="pdp-detail-key">Diamond Weight</span>
                          <span className="pdp-detail-val">{item.diamond_weight} ct</span>
                        </div>
                        {item.diamond_count > 0 && (
                          <div className="pdp-detail-row">
                            <span className="pdp-detail-key">Diamond Count</span>
                            <span className="pdp-detail-val">{item.diamond_count} pcs</span>
                          </div>
                        )}
                        <div className="pdp-detail-row">
                          <span className="pdp-detail-key">Diamond Quality</span>
                          <span className="pdp-detail-val">{item.diamond_quality || selectedDiamond || 'IJ-SI'}</span>
                        </div>
                      </>
                    )}
                    {item.includeSolitaire && item.solitaire_weight > 0 && (
                      <div className="pdp-detail-row">
                        <span className="pdp-detail-key">Solitaire Weight</span>
                        <span className="pdp-detail-val">{item.solitaire_weight} ct</span>
                      </div>
                    )}
                    {item.includeGemstone && (item.gemstone_weight > 0 || item.gemstone_info) && (
                      <div className="pdp-detail-row">
                        <span className="pdp-detail-key">Gemstone</span>
                        <span className="pdp-detail-val">{item.gemstone_info || 'Natural'} ({item.gemstone_weight || 0} ct)</span>
                      </div>
                    )}
                    {(item.height > 0 || item.width > 0) && (
                      <div className="pdp-detail-row">
                        <span className="pdp-detail-key">Dimensions (H × W)</span>
                        <span className="pdp-detail-val">{item.height || '—'} mm × {item.width || '—'} mm</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            );
          }

          const rawGross = Number(product.product_weight || product.gross_weight || product.weight || product.gold_weight || 0);
          const rawNetGold = Number(product.gold_weight || 0);

          const diamondW_g = (isPlainGold || isCoinProduct) ? 0 : ((product.diamond_weight || 0) * 0.2);
          const solitaireW_g = isCoinProduct ? 0 : (((product.solitaires_weight || product.solitaire_weight || 0)) * 0.2);
          const gemstoneW_g = isCoinProduct ? 0 : ((product.gemstone_weight || 0) * 0.2);
          const colorStoneW_g = isCoinProduct ? 0 : ((product.color_stone_weight || 0) * 0.2);
          const nonMetalW_g = diamondW_g + solitaireW_g + gemstoneW_g + colorStoneW_g;

          const grossWeight = isCoinProduct
            ? coinWeight
            : ((pricingDetails.grossWeight && pricingDetails.grossWeight > 0)
                ? pricingDetails.grossWeight
                : rawGross);

          let netWeight = isCoinProduct
            ? coinWeight
            : (pricingDetails.goldWeight && pricingDetails.goldWeight > 0)
                ? pricingDetails.goldWeight
                : (rawNetGold > 0 && Math.abs(rawNetGold - rawGross) > 0.001)
                    ? rawNetGold
                    : Math.max(0, grossWeight - nonMetalW_g);

          if (!isCoinProduct && grossWeight > 0) {
            if (nonMetalW_g > 0 && Math.abs(grossWeight - netWeight) < 0.001) {
              netWeight = Math.max(0, grossWeight - nonMetalW_g);
            } else if (!pricingDetails.goldWeight && rawNetGold > 0 && rawGross > 0 && rawGross > rawNetGold && Math.abs(grossWeight - netWeight) < 0.001) {
              netWeight = grossWeight - (rawGross - rawNetGold);
            }
          }

          const displayKarat = isCoinProduct
            ? coinPurity
            : (selectedMetal.toLowerCase().includes("platinum") ? "Platinum" : (selectedMetal.toLowerCase().includes("silver") ? "Silver" : `${selectedMetal.split(' ')[0]} KT`));
          const displayColor = isCoinProduct
            ? coinMetal
            : (selectedMetal.toLowerCase().includes("platinum") ? "Platinum" : (selectedMetal.toLowerCase().includes("silver") ? "Silver" : (selectedMetal.includes('Yellow') ? 'Yellow' : selectedMetal.includes('Rose') ? 'Rose' : 'White')));

          const metalMaterial = isCoinProduct
            ? `${coinPurity} Pure ${coinMetal}`
            : (selectedKarat === 'Platinum'
                ? 'Platinum'
                : `${displayKarat} ${displayColor} Gold`);

          const hasDiamond = !isCoinProduct && !isPlainGold && Number(product.diamond_weight || 0) > 0;
          const hasGem = !isCoinProduct && Number(product.gemstone_weight || 0) > 0;

          let matParts = [metalMaterial];
          if (hasDiamond) matParts.push('Diamond');
          if (hasSolitaire) matParts.push('Solitaire');
          if (hasGem) matParts.push('Gemstone');

          const selectedMaterialDisplay = isCoinProduct
            ? `${coinPurity} Pure ${coinMetal}`
            : matParts.join(' & ');

          return (
            <div className="pdp-details-grid">
              {isCoinProduct ? (
                <div className="pdp-detail-group">
                  <div className="pdp-detail-group-title">
                    <Sparkles size={14} style={{ color: '#A98E73', marginRight: '6px' }} /> {coinMetal} Coin Details
                  </div>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Metal Type</span>
                    <span className="pdp-detail-val">{coinMetal}</span>
                  </div>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Purity</span>
                    <span className="pdp-detail-val">{coinPurity}</span>
                  </div>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Gross Weight</span>
                    <span className="pdp-detail-val">{coinWeight.toFixed(3)} g</span>
                  </div>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Net Metal Weight</span>
                    <span className="pdp-detail-val">{coinWeight.toFixed(3)} g</span>
                  </div>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Packaging</span>
                    <span className="pdp-detail-val">Tamper-Evident Certicard</span>
                  </div>
                </div>
              ) : (
                <div className="pdp-detail-group">
                  <div className="pdp-detail-group-title">
                    <Sparkles size={14} style={{ color: '#A98E73', marginRight: '6px' }} /> Gold
                  </div>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Karat</span>
                    <span className="pdp-detail-val">{displayKarat}</span>
                  </div>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Colour</span>
                    <span className="pdp-detail-val">{displayColor}</span>
                  </div>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Gross Weight</span>
                    <span className="pdp-detail-val">{grossWeight.toFixed(3)} g</span>
                  </div>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Net Weight</span>
                    <span className="pdp-detail-val">{netWeight.toFixed(3)} g</span>
                  </div>
                </div>
              )}

              {!isCoinProduct && !isPlainGold && (Number(product.diamond_weight || 0) > 0 || product.diamond_quality) && (
                <div className="pdp-detail-group">
                  <div className="pdp-detail-group-title">
                    <Gem size={14} style={{ color: '#A98E73', marginRight: '6px' }} /> Diamond
                  </div>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Quality</span>
                    <span className="pdp-detail-val">{selectedDiamond}</span>
                  </div>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Total Weight</span>
                    <span className="pdp-detail-val">{product.diamond_weight || 0} ct</span>
                  </div>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Setting</span>
                    <span className="pdp-detail-val">Hand Setting</span>
                  </div>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Number</span>
                    <span className="pdp-detail-val">{product.diamond_count || product.noof_gem || 0} Diamonds</span>
                  </div>
                </div>
              )}

              {!isCoinProduct && hasSolitaire && (
                <div className="pdp-detail-group">
                  <div className="pdp-detail-group-title">
                    <Sparkles size={14} style={{ color: '#A98E73', marginRight: '6px' }} /> Solitaire
                  </div>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Quality</span>
                    <span className="pdp-detail-val">{selectedSolitaire}</span>
                  </div>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Total Weight</span>
                    <span className="pdp-detail-val">{product.solitaires_weight || product.solitaire_weight || 0} ct</span>
                  </div>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Setting</span>
                    <span className="pdp-detail-val">{product.solitaire_setting || product.solitaires_setting || 'Prong Setting'}</span>
                  </div>
                </div>
              )}

              {!isCoinProduct && (showSizing || Boolean(product.width) || Boolean(product.height)) && (
                <div className="pdp-detail-group">
                  <div className="pdp-detail-group-title">
                    <Ruler size={14} style={{ color: '#A98E73', marginRight: '6px' }} /> Dimensions
                  </div>
                  {showSizing && (
                    <div className="pdp-detail-row">
                      <span className="pdp-detail-key">
                        {isChain ? 'Chain Length' : isMangalsutra ? 'Mangalsutra Length' : isTennisBracelet ? 'Bracelet Length' : isBangle ? 'Bangle Size' : 'Ring Size'}
                      </span>
                      <span className="pdp-detail-val">
                        {isAanaSizeProduct
                          ? `${selectedSize} Aana (${(Number(selectedSize) * 0.0625).toFixed(2).replace(/\.00$/, '')}")`
                          : selectedSize}
                      </span>
                    </div>
                  )}
                  {Boolean(product.width) && (
                    <div className="pdp-detail-row">
                      <span className="pdp-detail-key">Width</span>
                      <span className="pdp-detail-val">{product.width} mm</span>
                    </div>
                  )}
                  {Boolean(product.height) && (
                    <div className="pdp-detail-row">
                      <span className="pdp-detail-key">Height</span>
                      <span className="pdp-detail-val">{product.height} mm</span>
                    </div>
                  )}
                </div>
              )}

              <div className="pdp-detail-group">
                <div className="pdp-detail-group-title">
                  <Info size={14} style={{ color: '#A98E73', marginRight: '6px' }} /> About
                </div>
                <div className="pdp-detail-row">
                  <span className="pdp-detail-key">SKU</span>
                  <span className="pdp-detail-val">ZNR-{product.sku || product.product_code || product._id || product.id}</span>
                </div>
                <div className="pdp-detail-row">
                  <span className="pdp-detail-key">Material</span>
                  <span className="pdp-detail-val">{selectedMaterialDisplay}</span>
                </div>
                <div className="pdp-detail-row">
                  <span className="pdp-detail-key">Manufacturer</span>
                  <span className="pdp-detail-val">Zoniraz Jewelhouse Pvt Ltd</span>
                </div>
              </div>
            </div>
          );
        })()}

        {activeTab === 'price' && (
          isSetProduct && setPieces.length > 0 ? (
            <div className="pdp-details-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              {/* Grand Total Set Summary Card */}
              <div className="pdp-detail-group" style={{ gridColumn: '1 / -1', background: 'linear-gradient(135deg, #FAF7F2, #FFF)', border: '2px solid #A98E73' }}>
                <div className="pdp-detail-group-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#5d463c' }}>
                  <span>✦ Complete Jewellery Set Total Price Breakup ({setPieces.length} Pieces)</span>
                  <span style={{ fontSize: '16px', fontWeight: 800, color: '#5d463c' }}>
                    {formatPrice(pricingDetails.price || product.price)}
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginTop: '6px' }}>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Included Pieces</span>
                    <span className="pdp-detail-val">{setPieces.map(p => p.name || p.item_type).join(', ')}</span>
                  </div>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Combined Gold Value</span>
                    <span className="pdp-detail-val">
                      {formatPrice(setPieces.reduce((sum, p) => sum + (p.gold_cost || (p.price_breakup?.gold_cost) || 0), 0) || pricingDetails.goldCost)}
                    </span>
                  </div>
                  {pricingDetails.diamondCost > 0 && (
                    <div className="pdp-detail-row">
                      <span className="pdp-detail-key">Combined Diamond Value</span>
                      <span className="pdp-detail-val">
                        {formatPrice(setPieces.reduce((sum, p) => sum + (p.diamond_cost || (p.price_breakup?.diamond_cost) || 0), 0) || pricingDetails.diamondCost)}
                      </span>
                    </div>
                  )}
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Total Making Charges</span>
                    <span className="pdp-detail-val">
                      {formatPrice(setPieces.reduce((sum, p) => sum + (p.making_charges || (p.price_breakup?.making_charges) || 0), 0) || pricingDetails.makingCharges)}
                    </span>
                  </div>
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Total Taxes (GST 3%)</span>
                    <span className="pdp-detail-val">
                      {formatPrice(setPieces.reduce((sum, p) => sum + (p.gst || (p.price_breakup?.gst) || 0), 0) || pricingDetails.gst)}
                    </span>
                  </div>
                </div>
                <div className="pdp-detail-row" style={{ borderTop: '2px solid #5d463c', paddingTop: 12, marginTop: 8 }}>
                  <span className="pdp-detail-key" style={{ fontWeight: 800, color: '#231535', fontSize: '15px' }}>
                    Grand Total Set Price
                  </span>
                  <span className="pdp-detail-val" style={{ fontWeight: 800, color: '#5d463c', fontSize: '16px' }}>
                    {formatPrice(pricingDetails.price || product.price)}
                  </span>
                </div>
              </div>

              {/* Section-Wise Individual Price Breakdown Cards */}
              {setPieces.map((item, idx) => {
                const b = item.price_breakup || item;
                const itemPrice = item.total_price || item.calculated_price || b.total || 0;
                const goldCost = item.gold_cost !== undefined ? item.gold_cost : (b.gold_cost || 0);
                const diamondCost = item.diamond_cost !== undefined ? item.diamond_cost : (b.diamond_cost || 0);
                const solCost = (item.solitaire_cost || b.solitaire_cost || 0) + (item.gemstone_cost || b.gemstone_cost || 0) + (item.color_stone_cost || b.color_stone_cost || 0);
                const mc = item.making_charges !== undefined ? item.making_charges : (b.making_charges || 0);
                const gst = item.gst !== undefined ? item.gst : (b.gst || 0);

                return (
                  <div key={item.id || idx} className="pdp-detail-group" style={{ border: '1px solid #e8e2d8' }}>
                    <div className="pdp-detail-group-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, color: '#2C2520' }}>
                        #{idx + 1} {item.name || item.item_type}
                      </span>
                      <span style={{ fontWeight: 700, color: '#5d463c', fontSize: '14px' }}>
                        {formatPrice(itemPrice)}
                      </span>
                    </div>

                    <div className="pdp-detail-row">
                      <span className="pdp-detail-key">Gold Value ({item.karat || selectedKarat || '14K'})</span>
                      <span className="pdp-detail-val">{formatPrice(goldCost)}</span>
                    </div>

                    {item.includeDiamond !== false && (diamondCost > 0 || (item.diamond_weight || 0) > 0) && (
                      <div className="pdp-detail-row">
                        <span className="pdp-detail-key">Diamond Value ({item.diamond_weight || 0} ct)</span>
                        <span className="pdp-detail-val">{formatPrice(diamondCost)}</span>
                      </div>
                    )}

                    {solCost > 0 && (
                      <div className="pdp-detail-row">
                        <span className="pdp-detail-key">Solitaire & Gemstones</span>
                        <span className="pdp-detail-val">{formatPrice(solCost)}</span>
                      </div>
                    )}

                    <div className="pdp-detail-row">
                      <span className="pdp-detail-key">Making Charges</span>
                      <span className="pdp-detail-val">{formatPrice(mc)}</span>
                    </div>

                    <div className="pdp-detail-row">
                      <span className="pdp-detail-key">GST / Taxes (3%)</span>
                      <span className="pdp-detail-val">{formatPrice(gst)}</span>
                    </div>

                    <div className="pdp-detail-row" style={{ borderTop: '1px solid #f0edf5', paddingTop: 10, marginTop: 4 }}>
                      <span className="pdp-detail-key" style={{ fontWeight: 700, color: '#231535' }}>
                        {item.name || item.item_type} Total
                      </span>
                      <span className="pdp-detail-val" style={{ fontWeight: 700, color: '#5d463c' }}>
                        {formatPrice(itemPrice)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="pdp-details-grid">
              <div className="pdp-detail-group">
                <div className="pdp-detail-group-title">
                  {isCoinProduct ? `${coinMetal} Coin Price Breakup` : 'Price Breakup'}
                </div>
                <div className="pdp-detail-row">
                  <span className="pdp-detail-key">
                    {isCoinProduct ? `${coinMetal} Metal Value` : 'Gold Value'}
                  </span>
                  <span className="pdp-detail-val">
                    {formatPrice(isCoinProduct ? (product?.price_breakup?.base_price ?? product?.basePrice ?? pricingDetails.goldCost) : pricingDetails.goldCost)}
                  </span>
                </div>
                {!isCoinProduct && !isPlainGold && pricingDetails.diamondCost > 0 && (
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Diamond Value</span>
                    <span className="pdp-detail-val">{formatPrice(pricingDetails.diamondCost)}</span>
                  </div>
                )}
                {!isCoinProduct && (pricingDetails.solitaireCost > 0 || hasSolitaire) && (
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Solitaire Value</span>
                    <span className="pdp-detail-val">{formatPrice(pricingDetails.solitaireCost)}</span>
                  </div>
                )}
                {!isCoinProduct && pricingDetails.gemstoneCost > 0 && (
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Gemstone Value</span>
                    <span className="pdp-detail-val">{formatPrice(pricingDetails.gemstoneCost)}</span>
                  </div>
                )}
                {!isCoinProduct && pricingDetails.colorStoneCost > 0 && (
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Color Stone Value</span>
                    <span className="pdp-detail-val">{formatPrice(pricingDetails.colorStoneCost)}</span>
                  </div>
                )}
                <div className="pdp-detail-row">
                  <span className="pdp-detail-key">Making Charges</span>
                  <span className="pdp-detail-val">
                    {formatPrice(isCoinProduct ? (product?.price_breakup?.making_charges ?? product?.making_charges ?? pricingDetails.makingCharges) : pricingDetails.makingCharges)}
                  </span>
                </div>
                {(pricingDetails.gst > 0 || (isCoinProduct && (product?.price_breakup?.gst > 0 || product?.gst_amount > 0))) && (
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">
                      {isCoinProduct && (product?.gst_percent !== undefined || product?.price_breakup?.gst_percent !== undefined)
                        ? `GST / Taxes (${product?.gst_percent ?? product?.price_breakup?.gst_percent}%)`
                        : 'GST / Taxes (3%)'}
                    </span>
                    <span className="pdp-detail-val">
                      {formatPrice(isCoinProduct ? (product?.price_breakup?.gst ?? product?.gst_amount ?? pricingDetails.gst) : pricingDetails.gst)}
                    </span>
                  </div>
                )}
                {isCoinProduct && (product?.price_breakup?.discount > 0 || product?.discount > 0) && (
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">
                      Discount {product?.discount_percent ? `(${product.discount_percent}%)` : ''}
                    </span>
                    <span className="pdp-detail-val" style={{ color: '#2e7d32', fontWeight: 600 }}>
                      - {formatPrice(product?.price_breakup?.discount || product?.discount)}
                    </span>
                  </div>
                )}
                <div className="pdp-detail-row" style={{ borderTop: '1px solid #f0edf5', paddingTop: 10, marginTop: 4 }}>
                  <span className="pdp-detail-key" style={{ fontWeight: 700, color: '#231535' }}>Total</span>
                  <span className="pdp-detail-val" style={{ fontWeight: 700, color: '#5d463c' }}>
                    {formatPrice(isCoinProduct ? (product?.price_breakup?.calculated_total ?? pricingDetails.price ?? product?.price) : (pricingDetails.price || product?.price))}
                  </span>
                </div>
              </div>
            </div>
          )
        )}

        {activeTab === 'weight' && (() => {
          if (isSetProduct && setPieces.length > 0) {
            const totalGross = setPieces.reduce((sum, p) => sum + Number(p.product_weight || p.gross_weight || 0), 0);
            const totalGold = setPieces.reduce((sum, p) => sum + Number(p.net_gold_weight || p.gold_weight || p.product_weight || 0), 0);
            const totalDiamonds = setPieces.reduce((sum, p) => sum + Number(p.diamond_weight || 0), 0);

            return (
              <div className="pdp-details-grid animate-in fade-in duration-300" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                {/* Total Set Weight Summary Card */}
                <div className="pdp-detail-group" style={{ gridColumn: '1 / -1', background: 'linear-gradient(135deg, #FAF7F2, #FFF)', border: '1.5px solid #E5DCCE' }}>
                  <div className="pdp-detail-group-title" style={{ color: '#5d463c' }}>
                    ✦ Complete Jewellery Set Weight Summary
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginTop: '6px' }}>
                    <div className="pdp-detail-row">
                      <span className="pdp-detail-key">Total Set Gross Weight</span>
                      <span className="pdp-detail-val">{totalGross.toFixed(3)} g</span>
                    </div>
                    <div className="pdp-detail-row">
                      <span className="pdp-detail-key">Total Gold Weight</span>
                      <span className="pdp-detail-val">{totalGold.toFixed(3)} g</span>
                    </div>
                    {totalDiamonds > 0 && (
                      <div className="pdp-detail-row">
                        <span className="pdp-detail-key">Total Diamond Carats</span>
                        <span className="pdp-detail-val">{totalDiamonds.toFixed(2)} ct</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Individual Piece Weight Cards */}
                {setPieces.map((item, idx) => (
                  <div key={item.id || idx} className="pdp-detail-group" style={{ border: '1px solid #EAE5E0' }}>
                    <div className="pdp-detail-group-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, color: '#2C2520' }}>
                        #{idx + 1} {item.name || item.item_type}
                      </span>
                      <span style={{ fontSize: '11px', color: '#5d463c', fontWeight: 600 }}>
                        {item.karat || selectedKarat || '14K'}
                      </span>
                    </div>

                    <div className="pdp-detail-row">
                      <span className="pdp-detail-key">Gross Weight</span>
                      <span className="pdp-detail-val">{Number(item.product_weight || item.gross_weight || 0).toFixed(3)} g</span>
                    </div>

                    <div className="pdp-detail-row">
                      <span className="pdp-detail-key">Gold / Metal Weight</span>
                      <span className="pdp-detail-val">{Number(item.net_gold_weight || item.gold_weight || item.product_weight || 0).toFixed(3)} g</span>
                    </div>

                    {item.includeDiamond !== false && Number(item.diamond_weight || 0) > 0 && (
                      <div className="pdp-detail-row">
                        <span className="pdp-detail-key">Diamond Weight</span>
                        <span className="pdp-detail-val">{Number(item.diamond_weight).toFixed(2)} ct</span>
                      </div>
                    )}

                    {item.includeGemstone && Number(item.gemstone_weight || 0) > 0 && (
                      <div className="pdp-detail-row">
                        <span className="pdp-detail-key">Gemstone Weight</span>
                        <span className="pdp-detail-val">{Number(item.gemstone_weight).toFixed(2)} ct</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            );
          }

          const diamondW_ct = isPlainGold ? 0 : (product.diamond_weight || 0);
          const diamondW_g = diamondW_ct * 0.2;

          const solitaireW_ct = product.solitaires_weight || product.solitaire_weight || 0;
          const solitaireW_g = solitaireW_ct * 0.2;

          const gemstoneW_ct = product.gemstone_weight || 0;
          const gemstoneW_g = gemstoneW_ct * 0.2;

          const colorStoneW_ct = product.color_stone_weight || 0;
          const colorStoneW_g = colorStoneW_ct * 0.2;

          const rawGrossW = Number(product.product_weight || product.gross_weight || product.weight || product.gold_weight || 0);
          const rawNetGoldW = Number(product.gold_weight || 0);
          const nonMetalW_g2 = diamondW_g + solitaireW_g + gemstoneW_g + colorStoneW_g;

          const grossW = isCoinProduct
            ? coinWeight
            : ((pricingDetails.grossWeight && pricingDetails.grossWeight > 0)
                ? pricingDetails.grossWeight
                : rawGrossW);

          let goldW = isCoinProduct
            ? coinWeight
            : (pricingDetails.goldWeight && pricingDetails.goldWeight > 0)
                ? pricingDetails.goldWeight
                : (rawNetGoldW > 0 && Math.abs(rawNetGoldW - rawGrossW) > 0.001)
                    ? rawNetGoldW
                    : (isPlainGold ? (rawNetGoldW > 0 ? rawNetGoldW : grossW) : Math.max(0, grossW - nonMetalW_g2));

          if (!isCoinProduct && grossW > 0) {
            if (nonMetalW_g2 > 0 && Math.abs(grossW - goldW) < 0.001) {
              goldW = Math.max(0, grossW - nonMetalW_g2);
            } else if (!pricingDetails.goldWeight && rawNetGoldW > 0 && rawGrossW > 0 && rawGrossW > rawNetGoldW && Math.abs(grossW - goldW) < 0.001) {
              goldW = grossW - (rawGrossW - rawNetGoldW);
            }
          }
          const netW = goldW;

          return (
            <div className="pdp-details-grid animate-in fade-in duration-300">
              <div className="pdp-detail-group">
                <div className="pdp-detail-group-title text-[#231535]">
                  {isCoinProduct ? `${coinMetal} Coin Weight Summary` : 'Weight Breakup'}
                </div>

                <div className="pdp-detail-row">
                  <span className="pdp-detail-key">Gross Weight</span>
                  <span className="pdp-detail-val">{(isCoinProduct ? coinWeight : grossW).toFixed(3)} g</span>
                </div>

                <div className="pdp-detail-row">
                  <span className="pdp-detail-key">{isCoinProduct ? `${coinMetal} Weight` : 'Gold Weight'}</span>
                  <span className="pdp-detail-val">{(isCoinProduct ? coinWeight : goldW).toFixed(3)} g</span>
                </div>

                {!isCoinProduct && diamondW_ct > 0 && (
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Diamond Weight</span>
                    <span className="pdp-detail-val">{diamondW_ct.toFixed(2)} ct</span>
                  </div>
                )}

                {!isCoinProduct && solitaireW_ct > 0 && (
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Solitaire Weight</span>
                    <span className="pdp-detail-val">{solitaireW_ct.toFixed(2)} ct</span>
                  </div>
                )}

                {!isCoinProduct && gemstoneW_ct > 0 && (
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Gemstone Weight</span>
                    <span className="pdp-detail-val">{gemstoneW_ct.toFixed(2)} ct</span>
                  </div>
                )}

                {!isCoinProduct && colorStoneW_ct > 0 && (
                  <div className="pdp-detail-row">
                    <span className="pdp-detail-key">Color Stone Weight</span>
                    <span className="pdp-detail-val">{colorStoneW_ct.toFixed(2)} ct</span>
                  </div>
                )}

                <div className="pdp-detail-row" style={{ borderTop: '1px solid #f0edf5', paddingTop: 10, marginTop: 4 }}>
                  <span className="pdp-detail-key" style={{ fontWeight: 700, color: '#231535' }}>Net Weight</span>
                  <span className="pdp-detail-val" style={{ fontWeight: 700, color: '#5d463c' }}>{netW.toFixed(3)} g</span>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Certification Strip */}
        <div className="pdp-cert-strip">
          <div className="pdp-cert-item">
            <div className="pdp-cert-icon">
              <Award size={26} style={{ color: '#A98E73' }} />
            </div>
            <div className="pdp-cert-name">BIS*</div>
            <div className="pdp-cert-sub">Hallmarked Jewellery</div>
          </div>
          <div className="pdp-cert-item">
            <div className="pdp-cert-icon">
              <ShieldCheck size={26} style={{ color: '#A98E73' }} />
            </div>
            <div className="pdp-cert-name">100% certified by zoniraz</div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      <div className="pdp-related-section">
        <div className="pdp-related-inner">
          <h2 className="pdp-related-title">You Might Also Like</h2>
          <div className="pdp-related-grid">
            {relatedProducts.map(p => {
              const activeImgIndex = relatedCardImageIndexes[p.id] || 0;
              return (
                <div
                  key={p.id}
                  className="pdp-related-card"
                  onClick={() => {
                    window.history.pushState(null, '', `/product/${p.product_slug || p.slug || p.id}`);
                    window.dispatchEvent(new Event('popstate'));
                  }}
                >
                  <div className="pdp-related-img-wrapper">
                    <img
                      src={(p.images && p.images.length > 0) ? p.images[activeImgIndex] : p.image}
                      alt={p.name}
                      className="pdp-related-img"
                      loading="lazy"
                      decoding="async"
                      width="280"
                      height="280"
                    />

                    {p.images && p.images.length > 1 && (
                      <div className="card-arrow-overlay" onClick={e => e.stopPropagation()}>
                        <button
                          className="card-slider-arrow"
                          onClick={(e) => prevRelatedCardImage(e, p.id, p.images.length)}
                          aria-label="Previous image"
                        >
                          ‹
                        </button>
                        <button
                          className="card-slider-arrow"
                          onClick={(e) => nextRelatedCardImage(e, p.id, p.images.length)}
                          aria-label="Next image"
                        >
                          ›
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="pdp-related-info">
                    <div className="pdp-related-name">{p.name}</div>
                    <div className="pdp-related-prices">
                      <span className="pdp-related-price">{formatPrice(p.price || 0)}</span>
                      {Number(p.originalPrice || 0) > Number(p.price || 0) && (
                        <span className="pdp-related-old-price">{formatPrice(p.originalPrice || 0)}</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Try at Home Modal */}
      {tryHomeOpen && (
        <div className="pdp-modal-overlay" onClick={() => setTryHomeOpen(false)}>
          <div className="pdp-modal-box" onClick={e => e.stopPropagation()}>
            <button className="pdp-modal-close" onClick={() => setTryHomeOpen(false)}>
              <X size={20} />
            </button>
            <h3 className="pdp-modal-title">Book Free Try at Home</h3>
            <p className="pdp-modal-sub">
              Try <strong>{product.name}</strong> in the comfort of your home — absolutely free!
            </p>
            {trySuccess ? (
              <div className="pdp-modal-success">
                🎉 Appointment Booked! Our executive will contact you shortly to confirm.
              </div>
            ) : (
              <form onSubmit={handleTrySubmit}>
                <label className="pdp-modal-label">Full Name</label>
                <input
                  type="text"
                  className="pdp-modal-input"
                  required
                  value={tryForm.name}
                  onChange={e => setTryForm(p => ({ ...p, name: e.target.value }))}
                />
                <label className="pdp-modal-label">Phone Number</label>
                <input
                  type="tel"
                  className="pdp-modal-input"
                  placeholder="10-digit mobile number"
                  pattern="[0-9]{10}"
                  required
                  value={tryForm.phone}
                  onChange={e => setTryForm(p => ({ ...p, phone: e.target.value.replace(/\D/g, '') }))}
                />
                <label className="pdp-modal-label">Preferred Date</label>
                <input
                  type="date"
                  className="pdp-modal-input"
                  required
                  value={tryForm.date}
                  onChange={e => setTryForm(p => ({ ...p, date: e.target.value }))}
                />
                <button type="submit" className="pdp-modal-submit">Confirm Appointment</button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Video Call Modal */}
      {videoOpen && (
        <div className="pdp-modal-overlay" onClick={() => setVideoOpen(false)}>
          <div className="pdp-modal-box" style={{ maxWidth: 500 }} onClick={e => e.stopPropagation()}>
            <button className="pdp-modal-close" onClick={() => setVideoOpen(false)}>
              <X size={20} />
            </button>
            <h3 className="pdp-modal-title">Live Video Consultation</h3>
            <p className="pdp-modal-sub">Connect with our designer at the showroom to see this piece live!</p>
            <div className="pdp-video-screen">
              {!callConnected ? (
                <div style={{ textAlign: 'center', color: '#fff' }}>
                  <div className="pdp-spinner" style={{ margin: '0 auto 12px' }} />
                  <p style={{ fontSize: 13 }}>Connecting to showroom advisor...</p>
                </div>
              ) : (
                <video
                  className="pdp-video-feed"
                  src="https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c054ba20ef413c2f925f2066fa2eb967&profile_id=139&oauth2_token_id=57447761"
                  autoPlay loop muted playsInline preload="metadata"
                >
                  <track kind="captions" src="/empty.vtt" srcLang="en" label="English" default />
                </video>
              )}
            </div>
            <div className="pdp-call-controls">
              <button className="pdp-ctrl-btn" style={{ background: '#5c4b6e', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => alert('Muted')} aria-label="Mute microphone">
                <Mic size={18} />
              </button>
              <button className="pdp-ctrl-btn" style={{ background: '#f44336', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setVideoOpen(false)} aria-label="End video call">
                <PhoneOff size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sizing Video Modal */}
      {sizingVideoOpen && (
        <div className="pdp-modal-overlay" onClick={() => setSizingVideoOpen(false)}>
          <div
            className="pdp-modal-box"
            style={{
              width: '1470px',
              maxWidth: '95vw',
              height: '1000px',
              maxHeight: '90vh',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              boxSizing: 'border-box'
            }}
            onClick={e => e.stopPropagation()}
          >
            <button className="pdp-modal-close" onClick={() => setSizingVideoOpen(false)} aria-label="Close modal">✕</button>
            <h3 className="pdp-modal-title" style={{ marginBottom: 12 }}>
              {isRing ? 'How to Measure Your Ring Size' : 'How to Measure Your Bangle Size'}
            </h3>
            <div style={{ flex: 1, position: 'relative', width: '100%', borderRadius: 8, overflow: 'hidden', backgroundColor: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <video
                key={isRing ? 'ring-video' : 'bangle-video'}
                src={isRing ? ringVideo : banglesVideo}
                autoPlay
                loop
                controls
                playsInline
                preload="metadata"
                style={{ width: '100%', height: '100%', display: 'block', objectFit: 'contain' }}
              >
                <track kind="captions" src="/empty.vtt" srcLang="en" label="English" default />
              </video>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
