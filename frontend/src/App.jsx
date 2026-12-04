import React, { useContext, lazy, Suspense } from 'react';
import { API_BASE_URL, getUploadsUrl } from './config';
import { cachedFetch } from './utils/apiCache';
import Header from './components/Header';
import Hero from './components/Hero';
import ShopByCollection from './components/ShopByCollection';
import FindPerfectMatch from './components/FindPerfectMatch';
import TrendingNow from './components/TrendingNow';
import ZonirazWorld from './components/ZonirazWorld';
import NewArrivals from './components/NewArrivals';
import CuratedForYou from './components/CuratedForYou';
import ZonirazAssurance from './components/ZonirazAssurance';
import GoldExchange from './components/GoldExchange';
import ExchangeProgram from './components/ExchangeProgram';
import ZonirazExperience from './components/ZonirazExperience';
import TestimonialSection from './components/TestimonialSection';
import BottomRibbon from './components/BottomRibbon';
import Footer from './components/Footer';
import CategoryPage from './components/CategoryPage';

// Resilient lazy loader: If a dynamic chunk 404s after a new build deployment, automatically refresh once to fetch the latest version
function lazyWithRetry(componentImport) {
  return lazy(async () => {
    const pageHasBeenForceRefreshed = window.sessionStorage.getItem('chunk_retry_refreshed');
    try {
      const component = await componentImport();
      window.sessionStorage.removeItem('chunk_retry_refreshed');
      return component;
    } catch (error) {
      if (!pageHasBeenForceRefreshed) {
        console.warn('[ChunkLoader] Dynamic module failed to load (version update detected). Auto-reloading to fetch latest version...', error);
        window.sessionStorage.setItem('chunk_retry_refreshed', 'true');
        window.location.reload();
        return new Promise(() => {}); // hold promise while reload takes place
      }
      throw error;
    }
  });
}

class ChunkErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('App ErrorBoundary caught error:', error, info);
    const isChunkLoadError = 
      error?.message?.includes('dynamically imported module') ||
      error?.message?.includes('Loading chunk') ||
      error?.name === 'ChunkLoadError';

    if (isChunkLoadError) {
      const hasReloaded = window.sessionStorage.getItem('chunk_boundary_reloaded');
      if (!hasReloaded) {
        window.sessionStorage.setItem('chunk_boundary_reloaded', 'true');
        window.location.reload();
      }
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', color: '#634d40', fontFamily: 'Inter, sans-serif' }}>
          <p style={{ fontSize: '15px', fontWeight: '500' }}>Loading latest version...</p>
          <button 
            onClick={() => { window.sessionStorage.removeItem('chunk_boundary_reloaded'); window.location.reload(); }}
            style={{ padding: '8px 24px', backgroundColor: '#c8a359', color: '#fff', border: 'none', borderRadius: '20px', cursor: 'pointer', fontWeight: '600' }}
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Step 7 — Code-splitting heavy page sections with auto-retry resilience
const WishlistPage = lazyWithRetry(() => import('./components/WishlistPage'));
const CartPage = lazyWithRetry(() => import('./components/CartPage'));
const ProductDetailPage = lazyWithRetry(() => import('./components/ProductDetailPage'));
const ContactPage = lazyWithRetry(() => import('./components/ContactPage'));
const BlogPage = lazyWithRetry(() => import('./components/BlogPage'));
const BlogDetailPage = lazyWithRetry(() => import('./components/BlogDetailPage'));
const AboutPage = lazyWithRetry(() => import('./components/AboutPage'));
const DeliveryPage = lazyWithRetry(() => import('./components/DeliveryPage'));
const UserDashboard = lazyWithRetry(() => import('./components/UserDashboard'));
const CheckoutPage = lazyWithRetry(() => import('./components/CheckoutPage'));
const AllCollectionsPage = lazyWithRetry(() => import('./components/AllCollectionsPage'));
const FranchisePage = lazyWithRetry(() => import('./components/FranchisePage'));
const TermsPage = lazyWithRetry(() => import('./components/TermsPage'));
const PrivacyPage = lazyWithRetry(() => import('./components/PrivacyPage'));
const SellGoldPage = lazyWithRetry(() => import('./components/SellGoldPage'));
const BuyGoldPage = lazyWithRetry(() => import('./components/BuyGoldPage'));
const GoldMinePage = lazyWithRetry(() => import('./components/GoldMinePage'));
const LooseStonesPage = lazyWithRetry(() => import('./components/LooseStonesPage'));
const ZonirazAlwarPage = lazyWithRetry(() => import('./components/ZonirazAlwarPage'));
const FAQPage = lazyWithRetry(() => import('./components/FAQPage'));
const ExportPage = lazyWithRetry(() => import('./components/ExportPage'));
import { AuthProvider, AuthContext } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { VideoCallProvider } from './context/VideoCallContext';
import { CurrencyProvider } from './context/CurrencyContext';
import AuthModal from './components/AuthModal';
import VideoCallModal from './components/VideoCallModal';
import AdminVideoPanel from './components/AdminVideoPanel';
import { products } from './data/products';

const hashToCategoryMap = {
  // Rings
  'rings': 'rings',
  'all-rings': 'rings',
  'couple-rings': 'rings',
  'engagement': 'rings',
  'dailywear': 'rings',
  'cocktail': 'rings',
  'promise-rings': 'rings',
  'bridal-collection': 'rings',
  'everyday-wear': 'rings',
  'office-wear': 'rings',
  'solitaire-dream': 'rings',
  'heritage-gold': 'rings',
  'bridal': 'rings',
  'everyday': 'rings',
  'office': 'rings',
  'solitaire': 'rings',
  'heritage': 'rings',
  'earrings': 'rings',
  'bracelets': 'rings',
  'solitaires': 'rings',
  'mangalsutras': 'rings',
  'necklaces': 'rings',
  'collections': 'rings',
  'pendants': 'rings',
  'nose-pins': 'rings',
  'mangalsutra': 'rings',
  'bangles': 'rings',
  'auspicious': 'rings',
  'gifting': 'rings',
  'origami': 'rings',
  'women': 'rings',
  'men': 'rings',
  'kids': 'rings',
  'women-jewellery': 'rings',
  'womens-jewellery': 'rings',
  'women-jewelry': 'rings',
  'womens-jewelry': 'rings',
  'men-jewellery': 'rings',
  'mens-jewellery': 'rings',
  'men-jewelry': 'rings',
  'mens-jewelry': 'rings',
  'kids-jewellery': 'rings',
  'kid-jewellery': 'rings',
  'kids-jewelry': 'rings',
  'kid-jewelry': 'rings'
};

const getKeywordsForView = (currentView, queryParams, categoryName) => {
  const cat = String(categoryName || '').toLowerCase().trim();
  const params = queryParams || {};
  const metal = params.metal || '';
  const stone = params.stone || '';
  const style = params.style || '';
  const occasion = params.occasion || '';
  const gender = params.gender || '';
  const tag = params.tag || '';
  const collection = params.collection || '';
  const tab = params.tab || '';

  if (currentView === 'rings' && (cat.includes('earring') || queryParams.category === 'earrings') && metal === 'gold') {
    return {
      url: "https://zoniraz.com/products?category=earrings&metal=gold",
      primary: "Buy women Earrings online in Alwar",
      secondary: ["earrings gold price in alwar","daily use earrings online in alwar","best gold earrings online alwar"],
      lsi: ["diamond earrings for wife alwar","22k gold earrings online alwar","18k gold earrings alwar","modern earrings for girls alwar","gold earrings for bride price alwar"]
    };
  }
  if (currentView === 'rings' && (cat.includes('ring') || queryParams.category === 'rings') && metal === 'gold') {
    return {
      url: "https://zoniraz.com/products?category=rings&metal=gold",
      primary: "Buy gold rings online in Alwar",
      secondary: ["rose gold engagement rings alwar","women's gold fashion rings alwar","gold price ring woman alwar"],
      lsi: ["ladies gold anguthi alwar","ladies gold ring diamond alwar","22k gold rings for women alwar"]
    };
  }
  if (currentView === 'rings' && (cat.includes('ring') || queryParams.category === 'rings') && metal === 'gold' && occasion === 'engagement') {
    return {
      url: "https://zoniraz.com/products?category=rings&metal=gold&occasion=engagement",
      primary: "Buy Gold Engagement Rings Online in Alwar",
      secondary: ["14k gold ring engagement alwar","14kt white gold engagement ring alwar","gold engagement ring alwar"],
      lsi: ["buy gold engagement ring online alwar","luxury diamond engagement rings alwar"]
    };
  }
  if (currentView === 'rings' && (cat.includes('pendant') || queryParams.category === 'pendants') && metal === 'gold') {
    return {
      url: "https://zoniraz.com/products?category=pendants&metal=gold",
      primary: "Buy gold pendant necklaces in Alwar",
      secondary: ["18k gold pendant necklace alwar","custom gold necklace pendant alwar"],
      lsi: ["gold pendant online alwar","customised gold pendant alwar"]
    };
  }
  if (currentView === 'rings' && (cat.includes('nose-pi') || queryParams.category === 'nose-pin') && metal === 'gold') {
    return {
      url: "https://zoniraz.com/products?category=nose-pin&metal=gold",
      primary: "Buy gold nose pins online in Alwar",
      secondary: ["small gold nose pin price alwar","gold nose pin without stone alwar"],
      lsi: ["real gold nose pin price alwar","gold nose pin alwar"]
    };
  }
  if (currentView === 'rings' && (cat.includes('earring') || queryParams.category === 'earrings') && stone === 'diamond') {
    return {
      url: "https://zoniraz.com/products?category=earrings&stone=diamond",
      primary: "Buy Diamond Earrings online in Alwar",
      secondary: ["diamond earrings on sale alwar","diamond wedding earrings for bride alwar"],
      lsi: ["latest diamond earrings designs alwar","modern diamond earrings designs alwar"]
    };
  }
  if (currentView === 'rings' && (cat.includes('pendant') || queryParams.category === 'pendants') && stone === 'diamond') {
    return {
      url: "https://zoniraz.com/products?category=pendants&stone=diamond",
      primary: "Buy diamond pendants online in Alwar",
      secondary: ["small diamond initial necklace alwar","gold and diamond necklace women's alwar"],
      lsi: ["custom diamond name necklace alwar","diamond pendant set alwar"]
    };
  }
  if (currentView === 'rings' && (cat.includes('ring') || queryParams.category === 'rings') && stone === 'diamond') {
    return {
      url: "https://zoniraz.com/products?category=rings&stone=diamond",
      primary: "Buy Diamond Rings online in Alwar",
      secondary: ["lab grown diamond engagement rings alwar","diamond ring design for female alwar"],
      lsi: ["best lab created diamond rings alwar","diamond engagement rings alwar"]
    };
  }
  if (currentView === 'rings' && (cat.includes('earring') || queryParams.category === 'earrings') && style === 'drops') {
    return {
      url: "https://zoniraz.com/products?category=earrings&style=drops",
      primary: "Buy gold dangle earrings online in Alwar",
      secondary: ["gold dangle earrings alwar"],
      lsi: ["18k white gold drop earrings alwar"]
    };
  }
  if (currentView === 'rings' && (cat.includes('earring') || queryParams.category === 'earrings') && style === 'studs') {
    return {
      url: "https://zoniraz.com/products?category=earrings&style=studs",
      primary: "Buy gold stud earrings online in Alwar",
      secondary: ["14k white gold stud earrings alwar"],
      lsi: ["ladies gold stud earrings alwar"]
    };
  }
  if (currentView === 'rings' && (cat.includes('earring') || queryParams.category === 'earrings') && style === 'hoops') {
    return {
      url: "https://zoniraz.com/products?category=earrings&style=hoops",
      primary: "Buy gold hoop earrings online in Alwar",
      secondary: ["ladies gold hoop earrings alwar"],
      lsi: ["womens gold hoop earrings small alwar"]
    };
  }
  if (currentView === 'rings' && (cat.includes('ring') || queryParams.category === 'rings') && stone === 'diamond' && occasion === 'engagement') {
    return {
      url: "https://zoniraz.com/products?category=rings&stone=diamond&occasion=engagement",
      primary: "Buy diamond engagement rings in Alwar",
      secondary: ["yellow diamond engagement rings alwar"],
      lsi: ["custom unique engagement rings alwar"]
    };
  }
  if (currentView === 'rings' && (cat.includes('ring') || queryParams.category === 'rings') && gender === 'men') {
    return {
      url: "https://zoniraz.com/products?category=rings&gender=men",
      primary: "Buy mens gold rings online in Alwar",
      secondary: ["mens 10k gold rings alwar"],
      lsi: ["gents gold ring designs in alwar"]
    };
  }
  if (currentView === 'rings' && (cat.includes('ring') || queryParams.category === 'rings') && occasion === 'engagement') {
    return {
      url: "https://zoniraz.com/products?category=rings&occasion=engagement",
      primary: "Buy engagement rings online in Alwar",
      secondary: ["oval cut engagement rings alwar"],
      lsi: ["engagement ring store alwar"]
    };
  }
  if (currentView === 'rings' && (cat.includes('ring') || queryParams.category === 'rings') && metal === 'gold' && occasion === 'engagement') {
    return {
      url: "https://zoniraz.com/products?category=rings&metal=gold&occasion=engagement",
      primary: "Buy Gold Engagement Rings Online in Alwar",
      secondary: ["14k white gold engagement ring alwar"],
      lsi: ["custom rose gold engagement rings alwar"]
    };
  }
  if (currentView === 'rings' && (cat.includes('ring') || queryParams.category === 'rings') && tag === 'office-wear') {
    return {
      url: "https://zoniraz.com/products?tag=office-wear&category=rings",
      primary: "Buy daily wear finger rings in Alwar",
      secondary: ["daily use gold finger ring alwar"],
      lsi: ["simple gold ring for daily use alwar"]
    };
  }
  if (currentView === 'rings' && collection === 'bridal') {
    return {
      url: "https://zoniraz.com/products?collection=bridal",
      primary: "Buy bridal engagement rings online in Alwar",
      secondary: ["custom made engagement rings alwar"],
      lsi: ["book jewellery appointment alwar"]
    };
  }
  if (currentView === 'gold-mine') {
    return {
      url: "https://zoniraz.com/plans/gold-mine",
      primary: "Gold savings scheme online in Alwar",
      secondary: ["gold installment scheme alwar","gold monthly savings plan alwar"],
      lsi: ["gold savings plan Alwar","systematic gold investment plan alwar"]
    };
  }
  if (currentView === 'sell-gold') {
    return {
      url: "https://zoniraz.com/explore-exchange",
      primary: "Old gold exchange in Alwar",
      secondary: ["old gold calculator alwar","gold valuation alwar"],
      lsi: ["sell old gold in alwar","gold purity testing alwar"]
    };
  }
  if (currentView === 'franchise') {
    return {
      url: "https://zoniraz.com/franchise",
      primary: "Jewellery franchise in Alwar",
      secondary: ["jewellery showroom franchise alwar"],
      lsi: ["jewellery business franchise alwar"]
    };
  }
  if (currentView === 'export') {
    return {
      url: "https://zoniraz.com/export",
      primary: "Global jewellery export in Alwar India",
      secondary: ["international gold jewellery export","diamond jewellery exporter india"],
      lsi: ["b2b jewellery manufacturer exporter","custom jewellery OEM exporter"]
    };
  }
  if (currentView === 'contact') {
    return {
      url: "https://zoniraz.com/contact",
      primary: "Contact jewellery store in Alwar",
      secondary: ["jewellery showroom in alwar"],
      lsi: ["visit jewellery showroom alwar"]
    };
  }
  if (currentView === 'zoniraz-alwar') {
    return {
      url: "https://zoniraz.com/zoniraz-alwar",
      primary: "Zoniraz Jewellery Store in Alwar",
      secondary: ["best jewellery shop in alwar", "gold jewellery in alwar", "diamond jewellery in alwar"],
      lsi: ["top jewellery brands in alwar", "bis hallmarked gold alwar"]
    };
  }
  if (currentView === 'about') {
    return {
      url: "https://zoniraz.com/about",
      primary: "Luxury jewellery brand in Alwar",
      secondary: ["bis hallmarked jewellery alwar","certified diamond jewellery alwar"],
      lsi: ["trusted jewellery showroom alwar"]
    };
  }
  if (currentView === 'delivery' && tab === 'giftcards') {
    return {
      url: "https://zoniraz.com/gift-cards",
      primary: "Jewellery e gift cards in Alwar",
      secondary: ["digital jewellery gift cards alwar"],
      lsi: ["purchase jewellery gift card alwar"]
    };
  }
  if (currentView === 'delivery' && tab === 'international') {
    return {
      url: "https://zoniraz.com/help?tab=international",
      primary: "International jewellery shipping in Alwar",
      secondary: ["worldwide jewellery delivery alwar"],
      lsi: ["secure overseas jewellery delivery alwar"]
    };
  }
  if (currentView === 'delivery' && tab === 'delivery') {
    return {
      url: "https://zoniraz.com/help?tab=delivery",
      primary: "Track order delivery and shopping in Alwar",
      secondary: ["order tracking alwar"],
      lsi: []
    };
  }

  return {
    url: 'https://zoniraz.com/',
    primary: 'Best diamond jewellery in Alwar',
    secondary: ['bis hallmarked jewellery alwar', 'certified diamond jewellery online alwar'],
    lsi: ['designer diamond jewellery alwar', 'luxury bridal jewellery alwar']
  };
};

const CATEGORY_SEO_METADATA = {
  rings: {
    canonicalSlug: 'rings',
    title: 'Luxury Rings | Gold & Diamond Rings Online in Alwar | Zoniraz',
    description: 'Shop handcrafted gold and diamond rings in Alwar at Zoniraz. Explore engagement rings, wedding bands, solitaire rings, and daily wear designs.'
  },
  earrings: {
    canonicalSlug: 'earrings',
    title: 'Diamond & Gold Earrings Online in Alwar | Zoniraz',
    description: 'Discover stunning gold and diamond earrings in Alwar at Zoniraz. Browse studs, hoops, jhumkis, and drops crafted for every occasion.'
  },
  pendants: {
    canonicalSlug: 'pendants',
    title: 'Gold & Diamond Pendants Online in Alwar | Zoniraz',
    description: 'Explore designer gold and diamond pendants in Alwar at Zoniraz. From classic solitaires to custom name pendants, find your perfect piece.'
  },
  necklaces: {
    canonicalSlug: 'necklaces',
    title: 'Gold & Diamond Necklaces Online in Alwar | Zoniraz',
    description: 'Shop timeless gold, diamond, and bridal necklaces in Alwar at Zoniraz. Handcrafted luxury designs with certified gemstones and BIS hallmark.'
  },
  bangles: {
    canonicalSlug: 'bangles',
    title: 'Gold & Diamond Bangles Online in Alwar | Zoniraz',
    description: 'Buy elegant gold and diamond bangles in Alwar at Zoniraz. Browse traditional bridal kadas, lightweight daily wear bangles, and luxury cuffs.'
  },
  bracelets: {
    canonicalSlug: 'bracelets',
    title: 'Designer Gold & Diamond Bracelets Online in Alwar | Zoniraz',
    description: 'Discover fine diamond tennis bracelets, charm bracelets, and gold chain bracelets in Alwar at Zoniraz. Modern designs at transparent prices.'
  },
  mangalsutras: {
    canonicalSlug: 'mangalsutras',
    title: 'Modern Diamond & Gold Mangalsutras in Alwar | Zoniraz',
    description: 'Explore contemporary and traditional diamond mangalsutras in Alwar at Zoniraz. Authentic black bead sacred designs crafted in 14K & 18K gold.'
  },
  'nose-pins': {
    canonicalSlug: 'nose-pins',
    title: 'Gold & Diamond Nose Pins Online in Alwar | Zoniraz',
    description: 'Shop sparkling diamond nose pins and gold nose rings in Alwar at Zoniraz. Lightweight, comfortable, and certified fine jewellery designs.'
  },
  solitaires: {
    canonicalSlug: 'solitaires',
    title: 'Certified Solitaire Diamond Jewellery in Alwar | Zoniraz',
    description: 'Experience radiant certified solitaire diamonds in Alwar at Zoniraz. Handcrafted solitaire engagement rings, pendants, and stud earrings.'
  },
  'gold-coins': {
    canonicalSlug: 'gold-coins',
    title: '24K 999 Purity Gold Coins in Alwar | Zoniraz',
    description: 'Buy 24K pure gold coins with tamper-proof certicard packaging in Alwar at Zoniraz. Ideal for auspicious gifting, Dhanteras, and gold investment.'
  },
  'silver-coin': {
    canonicalSlug: 'silver-coin',
    title: '999 Pure Silver Coins in Alwar | Zoniraz',
    description: 'Buy certified 999 pure fine silver coins in Alwar at Zoniraz. Ideal for auspicious gifting, Dhanteras, Diwali, and silver investment.'
  },
  'silver-coins': {
    canonicalSlug: 'silver-coin',
    title: '999 Pure Silver Coins in Alwar | Zoniraz',
    description: 'Buy certified 999 pure fine silver coins in Alwar at Zoniraz. Ideal for auspicious gifting, Dhanteras, Diwali, and silver investment.'
  },
  coins: {
    canonicalSlug: 'coins',
    title: 'Gold & Pure Silver Coins in Alwar | Zoniraz',
    description: 'Explore 24K pure gold and 999 fine silver coins with tamper-proof certicard packaging in Alwar at Zoniraz.'
  },
  'women-jewellery': {
    canonicalSlug: 'women-jewellery',
    title: "Women's Jewellery Online in Alwar | Gold & Diamond Designs | Zoniraz",
    description: "Explore curated women's fine jewellery in Alwar at Zoniraz. Browse diamond rings, gold necklaces, earrings, bangles and bridal sets crafted with perfection."
  },
  'men-jewellery': {
    canonicalSlug: 'men-jewellery',
    title: "Men's Jewellery Online in Alwar | Rings, Chains & Kada | Zoniraz",
    description: "Shop premium men's jewellery in Alwar at Zoniraz. Discover bold gold rings, diamond studs, chains, and designer kadas for men."
  },
  'kids-jewellery': {
    canonicalSlug: 'kids-jewellery',
    title: "Kids Jewellery Online in Alwar | Gold & Diamond Jewellery | Zoniraz",
    description: "Buy delicate and safe kids jewellery in Alwar at Zoniraz. Explore cute pendants, lightweight earrings, and adjustable bangles for children."
  }
};

const STATIC_PAGE_SEO = {
  about: {
    url: 'https://zoniraz.com/about',
    title: 'About Zoniraz | Luxury Diamond & Gold Jewellery Heritage in Alwar',
    description: 'Learn about Zoniraz Jewels, Alwar premier luxury jewellery destination. Discover our heritage of craftsmanship, certified diamonds, and hallmarked gold.',
    robots: 'index, follow'
  },
  contact: {
    url: 'https://zoniraz.com/contact',
    title: 'Contact Zoniraz | Fine Jewellery Showroom in Alwar',
    description: 'Get in touch with Zoniraz Jewel House in Alwar. Visit our showroom at Tilak Market or contact our jewellery experts for custom consultations.',
    robots: 'index, follow'
  },
  'zoniraz-alwar': {
    url: 'https://zoniraz.com/zoniraz-alwar',
    title: 'Zoniraz Jewellery Store in Alwar | Best Gold & Diamond Shop',
    description: 'Visit the official Zoniraz Jewel House showroom in Alwar, Rajasthan. 100% BIS hallmarked gold, certified natural diamonds, and transparent old gold exchange.',
    robots: 'index, follow'
  },
  franchise: {
    url: 'https://zoniraz.com/franchise',
    title: 'Jewellery Franchise Opportunity | Partner with Zoniraz in Alwar',
    description: 'Join Zoniraz as a retail jewellery franchise partner. Explore high-growth business opportunities in fine gold, diamond, and lifestyle jewellery.',
    robots: 'index, follow'
  },
  export: {
    url: 'https://zoniraz.com/export',
    title: 'Global Jewellery Export & B2B Manufacturing | Zoniraz Jewels',
    description: 'Zoniraz fine gold and diamond jewellery export division. BIS hallmarked gold, IGI/GIA certified natural diamonds, custom OEM B2B manufacturing, and insured global delivery.',
    robots: 'index, follow'
  },
  'sell-gold': {
    url: 'https://zoniraz.com/explore-exchange',
    title: 'Old Gold Exchange & Valuation in Alwar | Best Value at Zoniraz',
    description: 'Exchange your old gold jewellery with 100% computerized karatmeter purity testing in Alwar at Zoniraz. Get instant fair market valuation.',
    robots: 'index, follow'
  },
  'buy-gold': {
    url: 'https://zoniraz.com/buy-gold',
    title: 'Buy 24K Digital & Physical Gold Online in Alwar | Zoniraz',
    description: 'Invest in 24K pure gold with Zoniraz. Start with digital gold savings or purchase hallmarked gold coins with secure insured delivery.',
    robots: 'index, follow'
  },
  'gold-mine': {
    url: 'https://zoniraz.com/gold-mine',
    title: '10+1 Monthly Gold Savings Scheme in Alwar | Zoniraz Gold Mine',
    description: 'Enroll in the Zoniraz 10+1 Gold Mine savings plan. Pay for 10 months and get a bonus contribution on the 11th month towards your jewellery purchase.',
    robots: 'index, follow'
  },
  'loose-stones': {
    url: 'https://zoniraz.com/loose-stones',
    title: 'Certified Loose Diamonds & Solitaires in Alwar | Zoniraz',
    description: 'Buy GIA and IGI certified natural loose diamonds and precious gemstones in Alwar. Custom design your dream ring or pendant with Zoniraz.',
    robots: 'index, follow'
  },
  'all-collections': {
    url: 'https://zoniraz.com/all-collections',
    title: 'Explore Designer Jewellery Collections in Alwar | Zoniraz',
    description: 'Browse curated fine jewellery collections by Zoniraz. Discover bridal masterpieces, everyday minimalist styles, and heritage gold creations.',
    robots: 'index, follow'
  },
  delivery: {
    url: 'https://zoniraz.com/delivery',
    title: 'Delivery, Shipping & Return Information | Zoniraz',
    description: 'Learn about our 100% insured delivery, secure shipping options, 15-day return policy, and payment methods at Zoniraz.',
    robots: 'index, follow'
  },
  blog: {
    url: 'https://zoniraz.com/blog',
    title: 'Jewellery Guides, Trends & Buying Advice Blog | Zoniraz',
    description: 'Stay inspired with the latest jewellery trends, diamond buying guides, gold investment tips, and bridal fashion advice from Zoniraz.',
    robots: 'index, follow'
  },
  privacy: {
    url: 'https://zoniraz.com/privacy',
    title: 'Privacy Policy | Zoniraz Jewels',
    description: 'Read the privacy policy of Zoniraz Jewels. Learn how we safeguard your personal data, transactions, and browsing information.',
    robots: 'index, follow'
  },
  terms: {
    url: 'https://zoniraz.com/terms',
    title: 'Terms & Conditions | Zoniraz Jewels',
    description: 'Terms of service, purchasing policies, warranties, and conditions for shopping at Zoniraz Jewels.',
    robots: 'index, follow'
  },
  faq: {
    url: 'https://zoniraz.com/faq',
    title: 'Frequently Asked Questions (FAQ) | Zoniraz Jewels',
    description: 'Find answers to frequently asked questions about Zoniraz jewellery collections, bridal jewellery in Alwar, international delivery, and franchise opportunities.',
    robots: 'index, follow'
  },
  cart: {
    url: 'https://zoniraz.com/cart',
    title: 'Shopping Bag | Zoniraz',
    description: 'Review your selected luxury jewellery pieces in your Zoniraz shopping bag.',
    robots: 'noindex, nofollow'
  },
  checkout: {
    url: 'https://zoniraz.com/checkout',
    title: 'Secure Checkout | Zoniraz',
    description: 'Complete your luxury jewellery order securely with Zoniraz.',
    robots: 'noindex, nofollow'
  },
  wishlist: {
    url: 'https://zoniraz.com/wishlist',
    title: 'My Wishlist | Zoniraz',
    description: 'View and manage your saved jewellery pieces at Zoniraz.',
    robots: 'noindex, nofollow'
  },
  profile: {
    url: 'https://zoniraz.com/profile',
    title: 'My Account & Ledger | Zoniraz',
    description: 'Manage your Zoniraz profile, orders, addresses, and 10+1 Gold Mine wallet.',
    robots: 'noindex, nofollow'
  }
};

function safeDecodeSlug(str) {
  const s = String(str || '').split('?')[0].replace(/\/+$/, '').trim();
  try {
    return decodeURIComponent(s).trim();
  } catch {
    return s;
  }
}

function normalizeProductSlug(str) {
  return safeDecodeSlug(str)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function matchesProductSlugOrId(p, target) {
  if (!p || !target) return false;
  const decodedTarget = safeDecodeSlug(target).toLowerCase();
  const normTarget = normalizeProductSlug(target);
  const pId = String(p.id || p._id || p.product_id || p.productId || '').toLowerCase();
  const pSlug = String(p.product_slug || p.slug || '').toLowerCase();
  const pNormSlug = normalizeProductSlug(p.product_slug || p.slug || '');
  return pId === decodedTarget || pSlug === decodedTarget || (normTarget && pNormSlug === normTarget);
}

function getInitialRouteState() {
  if (typeof window === 'undefined') {
    return { view: 'home', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  }

  const path = (window.location.pathname || '').toLowerCase();
  const searchParams = new URLSearchParams(window.location.search || '');

  if (path.startsWith('/product-') || path.startsWith('/product/')) {
    const rawSlug = path.startsWith('/product-') ? path.replace('/product-', '') : path.replace('/product/', '');
    const slug = safeDecodeSlug(rawSlug);
    if (!slug || slug.toLowerCase().startsWith('getproduct')) {
      return { view: 'not-found', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
    }
    return { view: 'product', productId: slug, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  }

  if (path === '/wishlist') return { view: 'wishlist', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/cart') return { view: 'cart', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/profile' || path.startsWith('/profile/')) return { view: 'profile', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/checkout') return { view: 'checkout', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/contact') return { view: 'contact', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/blog' || path === '/blogs') return { view: 'blog', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path.startsWith('/blog/') || path.startsWith('/blogs/')) {
    const slug = path.replace(/^\/blogs?\//, '').split('?')[0].trim();
    return { view: 'blog', productId: null, categoryName: 'Rings', blogSlug: slug || null, helpCategory: 'delivery' };
  }
  if (path === '/about') return { view: 'about', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/zoniraz-alwar' || path === '/zoniraz-alwar/') return { view: 'zoniraz-alwar', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/franchise') return { view: 'franchise', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/export' || path === '/exports' || path === '/jewellery-export' || path === '/global-export') return { view: 'export', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/sell-gold' || path === '/exchange' || path === '/explore-exchange' || path === '/old-gold-exchange') return { view: 'sell-gold', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/buy-gold') return { view: 'buy-gold', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/gold-mine' || path === '/plans/gold-mine') return { view: 'gold-mine', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/loose-stones' || path === '/buy-loose-stones' || path === '/loose-diamonds') return { view: 'loose-stones', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/delivery' || path === '/shipping' || path === '/payment' || path === '/returns' || path === '/giftcards') return { view: 'delivery', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/terms') return { view: 'terms', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/privacy') return { view: 'privacy', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/faq' || path === '/faqs' || path === '/f-and-q' || path === '/f&q') return { view: 'faq', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/admin-call') return { view: 'admin-call', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/all-collections') return { view: 'all-collections', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
  if (path === '/women' || path === '/women-jewellery' || path === '/womens-jewellery' || path === '/women-jewelry' || path === '/womens-jewelry') {
    return { view: 'rings', productId: null, categoryName: "Women's Jewellery", blogSlug: null, helpCategory: 'delivery' };
  }
  if (path === '/men' || path === '/mens' || path === '/men-jewellery' || path === '/mens-jewellery' || path === '/men-jewelry' || path === '/mens-jewelry') {
    return { view: 'rings', productId: null, categoryName: "Men's Jewellery", blogSlug: null, helpCategory: 'delivery' };
  }
  if (path === '/kids' || path === '/kid' || path === '/kids-jewellery' || path === '/kid-jewellery' || path === '/kids-jewelry' || path === '/kid-jewelry') {
    return { view: 'rings', productId: null, categoryName: "Kids Jewellery", blogSlug: null, helpCategory: 'delivery' };
  }

  if (searchParams.has('gender')) {
    const g = (searchParams.get('gender') || '').toLowerCase();
    if (g === 'women' || g === 'female' || g === 'femail') {
      return { view: 'rings', productId: null, categoryName: "Women's Jewellery", blogSlug: null, helpCategory: 'delivery' };
    }
    if (g === 'men' || g === 'male' || g === 'mail') {
      return { view: 'rings', productId: null, categoryName: "Men's Jewellery", blogSlug: null, helpCategory: 'delivery' };
    }
    if (g === 'kids' || g === 'kid' || g === 'child') {
      return { view: 'rings', productId: null, categoryName: "Kids Jewellery", blogSlug: null, helpCategory: 'delivery' };
    }
  }

  if (path !== '/' && path !== '/index.html') {
    const routeOnly = path.substring(1);
    const cleanPathSegment = routeOnly.replace(/[^a-z0-9]/g, '');
    const knownCategories = [
      "Rings", "Bracelets & Bangles", "Bracelets", "Brooches", "Chains", "Chain", "Bangles", "Anklets", 
      "Necklaces", "Pendants", "Pendant", "Mangalsutras", "Mangalsutra", "Nose Pins", "Nose pin", "Earrings", 
      "Gold Coins", "Solitaires", "Solitaire", "Coins", "Zodiac", "Men's Jewellery", "Women's Jewellery", "Kids Jewellery",
      "Jewellery Set", "Jewellery Sets", "Jewelry Set"
    ];
    let matchedCategory = knownCategories.find(cat => 
      cat.toLowerCase().replace(/[^a-z0-9]/g, '') === cleanPathSegment ||
      cat.toLowerCase().replace(/[^a-z0-9]/g, '') === cleanPathSegment + 's' ||
      cat.toLowerCase().replace(/[^a-z0-9]/g, '') === cleanPathSegment + 'es'
    );
    if (matchedCategory) {
      return { view: 'rings', productId: null, categoryName: matchedCategory, blogSlug: null, helpCategory: 'delivery' };
    }
  }

  if (searchParams.has('category')) {
    const cat = searchParams.get('category');
    const knownCategories = [
      "Rings", "Bracelets & Bangles", "Bracelets", "Brooches", "Chains", "Bangles", "Anklets", 
      "Necklaces", "Pendants", "Mangalsutras", "Nose Pins", "Earrings", 
      "Gold Coins", "Solitaires", "Coins", "Men's Jewellery", "Women's Jewellery", "Kids Jewellery",
      "Jewellery Set", "Jewellery Sets", "Jewelry Set"
    ];
    const matched = knownCategories.find(k => k.toLowerCase() === (cat || '').toLowerCase());
    if (matched) {
      return { view: 'rings', productId: null, categoryName: matched, blogSlug: null, helpCategory: 'delivery' };
    }
  }

  return { view: 'home', productId: null, categoryName: 'Rings', blogSlug: null, helpCategory: 'delivery' };
}

const mapImgUrl = (url, name) => {
  if (!url) return 'https://placehold.co/600x600?text=' + encodeURIComponent(name);
  return getUploadsUrl(url);
};

export const formatAppProduct = (p, pricingMap = {}) => {
  if (!p) return null;
  const id = p._id || p.product_id;
  const name = p.product_title || p.name || 'Jewellery Item';
  const price = (pricingMap && (pricingMap[p._id] || pricingMap[p.product_id])) || Number(p.price) || Number(p.basePrice) || 0;
  const discount = Number(p.discount) || 0;

  // Get category name
  const category = p.product_category || p.category || 'Rings';

  // Get subcategory (style / tag fallback)
  let subcategory = p.product_subcategory || p.productSubCategory || p.subcategory || '';
  if (!subcategory && p.specs && p.specs.style) {
    subcategory = p.specs.style;
  }
  if (!subcategory && p.tags && Array.isArray(p.tags)) {
    const excludedTags = ['rings', 'ring', 'earrings', 'earring', 'pendants', 'pendant', 'necklaces', 'necklace', 'bracelets', 'bracelet', 'bangles', 'bangle', 'women', 'men', 'kids', 'diamond', 'gold', 'silver', 'platinum'];
    const subTag = p.tags.find(t => !excludedTags.includes(t.toLowerCase()));
    if (subTag) subcategory = subTag;
  }

  // Get gender
  let genderList = [];
  const rawGender = p.gender || p.productgender || p.product_gender || p.target_audience || (p.specs && p.specs.gender) || '';
  if (rawGender) {
    const gLower = String(rawGender).toLowerCase().trim();
    genderList.push(gLower);
    if (gLower.includes('femail') || gLower.includes('female') || gLower.includes('women') || gLower.includes('woman') || gLower.includes('fem')) {
      genderList.push('women', 'female', 'femail');
    }
    if ((gLower.includes('mail') || gLower.includes('male') || gLower.includes('men') || gLower.includes('man')) && !gLower.includes('femail') && !gLower.includes('female')) {
      genderList.push('men', 'male', 'mail');
    }
    if (gLower.includes('kide') || gLower.includes('kids') || gLower.includes('kid') || gLower.includes('child')) {
      genderList.push('kids', 'kide');
    }
  }
  if (p.tags && Array.isArray(p.tags)) {
    if (p.tags.includes('women') || p.tags.includes('femail') || p.tags.includes('female')) genderList.push('women', 'female', 'femail');
    if (p.tags.includes('men') || p.tags.includes('mail') || p.tags.includes('male')) genderList.push('men', 'male', 'mail');
    if (p.tags.includes('kids') || p.tags.includes('kide')) genderList.push('kids', 'kide');
  }
  const titleLower = String(p.product_title || p.name || '').toLowerCase();
  const pCatLower = String(p.product_category || p.category || '').toLowerCase();
  if (titleLower.includes('women') || titleLower.includes('femail') || titleLower.includes('female') || pCatLower.includes('women')) genderList.push('women', 'female', 'femail');
  if ((titleLower.includes("men's") || titleLower.includes('mens') || titleLower.includes('mail') || pCatLower.includes('men')) && !titleLower.includes('femail')) genderList.push('men', 'male', 'mail');
  if (titleLower.includes('kids') || titleLower.includes('kide') || titleLower.includes('child') || pCatLower.includes('kids')) genderList.push('kids', 'kide');
  if (genderList.length === 0) {
    genderList.push('women', 'female', 'femail');
  }
  const gender = [...new Set(genderList.map(s => s.toLowerCase()))].join(', ');

  // Images
  let images = [];
  if (p.gallery) {
    let parsed = p.gallery;
    if (typeof p.gallery === 'string') {
      try {
        parsed = JSON.parse(p.gallery);
      } catch (e) {
        parsed = p.gallery.split(',').map(s => s.trim());
      }
    }
    if (Array.isArray(parsed)) {
      images = parsed;
    } else if (typeof parsed === 'object' && parsed !== null) {
      const yellowKeys = ['2', 'yellow', 'yellow gold', 'yellow-gold'];
      const yellowGoldImages = [];
      yellowKeys.forEach(k => {
        const val = parsed[k];
        if (Array.isArray(val)) yellowGoldImages.push(...val);
        else if (typeof val === 'string') yellowGoldImages.push(val);
      });
      const otherImages = [];
      Object.keys(parsed).forEach(key => {
        if (!yellowKeys.includes(key)) {
          const val = parsed[key];
          if (Array.isArray(val)) otherImages.push(...val);
          else if (typeof val === 'string') otherImages.push(val);
        }
      });
      images = [...yellowGoldImages, ...otherImages];
    }
  } else if (p.images) {
    if (Array.isArray(p.images)) images = p.images;
    else if (typeof p.images === 'string') images = p.images.split(',').map(s => s.trim());
  }
  if (images.length === 0 && p.image) {
    images = [p.image];
  }

  const clientImages = images.map(url => mapImgUrl(url, name));
  if (clientImages.length === 0) {
    clientImages.push(mapImgUrl('', name));
  }

  const size = p.size_id || (p.specs && p.specs.size) || 'Free Size';
  const pTypeLower = String(p.product_type || '').toLowerCase().trim();
  const isCoin = Boolean(p.is_coin || pTypeLower === 'coin' || String(p.category || p.product_category || '').toLowerCase().includes('coin'));

  let matList = [];
  if (isCoin) {
    const cMetal = String(p.metal_type || p.coin_type || (titleLower.includes('silver') ? 'Silver' : 'Gold'));
    const cPurity = p.purity || (cMetal.toLowerCase().includes('silver') ? '999 Fine Silver' : '24K (999)');
    matList = [`${cPurity} Pure ${cMetal}`];
  } else {
    if (p.material) matList.push(p.material);
    if (p.product_type) matList.push(p.product_type);
    if (p.stoneType) matList.push(p.stoneType);
    if (p.defaultMetal) matList.push(p.defaultMetal);
    if (p.metal_type) matList.push(String(p.metal_type));
    if (p.specs) {
      if (p.specs.metal) matList.push(p.specs.metal);
      if (p.specs.stoneType) matList.push(p.specs.stoneType);
    }
    if (p.tags && Array.isArray(p.tags)) {
      if (p.tags.includes('diamond')) matList.push('diamond');
      if (p.tags.includes('gold')) matList.push('gold');
      if (p.tags.includes('platinum')) matList.push('platinum');
      if (p.tags.includes('gemstone') || p.tags.includes('gemstones')) matList.push('gemstone');
      if (p.tags.includes('rose gold') || p.tags.includes('rose-gold')) matList.push('rose gold');
      if (p.tags.includes('yellow gold') || p.tags.includes('yellow-gold')) matList.push('yellow gold');
      if (p.tags.includes('white gold') || p.tags.includes('white-gold')) matList.push('white gold');
    }
    const isPG = pTypeLower === 'gold' || pTypeLower.includes('plain gold') || pTypeLower.includes('plan gold');
    if (Number(p.gold_weight) > 0 || isPG) matList.push('gold');
    if (!isPG && (Number(p.diamond_weight) > 0 || Number(p.diamond_count) > 0 || p.diamond_quality)) matList.push('diamond');
    if (Number(p.gemstone_weight) > 0 || Number(p.noof_gem) > 0 || p.color_stone || Number(p.gemstone_price) > 0) matList.push('gemstone');
    if (!isPG && (Number(p.solitaires_weight) > 0 || Number(p.solitaire_weight) > 0 || Number(p.solitaires_price) > 0 || p.solitaires_quality)) matList.push('diamond');
    if (titleLower.includes('gold')) matList.push('gold');
    if (!isPG && titleLower.includes('diamond')) matList.push('diamond');
    if (titleLower.includes('platinum')) matList.push('platinum');
    if (titleLower.includes('gemstone') || titleLower.includes('ruby') || titleLower.includes('emerald') || titleLower.includes('sapphire') || titleLower.includes('topaz') || titleLower.includes('pearl')) matList.push('gemstone');
  }

  const material = [...new Set(matList.map(s => String(s).toLowerCase()))].join(', ');
  const weight = p.product_weight || p.gold_weight || p.baseWeight || 0;
  const fastDelivery = p.feature === '1';
  const latest = p.sessional === '1';
  const storePickup = p.topselling === '1';

  return {
    ...p,
    id,
    productId: p.product_id || String(id),
    name,
    price,
    originalPrice: price + discount,
    image: clientImages[0],
    images: clientImages,
    size,
    material,
    category,
    weight,
    fastDelivery,
    latest,
    storePickup,
    tryAtHome: true,
    subcategory,
    gender,
    diamond_weight: p.diamond_weight,
    noof_gem: p.noof_gem,
    diamond_count: p.diamond_count,
    width: p.width,
    height: p.height,
    gold_weight: p.gold_weight,
    gemstone_weight: p.gemstone_weight,
    gemstone_price: p.gemstone_price,
    making_charges: p.making_charges,
    solitaires_price: p.solitaires_price,
    solitaire_weight: p.solitaire_weight || p.solitaires_weight || 0,
    solitaires_weight: p.solitaires_weight || p.solitaire_weight || 0,
    solitaires_quality: p.solitaires_quality,
    solitaire_price_ij_si: p.solitaire_price_ij_si,
    solitaire_price_gh_vs: p.solitaire_price_gh_vs,
    solitaire_price_ef_vvs: p.solitaire_price_ef_vvs,
    solitaire_price_fg_si: p.solitaire_price_fg_si,
    solitaire_setting: p.solitaire_setting || p.solitaires_setting || 'Prong Setting',
    solitaires_setting: p.solitaires_setting || p.solitaire_setting || 'Prong Setting',
    product_code: p.product_code,
    gallery: p.gallery,
    slug: (p.product_slug || p.slug) ? normalizeProductSlug(p.product_slug || p.slug) : '',
    product_slug: (p.product_slug || p.slug) ? normalizeProductSlug(p.product_slug || p.slug) : ''
  };
};

function getInitialEmbeddedProduct() {
  if (typeof document !== 'undefined') {
    const el = document.getElementById('zoniraz-initial-product');
    if (el && el.textContent && el.textContent.trim()) {
      try {
        const raw = JSON.parse(el.textContent);
        if (raw && (raw.slug || raw.product_slug || raw.name)) {
          const item = {
            ...raw,
            id: raw.id || raw._id || raw.product_id || raw.sku || raw.slug,
            product_id: raw.product_id || raw.id || raw._id || raw.sku || raw.slug,
            product_slug: raw.product_slug || raw.slug,
            product_title: raw.product_title || raw.name,
            product_category: raw.product_category || raw.category
          };
          return formatAppProduct(item);
        }
      } catch (e) {
        console.error('Failed to parse initial embedded product', e);
      }
    }
  }
  return null;
}

function AppContent() {
  const { isAuthModalOpen, setIsAuthModalOpen } = useContext(AuthContext);
  const initialRoute = React.useMemo(() => getInitialRouteState(), []);
  const initialEmbeddedProduct = React.useMemo(() => getInitialEmbeddedProduct(), []);
  const [currentView, setCurrentView] = React.useState(initialRoute.view);
  const [wishlist, setWishlist] = React.useState(() => {
    try {
      const saved = localStorage.getItem('zoniraj_wishlist');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [cart, setCart] = React.useState(() => {
    try {
      const saved = localStorage.getItem('zoniraj_cart');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [selectedProductId, setSelectedProductId] = React.useState(() => {
    if (initialEmbeddedProduct && (initialEmbeddedProduct.slug || initialEmbeddedProduct.product_slug)) {
      return initialEmbeddedProduct.slug || initialEmbeddedProduct.product_slug;
    }
    return initialRoute.productId;
  });
  const [helpCategory, setHelpCategory] = React.useState(initialRoute.helpCategory);
  const [selectedCategoryName, setSelectedCategoryName] = React.useState(initialRoute.categoryName);
  const [termsTab, setTermsTab] = React.useState('terms');
  const [selectedBlogSlug, setSelectedBlogSlug] = React.useState(initialRoute.blogSlug);

  const [allProducts, setAllProducts] = React.useState(() => {
    try {
      const cached = sessionStorage.getItem('zoniraz_cached_products');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return [];
  });
  const [isProductsLoading, setIsProductsLoading] = React.useState(() => {
    try {
      const cached = sessionStorage.getItem('zoniraz_cached_products');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return false;
      }
    } catch (e) {}
    return true;
  });

  const [fastProduct, setFastProduct] = React.useState(initialEmbeddedProduct);
  const [isFastProductLoading, setIsFastProductLoading] = React.useState(false);

  // Fast single-product lookup on direct URL navigation to /product/:slug
  React.useEffect(() => {
    if (currentView === 'product' && selectedProductId) {
      const slugOrId = safeDecodeSlug(selectedProductId);
      const catalog = allProducts.length > 0 ? allProducts : products;
      const exists = catalog.find(p => matchesProductSlugOrId(p, slugOrId));
      if (!exists && (!fastProduct || !matchesProductSlugOrId(fastProduct, slugOrId))) {
        setIsFastProductLoading(true);
        const lookupSlug = /[\s|]/.test(slugOrId) ? normalizeProductSlug(slugOrId) : slugOrId;
        fetch(`${API_BASE_URL}/api/products/${encodeURIComponent(lookupSlug)}`)
          .then(res => res.ok ? res.json() : null)
          .then(json => {
            if (json && json.success && json.data) {
              const mapped = formatAppProduct(json.data);
              setFastProduct(mapped);
            }
          })
          .catch(() => {})
          .finally(() => {
            setIsFastProductLoading(false);
          });
      }
    }
  }, [currentView, selectedProductId, allProducts]);

  // Gracefully clean up SSR prerender block once React client app is fully mounted
  React.useEffect(() => {
    const prerenderEl = document.getElementById('zoniraz-seo-prerender');
    if (prerenderEl) {
      prerenderEl.remove();
    }
  }, []);

  // Persist wishlist & cart to localStorage on every change
  React.useEffect(() => {
    localStorage.setItem('zoniraj_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  React.useEffect(() => {
    localStorage.setItem('zoniraj_cart', JSON.stringify(cart));
  }, [cart]);

  React.useEffect(() => {
    Promise.all([
      cachedFetch(`${API_BASE_URL}/api/admin/products`),
      cachedFetch(`${API_BASE_URL}/api/productBasePricing`).catch(() => null)
    ])
      .then(([resData, pricingData]) => {
        if (resData.success) {
          const pricingMap = {};
          if (pricingData && pricingData.success && Array.isArray(pricingData.data)) {
            pricingData.data.forEach(item => {
              const idKey = item._id || item.product_id;
              if (idKey) {
                pricingMap[idKey] = item.base_price_withGST;
              }
            });
          }

          const fullyMapped = (resData.data || []).map(p => formatAppProduct(p, pricingMap));
          setAllProducts(fullyMapped);
          try {
            sessionStorage.setItem('zoniraz_cached_products', JSON.stringify(fullyMapped));
          } catch (e) {}
          setIsProductsLoading(false);
        } else {
          setIsProductsLoading(false);
        }
      })
      .catch(err => {
        console.error('Error fetching all products:', err);
        setIsProductsLoading(false);
      });
  }, []);

  React.useEffect(() => {
    if (currentView === 'product' && selectedProductId && allProducts.length > 0) {
      const found = allProducts.find(p => 
        String(p.product_slug || p.slug || '').toLowerCase() === String(selectedProductId).toLowerCase() ||
        String(p.id).toLowerCase() === String(selectedProductId).toLowerCase()
      );
      if (found && String(found.id) !== String(selectedProductId)) {
        setSelectedProductId(found.id);
      }
    }
  }, [allProducts, selectedProductId, currentView]);

  React.useEffect(() => {
    const handleNavigation = (isPopState = false) => {
      // Support legacy hash landing by redirecting to clean paths
      if (window.location.hash) {
        const fullHash = window.location.hash.replace('#', '');
        const qIndex = fullHash.indexOf('?');
        const legacyHash = qIndex !== -1 ? fullHash.substring(0, qIndex) : fullHash;
        const hashSearch = qIndex !== -1 ? fullHash.substring(qIndex) : '';

        const subTabHashes = ['wallet', 'orders', 'addresses', 'profile', 'wallet-passbook'];
        if (legacyHash && !legacyHash.startsWith('my-') && !legacyHash.includes('=') && !subTabHashes.includes(legacyHash.toLowerCase())) {
          const cleanPath = (legacyHash.startsWith('/') ? legacyHash : '/' + legacyHash) + hashSearch;
          window.history.replaceState(null, '', cleanPath);
        }
      }

      const rawPath = window.location.pathname.toLowerCase();
      const path = (rawPath.length > 1 && rawPath.endsWith('/')) ? rawPath.slice(0, -1) : rawPath;
      const search = window.location.search;
      const searchParams = new URLSearchParams(search);

      const restoreOrScrollTop = () => {
        const currentPathKey = path + search;
        if (isPopState) {
          const savedPos = sessionStorage.getItem('scroll_pos_' + currentPathKey);
          if (savedPos !== null) {
            const targetY = parseInt(savedPos, 10);
            window.scrollTo({ top: targetY, behavior: 'instant' });
            setTimeout(() => window.scrollTo({ top: targetY, behavior: 'instant' }), 50);
            setTimeout(() => window.scrollTo({ top: targetY, behavior: 'instant' }), 150);
            return;
          }
        }
        window.scrollTo({ top: 0, behavior: 'instant' });
      };

      // Reset active selections
      setSelectedProductId(null);

      if (path.startsWith('/product-') || path.startsWith('/product/')) {
        const rawSlug = path.startsWith('/product-') ? path.replace('/product-', '') : path.replace('/product/', '');
        const slug = safeDecodeSlug(rawSlug);
        // Prevent internal/legacy API endpoints from generating soft-404 product pages
        if (!slug || slug.toLowerCase().startsWith('getproduct')) {
          setSelectedProductId(null);
          setCurrentView('not-found');
          restoreOrScrollTop();
          return;
        }
        const catalog = allProducts.length > 0 ? allProducts : products;
        const found = catalog.find(p => matchesProductSlugOrId(p, slug));
        if (found) {
          const correctSlug = found.product_slug || found.slug || found.id || found._id || found.product_id;
          const correctPath = `/product/${correctSlug}`;
          if (window.location.pathname !== correctPath) {
            window.history.replaceState(null, '', correctPath);
          }
          setSelectedProductId(found.id || found._id || found.product_id || correctSlug);
        } else {
          setSelectedProductId(slug);
        }
        setCurrentView('product');
        restoreOrScrollTop();
      } else if (path.startsWith('/profile/ten-plus-one-product')) {
        // Obsolete legacy 10+1 product scheme link: permanent SPA normalization to active /gold-mine
        window.history.replaceState(null, '', '/gold-mine');
        setCurrentView('gold-mine');
        restoreOrScrollTop();
      } else if (path.startsWith('/jewellery/')) {
        // Legacy URL pattern from previous store platform
        // E.g. /jewellery/nose-pins-all-jewellery/cecilia-nose-pin, /jewellery/gemstone-rings.html
        const rawSegments = path.replace('/jewellery/', '').split('/').filter(Boolean);
        const lastSegment = (rawSegments[rawSegments.length - 1] || '').replace(/\.html$/i, '').trim();
        const catalog = allProducts.length > 0 ? allProducts : products;
        const matchedProduct = catalog.find(p => 
          String(p.product_slug || p.slug || '').toLowerCase() === lastSegment.toLowerCase() ||
          String(p.name || p.product_title || '').toLowerCase().replace(/[^a-z0-9]/g, '-').includes(lastSegment.toLowerCase())
        );
        if (matchedProduct) {
          const cleanSlug = matchedProduct.product_slug || matchedProduct.slug || matchedProduct.id;
          window.history.replaceState(null, '', `/product/${cleanSlug}`);
          setSelectedProductId(matchedProduct.id || cleanSlug);
          setCurrentView('product');
          restoreOrScrollTop();
          return;
        }
        const knownCategories = [
          "Earrings", "Rings", "Bracelets", "Brooches", "Chains", "Bangles", "Anklets", 
          "Necklaces", "Pendants", "Mangalsutras", "Nose Pins", 
          "Gold Coins", "Solitaires", "Jewellery Set", "Jewellery Sets"
        ];
        const catMatch = knownCategories.find(c => {
          const cClean = c.toLowerCase().replace(/[^a-z0-9]/g, '');
          const isRing = cClean === 'ring' || cClean === 'rings';
          if (isRing && (lastSegment.includes('earring') || rawSegments.some(seg => seg.includes('earring')))) {
            return false;
          }
          return lastSegment.includes(cClean) || rawSegments.some(seg => seg.includes(cClean));
        });
        if (catMatch) {
          const cleanCatSlug = catMatch.toLowerCase().replace(/[^a-z0-9]/g, '-');
          window.history.replaceState(null, '', `/${cleanCatSlug}`);
          setSelectedCategoryName(catMatch);
          setCurrentView('rings');
          restoreOrScrollTop();
          return;
        }
        setCurrentView('not-found');
        restoreOrScrollTop();
      } else if (path.startsWith('/product-list/')) {
        // Legacy category URL pattern: /product-list/rings/plain-gold -> /rings
        const rawSegments = path.replace('/product-list/', '').split('/').filter(Boolean);
        const firstSegment = rawSegments[0] || '';
        const knownCategories = [
          "Rings", "Bracelets", "Brooches", "Chains", "Bangles", "Anklets", 
          "Necklaces", "Pendants", "Mangalsutras", "Nose Pins", "Earrings", 
          "Gold Coins", "Solitaires", "Jewellery Set", "Jewellery Sets"
        ];
        const catMatch = knownCategories.find(c => 
          c.toLowerCase().replace(/[^a-z0-9]/g, '') === firstSegment.replace(/[^a-z0-9]/g, '')
        );
        if (catMatch) {
          const cleanCatSlug = catMatch.toLowerCase().replace(/[^a-z0-9]/g, '-');
          window.history.replaceState(null, '', `/${cleanCatSlug}`);
          setSelectedCategoryName(catMatch);
          setCurrentView('rings');
          restoreOrScrollTop();
          return;
        }
        setCurrentView('not-found');
        restoreOrScrollTop();
      } else if (path === '/trending-now' || path === '/trending') {
        window.history.replaceState(null, '', '/rings');
        setSelectedCategoryName('Rings');
        setCurrentView('rings');
        restoreOrScrollTop();
      } else if (path === '/collections' || path === '/jewellery' || path === '/jewellery/') {
        window.history.replaceState(null, '', '/all-collections');
        setCurrentView('all-collections');
        restoreOrScrollTop();
      } else if (path === '/all-collections') {
        setCurrentView('all-collections');
        restoreOrScrollTop();
      } else if (
        path === '/office' || path === '/office-wear' ||
        path === '/bridal' || path === '/bridal-collection' ||
        path === '/everyday' || path === '/everyday-wear' ||
        path === '/solitaire-dream' ||
        path === '/heritage' || path === '/heritage-gold'
      ) {
        const subSlugMap = {
          '/office': 'office-wear',
          '/office-wear': 'office-wear',
          '/bridal': 'bridal',
          '/bridal-collection': 'bridal',
          '/everyday': 'everyday',
          '/everyday-wear': 'everyday',
          '/solitaire-dream': 'solitaire',
          '/heritage': 'heritage',
          '/heritage-gold': 'heritage'
        };
        const subSlug = subSlugMap[path] || 'office-wear';
        window.history.replaceState(null, '', `/rings?subcategory=${subSlug}`);
        setSelectedCategoryName('Rings');
        setCurrentView('rings');
        restoreOrScrollTop();
      } else if (path === '/wishlist') {
        setCurrentView('wishlist');
        restoreOrScrollTop();
      } else if (path === '/cart') {
        setCurrentView('cart');
        restoreOrScrollTop();
      } else if (path === '/profile' || path === '/wallet' || path === '/profile/wallet' || path.startsWith('/profile/')) {
        setCurrentView('profile');
        restoreOrScrollTop();
      } else if (path === '/checkout') {
        setCurrentView('checkout');
        restoreOrScrollTop();
      } else if (path === '/contact') {
        setCurrentView('contact');
        restoreOrScrollTop();
      } else if (path === '/blogs') {
        window.history.replaceState(null, '', '/blog');
        setSelectedBlogSlug(null);
        setCurrentView('blog');
        restoreOrScrollTop();
      } else if (path.startsWith('/blogs/')) {
        const slug = path.replace('/blogs/', '').split('?')[0].trim();
        window.history.replaceState(null, '', slug ? `/blog/${slug}` : '/blog');
        if (!slug) {
          setSelectedBlogSlug(null);
          setCurrentView('blog');
          restoreOrScrollTop();
          return;
        }
        setSelectedBlogSlug(slug);
        setCurrentView('blog');
        restoreOrScrollTop();
      } else if (path === '/blog') {
        setCurrentView('blog');
        setSelectedBlogSlug(null);
        restoreOrScrollTop();
      } else if (path.startsWith('/blog/')) {
        const slug = path.replace('/blog/', '').split('?')[0].trim();
        if (!slug) {
          setSelectedBlogSlug(null);
          setCurrentView('blog');
          restoreOrScrollTop();
          return;
        }
        setSelectedBlogSlug(slug);
        setCurrentView('blog');
        restoreOrScrollTop();
      } else if (path === '/about') {
        setCurrentView('about');
        restoreOrScrollTop();
      } else if (path === '/zoniraz-alwar' || path === '/zoniraz-alwar/') {
        setCurrentView('zoniraz-alwar');
        restoreOrScrollTop();
      } else if (path === '/franchise') {
        setCurrentView('franchise');
        restoreOrScrollTop();
      } else if (path === '/export' || path === '/exports' || path === '/jewellery-export' || path === '/global-export') {
        setCurrentView('export');
        restoreOrScrollTop();
      } else if (path === '/explore-exchange' || path === '/old-gold-exchange' || path === '/sell-gold' || path === '/exchange') {
        setCurrentView('sell-gold');
        restoreOrScrollTop();
      } else if (path === '/buy-gold') {
        setCurrentView('buy-gold');
        restoreOrScrollTop();
      } else if (path === '/plans/gold-mine') {
        window.history.replaceState(null, '', '/gold-mine');
        setCurrentView('gold-mine');
        restoreOrScrollTop();
      } else if (path === '/gold-mine') {
        setCurrentView('gold-mine');
        restoreOrScrollTop();
      } else if (path === '/buy-loose-stones' || path === '/loose-diamonds') {
        window.history.replaceState(null, '', '/loose-stones');
        setCurrentView('loose-stones');
        restoreOrScrollTop();
      } else if (path === '/loose-stones') {
        setCurrentView('loose-stones');
        restoreOrScrollTop();
      } else if (path === '/custom-pendant' || path === '/custom-pendant-prototype' || path === '/custom-name-pendant') {
        window.history.replaceState(null, '', '/');
        setCurrentView('home');
        restoreOrScrollTop();
      } else if (path === '/shipping' || path === '/international-shipping' || path === '/payment' || path === '/returns' || path === '/giftcards') {
        window.history.replaceState(null, '', '/delivery');
        setHelpCategory('delivery');
        setCurrentView('delivery');
        restoreOrScrollTop();
      } else if (path === '/delivery') {
        setHelpCategory('delivery');
        setCurrentView('delivery');
        restoreOrScrollTop();
      } else if (path === '/terms') {
        setCurrentView('terms');
        restoreOrScrollTop();
      } else if (path === '/privacy') {
        setCurrentView('privacy');
        restoreOrScrollTop();
      } else if (path === '/faq' || path === '/faqs' || path === '/f-and-q' || path === '/f&q') {
        setCurrentView('faq');
        restoreOrScrollTop();
      } else if (path === '/admin-call') {
        setCurrentView('admin-call');
        restoreOrScrollTop();
      } else if (
        path === '/women' || path === '/women-jewellery' || path === '/womens-jewellery' ||
        path === '/women-jewelry' || path === '/womens-jewelry'
      ) {
        setSelectedCategoryName("Women's Jewellery");
        setCurrentView('rings');
        restoreOrScrollTop();
      } else if (
        path === '/men' || path === '/mens' || path === '/men-jewellery' ||
        path === '/mens-jewellery' || path === '/men-jewelry' || path === '/mens-jewelry'
      ) {
        setSelectedCategoryName("Men's Jewellery");
        setCurrentView('rings');
        restoreOrScrollTop();
      } else if (
        path === '/kids' || path === '/kid' || path === '/kids-jewellery' ||
        path === '/kid-jewellery' || path === '/kids-jewelry' || path === '/kid-jewelry'
      ) {
        setSelectedCategoryName("Kids Jewellery");
        setCurrentView('rings');
        restoreOrScrollTop();
      } else if (path !== '/' && path !== '/index.html') {
        // Match canonical and recognized categories
        const routeOnly = path.substring(1);
        const cleanPathSegment = routeOnly.replace(/[^a-z0-9]/g, '');
        const knownCategories = [
          "Rings", "Bracelets & Bangles", "Bracelets", "Brooches", "Chains", "Chain", "Bangles", "Anklets", 
          "Necklaces", "Pendants", "Pendant", "Mangalsutras", "Mangalsutra", "Nose Pins", "Nose pin", "Earrings", 
          "Gold Coins", "Gold Coin", "Silver Coins", "Silver Coin", "Coins", "Coin", "Solitaires", "Solitaire", 
          "Zodiac", "Men's Jewellery", "Women's Jewellery", "Kids Jewellery",
          "Jewellery Set", "Jewellery Sets", "Jewelry Set", "Gold Tikka", "NATH", "Nath"
        ];
        if (cleanPathSegment === 'women' || cleanPathSegment === 'womenjewellery' || cleanPathSegment === 'womensjewellery' || cleanPathSegment === 'womenjewelry' || cleanPathSegment === 'womensjewelry') {
          setSelectedCategoryName("Women's Jewellery");
          setCurrentView('rings');
          restoreOrScrollTop();
          return;
        }
        if (cleanPathSegment === 'men' || cleanPathSegment === 'mens' || cleanPathSegment === 'menjewellery' || cleanPathSegment === 'mensjewellery' || cleanPathSegment === 'menjewelry' || cleanPathSegment === 'mensjewelry') {
          setSelectedCategoryName("Men's Jewellery");
          setCurrentView('rings');
          restoreOrScrollTop();
          return;
        }
        if (cleanPathSegment === 'kids' || cleanPathSegment === 'kid' || cleanPathSegment === 'kidsjewellery' || cleanPathSegment === 'kidjewellery' || cleanPathSegment === 'kidsjewelry') {
          setSelectedCategoryName("Kids Jewellery");
          setCurrentView('rings');
          restoreOrScrollTop();
          return;
        }

        // Dynamically extract categories from catalog/allProducts/sessionStorage
        let catalogCategories = [];
        try {
          const catList = (allProducts.length > 0 ? allProducts : products).map(p => p.category || p.product_category).filter(Boolean);
          catalogCategories = [...new Set(catList)];
        } catch (e) {}

        const allCategoriesPool = [...new Set([...knownCategories, ...catalogCategories])];

        let matchedCategory = allCategoriesPool.find(cat => 
          cat.toLowerCase().replace(/[^a-z0-9]/g, '') === cleanPathSegment
        );
        if (!matchedCategory) {
          // Check singular / plural match (e.g. 'silver-coin' -> 'Silver Coins')
          matchedCategory = allCategoriesPool.find(cat => {
            const cleanCat = cat.toLowerCase().replace(/[^a-z0-9]/g, '');
            return cleanCat === cleanPathSegment + 's' || 
                   cleanCat === cleanPathSegment + 'es' ||
                   cleanPathSegment === cleanCat + 's' ||
                   cleanPathSegment === cleanCat + 'es';
          });
        }

        // Dedicated resolution for coin routes (/silver-coin, /gold-coin, /coins, etc.)
        if (!matchedCategory && cleanPathSegment.includes('coin')) {
          if (cleanPathSegment.includes('silver')) matchedCategory = 'Silver Coin';
          else if (cleanPathSegment.includes('gold')) matchedCategory = 'Gold Coins';
          else matchedCategory = 'Coins';
        }

        // Fallback for custom dynamic categories added in Admin (e.g. "Gold Tikka", "Nath", etc.)
        if (!matchedCategory && routeOnly.length > 2 && !routeOnly.includes('.')) {
          const autoTitle = routeOnly
            .split('-')
            .filter(Boolean)
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
          
          const hasMatchingProducts = (allProducts.length > 0 ? allProducts : products).some(p => {
            const pCat = String(p.category || p.product_category || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            return pCat === cleanPathSegment || pCat.includes(cleanPathSegment) || cleanPathSegment.includes(pCat);
          });

          if (hasMatchingProducts || cleanPathSegment.includes('coin') || cleanPathSegment.includes('tikka') || cleanPathSegment.includes('nath')) {
            matchedCategory = autoTitle;
          }
        }
        if (matchedCategory) {
          setSelectedCategoryName(matchedCategory);
          setCurrentView('rings');
          restoreOrScrollTop();
        } else {
          // Explicit Not-Found state for invalid or misspelled routes
          setCurrentView('not-found');
          restoreOrScrollTop();
        }
      } else {
        // Home view, handle query parameters (e.g. ?category=rings or ?gender=women)
        if (searchParams.has('gender')) {
          const gen = (searchParams.get('gender') || '').toLowerCase();
          if (gen === 'women' || gen === 'female' || gen === 'femail') {
            setSelectedCategoryName("Women's Jewellery");
            setCurrentView('rings');
            restoreOrScrollTop();
            return;
          }
          if (gen === 'men' || gen === 'male' || gen === 'mail') {
            setSelectedCategoryName("Men's Jewellery");
            setCurrentView('rings');
            restoreOrScrollTop();
            return;
          }
          if (gen === 'kids' || gen === 'kid' || gen === 'child') {
            setSelectedCategoryName("Kids Jewellery");
            setCurrentView('rings');
            restoreOrScrollTop();
            return;
          }
        }
        if (searchParams.has('category')) {
          const cat = searchParams.get('category');
          const knownCategories = [
            "Rings", "Bracelets", "Brooches", "Chains", "Bangles", "Anklets", 
            "Necklaces", "Pendants", "Mangalsutras", "Nose Pins", "Earrings", 
            "Gold Coins", "Gold Coin", "Silver Coins", "Silver Coin", "Solitaires", "Coins", "Coin", "Gold Tikka", "NATH", "Men's Jewellery", "Women's Jewellery", "Kids Jewellery",
            "Jewellery Set", "Jewellery Sets", "Jewelry Set"
          ];
          const matched = knownCategories.find(k => k.toLowerCase() === cat.toLowerCase()) || cat;
          if (matched) {
            setSelectedCategoryName(matched);
            setCurrentView('rings');
            restoreOrScrollTop();
            return;
          }
        }
        setCurrentView('home');
      }
    };

    handleNavigation(false);

    const onPopState = () => handleNavigation(true);
    const onAppNavigate = (e) => handleNavigation(e.detail && e.detail.isPopState);
    
    const onScroll = () => {
      const currentPathKey = (window.location.pathname + window.location.search).toLowerCase();
      if (!currentPathKey.startsWith('/product/') && !currentPathKey.startsWith('/product-') && window.scrollY > 0) {
        sessionStorage.setItem('scroll_pos_' + currentPathKey, String(window.scrollY));
      }
    };

    window.addEventListener('popstate', onPopState);
    window.addEventListener('app-navigate', onAppNavigate);
    window.addEventListener('hashchange', () => handleNavigation(false));
    window.addEventListener('scroll', onScroll, { passive: true });

    // Global click interceptor for local SPA link transitions
    const handleLinkClick = (e) => {
      const link = e.target.closest('a');
      if (link && link.href) {
        const targetAttr = link.getAttribute('target');
        if (targetAttr === '_blank') return;
        
        const isInternalDomain = link.origin === window.location.origin || 
                                 link.hostname === 'zoniraz.com' || 
                                 link.hostname === 'www.zoniraz.com';

        if (isInternalDomain) {
          const path = link.pathname + link.search + link.hash;
          
          if (path.startsWith('/') && !path.startsWith('/api') && !link.hasAttribute('download')) {
            if (link.pathname === window.location.pathname && link.hash) {
              return; // let native hash scrolls happen normally
            }
            e.preventDefault();
            // Save scroll position for current route before pushState
            const currentPathKey = window.location.pathname.toLowerCase() + window.location.search;
            sessionStorage.setItem('scroll_pos_' + currentPathKey, String(window.scrollY));

            window.history.pushState(null, '', path);
            handleNavigation(false);
            window.dispatchEvent(new PopStateEvent('popstate'));
          }
        }
      }
    };

    document.addEventListener('click', handleLinkClick);

    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('app-navigate', onAppNavigate);
      window.removeEventListener('hashchange', () => handleNavigation(false));
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', handleLinkClick);
    };
  }, []);

  const parseHashParams = () => {
    const params = {};
    const searchString = window.location.search || '';
    if (searchString) {
      const searchParams = new URLSearchParams(searchString);
      searchParams.forEach((value, key) => {
        params[key.toLowerCase()] = value.toLowerCase();
      });
    }
    
    const fullHash = (window.location.hash || '').replace('#', '');
    const queryIndex = fullHash.indexOf('?');
    if (queryIndex !== -1) {
      const queryString = fullHash.substring(queryIndex + 1);
      const parts = queryString.split('&');
      parts.forEach(part => {
        const [k, v] = part.split('=');
        if (k && v) params[k.toLowerCase()] = decodeURIComponent(v).toLowerCase();
      });
    }
    return params;
  };

  const cleanSelectedId = safeDecodeSlug(selectedProductId || '');
  const selectedProduct = (allProducts.length > 0 ? allProducts : products).find(p => matchesProductSlugOrId(p, cleanSelectedId))
    || (fastProduct && matchesProductSlugOrId(fastProduct, cleanSelectedId) ? fastProduct : null);

  React.useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search || '');
    const hasFilterParams = searchParams.has('minPrice') || 
                            searchParams.has('maxPrice') || 
                            searchParams.has('gender') || 
                            searchParams.has('metal') || 
                            searchParams.has('subcategory') || 
                            searchParams.has('stone') || 
                            searchParams.has('style') || 
                            searchParams.has('occasion') || 
                            searchParams.has('tag') || 
                            searchParams.has('tab') ||
                            searchParams.has('collection');

    let title = '';
    let description = '';
    let canonical = 'https://zoniraz.com/';
    let robotsValue = 'index, follow';
    let ogImage = 'https://media.zoniraz.com/uploads/zoniraz_frontend/zoni1.png';
    let schemas = [];

    if (currentView === 'product') {
      const rawProductSlug = selectedProductId || (window.location.pathname.startsWith('/product/') ? window.location.pathname.replace('/product/', '').split('?')[0] : '');
      const cleanSlugTitle = decodeURIComponent(rawProductSlug).replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

      if (selectedProduct) {
        const prodName = selectedProduct.name || '';
        const catName = selectedProduct.category || 'Fine Jewellery';
        if (prodName.toLowerCase().includes('zoniraz')) {
          title = `${prodName} | ${catName} in Alwar`;
        } else {
          title = `${prodName} | ${catName} in Alwar | Zoniraz`;
        }
        description = selectedProduct.description 
          ? selectedProduct.description.slice(0, 155) 
          : `Buy ${selectedProduct.name} online in Alwar at Zoniraz Jewels. Crafted in premium ${selectedProduct.material || 'metal'} with exquisite design. Lifetime maintenance and certificate of authenticity included.`;
        canonical = `https://zoniraz.com/product/${selectedProduct.product_slug || selectedProduct.slug || selectedProduct.id}`;
        robotsValue = 'index, follow';
        if (selectedProduct.image) {
          ogImage = selectedProduct.image;
        }

        schemas.push({
          "@context": "https://schema.org",
          "@type": "Product",
          "name": selectedProduct.name,
          "image": selectedProduct.images || [selectedProduct.image],
          "description": selectedProduct.description || description,
          "sku": String(selectedProduct.product_code || selectedProduct.id || selectedProduct.productId),
          "brand": {
            "@type": "Brand",
            "name": "Zoniraz"
          },
          "offers": {
            "@type": "Offer",
            "url": canonical,
            "priceCurrency": "INR",
            "price": selectedProduct.price,
            "priceValidUntil": "2027-12-31",
            "itemCondition": "https://schema.org/NewCondition",
            "availability": "https://schema.org/InStock"
          }
        });

        schemas.push({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://zoniraz.com/" },
            { "@type": "ListItem", "position": 2, "name": selectedProduct.category || "Jewellery", "item": `https://zoniraz.com/${(selectedProduct.category || "jewellery").toLowerCase().replace(/[^a-z0-9]/g, '-')}` },
            { "@type": "ListItem", "position": 3, "name": selectedProduct.name, "item": canonical }
          ]
        });
      } else {
        // Reliable fallback for product pages (e.g. while API is cold-starting or loading)
        const hasBrand = cleanSlugTitle.toLowerCase().includes('zoniraz');
        title = cleanSlugTitle 
          ? (hasBrand ? `${cleanSlugTitle}` : `${cleanSlugTitle} | Zoniraz`) 
          : 'Buy Fine Jewellery Online in Alwar | Zoniraz';
        description = `Discover handcrafted ${cleanSlugTitle || 'fine jewellery'} in Alwar at Zoniraz. Explore premium gold, diamond, and luxury jewellery designs.`;
        canonical = `https://zoniraz.com/product/${rawProductSlug || ''}`;
        robotsValue = 'index, follow';
      }
    } else if (currentView === 'rings') {
      const catKey = (selectedCategoryName || 'rings').toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
      let canonSlug = 'rings';
      if (catKey.includes('earring')) canonSlug = 'earrings';
      else if (catKey.includes('pendant')) canonSlug = 'pendants';
      else if (catKey.includes('necklace')) canonSlug = 'necklaces';
      else if (catKey.includes('bangle')) canonSlug = 'bangles';
      else if (catKey.includes('bracelet')) canonSlug = 'bracelets';
      else if (catKey.includes('mangalsutra')) canonSlug = 'mangalsutras';
      else if (catKey.includes('nose')) canonSlug = 'nose-pins';
      else if (catKey.includes('solitaire')) canonSlug = 'solitaires';
      else if (catKey.includes('silver') && catKey.includes('coin')) canonSlug = 'silver-coin';
      else if (catKey.includes('gold') && catKey.includes('coin')) canonSlug = 'gold-coins';
      else if (catKey.includes('coin')) canonSlug = 'coins';
      else if (catKey.includes('women')) canonSlug = 'women-jewellery';
      else if (catKey.includes('men')) canonSlug = 'men-jewellery';
      else if (catKey.includes('kid')) canonSlug = 'kids-jewellery';
      else if (catKey.includes('ring')) canonSlug = 'rings';
      else canonSlug = catKey;

      const catMeta = CATEGORY_SEO_METADATA[canonSlug] || {
        canonicalSlug: canonSlug,
        title: `Buy ${selectedCategoryName || 'Fine Jewellery'} Online in Alwar | Zoniraz`,
        description: `Discover handcrafted ${selectedCategoryName || 'jewellery'} in Alwar at Zoniraz. Explore premium gold, diamond, and luxury jewellery designs.`
      };

      canonical = `https://zoniraz.com/${catMeta.canonicalSlug}`;
      robotsValue = 'index, follow';

      if (hasFilterParams) {
        title = `${selectedCategoryName || 'Jewellery'} Collection | Zoniraz`;
        description = `Browse filtered selection of ${selectedCategoryName || 'jewellery'} at Zoniraz Jewels in Alwar.`;
      } else {
        title = catMeta.title;
        description = catMeta.description;
      }

      schemas.push({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://zoniraz.com/" },
          { "@type": "ListItem", "position": 2, "name": selectedCategoryName || "Jewellery", "item": canonical }
        ]
      });
    } else if (currentView === 'home') {
      title = 'Best Diamond Jewellery in Alwar | Zoniraz';
      description = 'Zoniraz - Discover fine gold, diamond, and luxury jewellery online in Alwar. Browse handcrafted rings, necklaces, bangles, and bridal collections.';
      canonical = 'https://zoniraz.com/';
      robotsValue = 'index, follow';

      schemas.push({
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": "Zoniraz Jewels",
        "url": "https://zoniraz.com/",
        "logo": "https://zoniraz.com/icon-512.png",
        "description": "Zoniraz Jewels is a premium luxury jewellery brand in Alwar specializing in fine gold, diamond, and designer jewellery collections.",
        "sameAs": [
          "https://www.facebook.com/zonirazjewel/",
          "https://www.instagram.com/zonirazjewel/",
          "https://www.youtube.com/@zonirazjewel",
          "https://x.com/zonirazjewel",
          "https://www.linkedin.com/company/zonirazjewel/",
          "https://pin.it/4wDWdW6Nr",
          "https://www.threads.com/@zonirazjewel/"
        ]
      });
      schemas.push({
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": "Zoniraz Jewels",
        "url": "https://zoniraz.com/",
        "potentialAction": {
          "@type": "SearchAction",
          "target": "https://zoniraz.com/products?search={search_term_string}",
          "query-input": "required name=search_term_string"
        }
      });
    } else if (currentView === 'not-found') {
      title = 'Page Not Found (404) | Zoniraz';
      description = 'The page you are looking for does not exist or has been moved. Explore our fine jewellery collections at Zoniraz.';
      canonical = `https://zoniraz.com${window.location.pathname || ''}`;
      robotsValue = 'noindex, nofollow';
    } else if (currentView === 'blog' && selectedBlogSlug) {
      title = `${selectedBlogSlug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())} | Zoniraz Blog`;
      description = 'Read our latest fine jewellery insights, diamond buying guides, and styling tips on the Zoniraz blog.';
      canonical = `https://zoniraz.com/blog/${selectedBlogSlug}`;
      robotsValue = 'index, follow';
    } else if (STATIC_PAGE_SEO[currentView]) {
      const pageMeta = STATIC_PAGE_SEO[currentView];
      title = pageMeta.title;
      description = pageMeta.description;
      canonical = pageMeta.url;
      robotsValue = pageMeta.robots || 'index, follow';

      if (currentView === 'contact' || currentView === 'zoniraz-alwar') {
        schemas.push({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          "@id": "https://zoniraz.com/zoniraz-alwar#localbusiness",
          "name": "Zoniraz Jewel House",
          "image": "https://media.zoniraz.com/uploads/zoniraz_frontend/zoni1.png",
          "telephone": "+91 97848 36060",
          "email": "zonirazjewelhouse@gmail.com",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "Tilak Market, 7, Hanuman Burj, Kabir Colony",
            "addressLocality": "Alwar",
            "addressRegion": "Rajasthan",
            "postalCode": "301001",
            "addressCountry": "IN"
          },
          "openingHours": "Mo-Su 10:30-20:30",
          "priceRange": "₹₹₹",
          "url": currentView === 'zoniraz-alwar' ? "https://zoniraz.com/zoniraz-alwar" : "https://zoniraz.com/contact"
        });
      }

      if (currentView === 'zoniraz-alwar') {
        schemas.push({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": [
            {
              "@type": "Question",
              "name": "Where is the Zoniraz Alwar showroom located?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Our Alwar showroom is located at Tilak Market, 7, Hanuman Burj, Kabir Colony, Alwar, Rajasthan 301001."
              }
            },
            {
              "@type": "Question",
              "name": "What are the store timings for Zoniraz Alwar?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "We are open all days from 10:30 AM to 8:30 PM."
              }
            },
            {
              "@type": "Question",
              "name": "Can I exchange my old gold at the Alwar store?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes! We offer 100% transparent old gold valuation with computerized karatmeter testing right at our Alwar store."
              }
            },
            {
              "@type": "Question",
              "name": "Do I need an appointment before visiting?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Walk-ins are always welcome! However, you can also book a prior appointment or WhatsApp us for personalized bridal consultation."
              }
            }
          ]
        });
      }

      if (currentView === 'faq') {
        schemas.push({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": [
            {
              "@type": "Question",
              "name": "What types of jewellery does Zoniraz offer?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Zoniraz offers a wide range of diamond jewellery, rings, earrings, nose pins, pendants and other elegant jewellery designs for everyday wear and special occasions."
              }
            },
            {
              "@type": "Question",
              "name": "Does Zoniraz offer bridal and wedding jewellery in Alwar?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes, Zoniraz offers jewellery for brides and weddings, including bridal jewellery, wedding jewellery, diamond necklace sets, diamond earrings and diamond nose pins in Alwar."
              }
            },
            {
              "@type": "Question",
              "name": "Does Zoniraz deliver jewellery internationally?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes, Zoniraz supports international jewellery shipping and worldwide delivery for eligible orders."
              }
            },
            {
              "@type": "Question",
              "name": "Does Zoniraz offer jewellery franchise opportunities in India?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes, Zoniraz provides opportunities for entrepreneurs interested in entering the jewellery business through a jewellery franchise model, subject to business requirements and eligibility."
              }
            },
            {
              "@type": "Question",
              "name": "What are the benefits of opening a Zoniraz jewellery franchise?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "A Zoniraz franchise can provide entrepreneurs with the opportunity to operate under an established jewellery brand while accessing a range of jewellery products, brand support and business expertise."
              }
            },
            {
              "@type": "Question",
              "name": "Can international customers order jewellery from Zoniraz?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Yes, international customers can enquire about jewellery orders and worldwide jewellery delivery. Zoniraz provides support for overseas orders and international jewellery shipping."
              }
            },
            {
              "@type": "Question",
              "name": "How can I contact Zoniraz for jewellery enquiries?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "You can contact Zoniraz through the contact details provided on the official website for product, order and jewellery-related enquiries."
              }
            }
          ]
        });
      }

      if (currentView === 'export') {
        schemas.push({
          "@context": "https://schema.org",
          "@type": "Service",
          "serviceType": "Jewellery Export & Custom B2B Manufacturing",
          "provider": {
            "@type": "Organization",
            "name": "Zoniraz Jewel House",
            "url": "https://zoniraz.com/export"
          },
          "areaServed": ["Worldwide", "US", "CA", "GB", "AE", "AU", "EU"],
          "description": "Exporting BIS hallmarked fine gold and IGI/GIA certified diamond jewellery worldwide."
        });
      }
    } else {
      title = 'Best Diamond Jewellery in Alwar | Zoniraz';
      description = 'Zoniraz - Discover fine gold, diamond, and luxury jewellery online in Alwar.';
      canonical = `https://zoniraz.com${window.location.pathname || ''}`;
      robotsValue = 'index, follow';
    }

    document.title = title;
    
    const updateMeta = (selector, attribute, value) => {
      let element = document.querySelector(selector);
      if (!element) {
        if (selector.startsWith('meta')) {
          element = document.createElement('meta');
          const matchName = selector.match(/name="([^"]+)"/);
          const matchProperty = selector.match(/property="([^"]+)"/);
          if (matchName) element.setAttribute('name', matchName[1]);
          if (matchProperty) element.setAttribute('property', matchProperty[1]);
          document.head.appendChild(element);
        } else if (selector.startsWith('link')) {
          element = document.createElement('link');
          const matchRel = selector.match(/rel="([^"]+)"/);
          if (matchRel) element.setAttribute('rel', matchRel[1]);
          document.head.appendChild(element);
        }
      }
      if (element) {
        element.setAttribute(attribute, value);
      }
    };

    updateMeta('meta[name="description"]', 'content', description);
    updateMeta('link[rel="canonical"]', 'href', canonical);
    updateMeta('meta[name="robots"]', 'content', robotsValue);
    
    updateMeta('meta[property="og:title"]', 'content', title);
    updateMeta('meta[property="og:description"]', 'content', description);
    updateMeta('meta[property="og:url"]', 'content', canonical);
    updateMeta('meta[property="og:image"]', 'content', ogImage);
    
    updateMeta('meta[name="twitter:title"]', 'content', title);
    updateMeta('meta[name="twitter:description"]', 'content', description);
    updateMeta('meta[name="twitter:url"]', 'content', canonical);
    updateMeta('meta[name="twitter:image"]', 'content', ogImage);

    if (schemas && schemas.length > 0) {
      let scriptTag = document.getElementById('seo-dynamic-structured-data');
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = 'seo-dynamic-structured-data';
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
      }
      scriptTag.textContent = JSON.stringify(schemas, null, 2);
    }

  }, [currentView, selectedProductId, selectedCategoryName, selectedProduct, allProducts]);

  return (
    <>
      <Header wishlist={wishlist} setWishlist={setWishlist} cart={cart} setCart={setCart} allProducts={allProducts} />
      <ChunkErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#634d40', fontFamily: 'Inter, sans-serif' }}>Loading...</div>}>
          {currentView === 'product' ? (
          <ProductDetailPage
            product={selectedProduct}
            products={allProducts}
            isLoading={(isProductsLoading || isFastProductLoading) && !selectedProduct}
            wishlist={wishlist}
            setWishlist={setWishlist}
            cart={cart}
            setCart={setCart}
            onBack={() => { window.history.back(); }}
          />
        ) : currentView === 'rings' ? (
          <CategoryPage category={selectedCategoryName} wishlist={wishlist} setWishlist={setWishlist} cart={cart} setCart={setCart} allProducts={allProducts} />
        ) : currentView === 'contact' ? (
          <ContactPage />
        ) : currentView === 'blog' ? (
          selectedBlogSlug 
            ? <BlogDetailPage slug={selectedBlogSlug} onBack={() => { setSelectedBlogSlug(null); window.history.pushState(null, '', '/blog'); window.dispatchEvent(new PopStateEvent('popstate')); }} />
            : <BlogPage />
        ) : currentView === 'about' ? (
          <AboutPage />
        ) : currentView === 'franchise' ? (
          <FranchisePage />
        ) : currentView === 'export' ? (
          <ExportPage />
        ) : currentView === 'delivery' ? (
          <DeliveryPage initialCategory={helpCategory} />
        ) : currentView === 'terms' ? (
          <TermsPage />
        ) : currentView === 'privacy' ? (
          <PrivacyPage />
        ) : currentView === 'faq' ? (
          <FAQPage />
        ) : currentView === 'wishlist' ? (
          <WishlistPage products={allProducts} wishlist={wishlist} setWishlist={setWishlist} cart={cart} setCart={setCart} />
        ) : currentView === 'cart' ? (
          <CartPage products={allProducts} cart={cart} setCart={setCart} />
        ) : currentView === 'profile' ? (
          <UserDashboard />
        ) : currentView === 'all-collections' ? (
          <AllCollectionsPage products={allProducts} wishlist={wishlist} setWishlist={setWishlist} cart={cart} setCart={setCart} />
        ) : currentView === 'checkout' ? (
          <CheckoutPage />
        ) : currentView === 'sell-gold' ? (
          <SellGoldPage onBack={() => { window.history.pushState(null, '', '/'); window.dispatchEvent(new PopStateEvent('popstate')); }} />
        ) : currentView === 'buy-gold' ? (
          <BuyGoldPage onBack={() => { window.history.pushState(null, '', '/'); window.dispatchEvent(new PopStateEvent('popstate')); }} />
        ) : currentView === 'gold-mine' ? (
          <GoldMinePage />
        ) : currentView === 'loose-stones' ? (
          <LooseStonesPage />
        ) : currentView === 'zoniraz-alwar' ? (
          <ZonirazAlwarPage />
        ) : currentView === 'admin-call' ? (
          <AdminVideoPanel />
        ) : currentView === 'not-found' ? (
          <div style={{ minHeight: '65vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '80px 24px' }}>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.5rem', color: '#634d40', marginBottom: '16px' }}>Page Not Found (404)</h1>
            <p style={{ fontFamily: 'Inter, sans-serif', color: '#666', maxWidth: '500px', marginBottom: '28px', lineHeight: '1.6' }}>
              The jewellery page or piece you are looking for is unavailable, has been renamed, or does not exist.
            </p>
            <a
              href="/"
              onClick={(e) => { e.preventDefault(); window.history.pushState(null, '', '/'); window.dispatchEvent(new PopStateEvent('popstate')); }}
              style={{ padding: '12px 32px', background: '#634d40', color: '#ffffff', borderRadius: '8px', textDecoration: 'none', fontWeight: '600', fontSize: '14px', letterSpacing: '1px', textTransform: 'uppercase' }}
            >
              Return to Showcase
            </a>
          </div>
        ) : (
          <>
            <Hero />
            <ShopByCollection products={allProducts} />
            <FindPerfectMatch products={allProducts} />
            <TrendingNow />
            <ZonirazWorld />
            <NewArrivals />
            <CuratedForYou />
            <ZonirazAssurance />
            <GoldExchange />
            <ExchangeProgram />
            <ZonirazExperience />
            <TestimonialSection />
            <BottomRibbon />
          </>
        )}
        </Suspense>
      </ChunkErrorBoundary>
      <Footer />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      {/* Global Video Call Modal — renders on top of everything */}
      <VideoCallModal />

      {/* Floating Call and WhatsApp widgets */}
      <div className="floating-contact-widgets">
        <a 
          href="tel:+919784836060" 
          className="floating-widget call-widget"
          data-tooltip="Call Us: +91 97848 36060"
          aria-label="Call Us"
        >
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56a.977.977 0 00-1.01.24l-2.2 2.2a15.045 15.045 0 01-6.59-6.59l2.2-2.21c.28-.26.36-.67.25-1.02A11.36 11.36 0 018.5 4c0-.55-.45-1-1-1H4.01c-.55 0-1 .45-1 1 0 9.39 7.61 17 17 17 .55 0 1-.45 1-1v-3.49c0-.55-.45-1-1-1z"/>
          </svg>
        </a>
        <a 
          href="https://wa.me/919784836060" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="floating-widget whatsapp-widget"
          data-tooltip="Chat on WhatsApp"
          aria-label="Chat on WhatsApp"
        >
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.717-1.458L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436.002 9.858-4.419 9.86-9.86.001-2.636-1.02-5.115-2.876-6.973-1.857-1.859-4.335-2.88-6.97-2.882-5.437 0-9.863 4.42-9.866 9.861-.001 1.639.429 3.238 1.248 4.636L1.879 21.6l4.768-1.246zm11.758-5.326c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.669.149-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.074-.297-.15-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414-.074-.124-.272-.198-.57-.347z"/>
          </svg>
        </a>
      </div>
    </>
  );
}

export default function App() {
  return (
    <CurrencyProvider>
      <AuthProvider>
        <CartProvider>
          <VideoCallProvider>
            <AppContent />
          </VideoCallProvider>
        </CartProvider>
      </AuthProvider>
    </CurrencyProvider>
  );
}
