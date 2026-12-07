import { useState, useEffect, lazy, Suspense } from 'react';
import { resolveProductImage } from './lib/imageResolver';
import { cachedFetch, invalidateCache } from './lib/apiCache';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
});
const formatCurrency = (val: number) => currencyFormatter.format(val || 0);
const ITEMS_PER_PAGE = 25;

const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ProductEditor = lazy(() => import('./pages/ProductEditor'));
const Orders = lazy(() => import('./pages/Orders'));
const Categories = lazy(() => import('./pages/Categories'));
const Customers = lazy(() => import('./pages/Customers'));
const Collections = lazy(() => import('./pages/Collections'));
const Coupons = lazy(() => import('./pages/Coupons'));
const ExchangeInquiries = lazy(() => import('./pages/ExchangeInquiries'));
const SellGoldInquiries = lazy(() => import('./pages/SellGoldInquiries'));
const Banners = lazy(() => import('./pages/Banners'));
const PricingSettings = lazy(() => import('./pages/PricingSettings'));
const VideoCallPanel = lazy(() => import('./pages/VideoCallPanel'));
const GoldMineWallets = lazy(() => import('./pages/GoldMineWallets'));
const LooseStones = lazy(() => import('./pages/LooseStones'));
const CoinsPage = lazy(() => import('./pages/Coins'));
const Blogs = lazy(() => import('./pages/Blogs'));

const PageLoadingFallback = () => (
  <div className="py-20 flex flex-col items-center justify-center space-y-4">
    <div className="w-8 h-8 border-2 border-[#5d463c] border-t-transparent rounded-full animate-spin"></div>
    <span className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold">Loading Section...</span>
  </div>
);

import { 
  Grid, 
  ShoppingBag, 
  Package, 
  Tag, 
  Users, 
  Layers, 
  Ticket, 
  Building2, 
  LogOut,
  SlidersHorizontal,
  Search,
  Loader2,
  RefreshCw,
  Coins,
  Image as ImageIcon,
  Video,
  Gem,
  Trash2,
  FileText,
  Menu,
  X,
  CircleDollarSign
} from 'lucide-react';
import './App.css';

// Menu definitions matching the screenshot
const MENU_ITEMS = [
  { id: 'overview', label: 'Overview', icon: Grid },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'coins', label: 'Coins', icon: CircleDollarSign },
  { id: 'blogs', label: 'Blogs & Journal', icon: FileText },
  { id: 'loosestones', label: 'Loose Stones', icon: Gem },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'goldmine', label: '10+1 Gold Wallets', icon: Coins },
  { id: 'categories', label: 'Categories', icon: Tag },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'collections', label: 'Collections', icon: Layers },
  { id: 'coupons', label: 'Coupons', icon: Ticket },
  { id: 'banners', label: 'Hero Banners', icon: ImageIcon },
  { id: 'franchiseleads', label: 'Franchise Leads', icon: Building2 },
  { id: 'exchange', label: 'Exchange Leads', icon: RefreshCw },
  { id: 'sellgold', label: 'Sell Gold Leads', icon: Coins },
  { id: 'pricing', label: 'Daily Pricing', icon: SlidersHorizontal },
  { id: 'videocall', label: 'Video Calls', icon: Video },
];


const CATEGORIES = [
  { id: '1', name: 'Rings' },
  { id: '2', name: 'Earrings' },
  { id: '3', name: 'Necklaces' },
  { id: '4', name: 'Bracelets' },
  { id: '5', name: 'Bangles' },
  { id: '6', name: 'Pendants' },
  { id: '7', name: 'Chains' },
  { id: '11', name: 'Jewellery Set' }
];

function App() {
  const [adminToken, setAdminToken] = useState<string | null>(() => localStorage.getItem('adminToken'));
  const [userRole, setUserRole] = useState<string>(() => localStorage.getItem('userRole') || 'admin');
  const [activeMenu, setActiveMenu] = useState(() => (localStorage.getItem('userRole') === 'blog_writer' ? 'blogs' : 'overview'));
  const [selectedProductId, setSelectedProductId] = useState<string | undefined>(undefined);
  const [isEditing, setIsEditing] = useState(false);

  // Dynamic Product State
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Selection state for Bulk Actions
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);

  // Mobile sidebar state
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [dynamicCategories, setDynamicCategories] = useState<{ id: string; name: string }[]>(CATEGORIES);

  useEffect(() => {
    cachedFetch('/api/admin/categories')
      .then(res => {
        if (res && res.success && Array.isArray(res.data)) {
          const mapped = res.data.map((c: any, i: number) => ({
            id: String(c._id || c.id || i),
            name: String(c.name || '').trim()
          })).filter((c: any) => Boolean(c.name));
          setDynamicCategories(() => {
            const seen = new Set<string>();
            const list: { id: string; name: string }[] = [];
            for (const item of [...mapped, ...CATEGORIES]) {
              const lower = item.name.toLowerCase();
              if (!seen.has(lower)) {
                seen.add(lower);
                list.push(item);
              }
            }
            return list;
          });
        }
      })
      .catch(err => console.error('Failed to load categories in admin App:', err));
  }, []);

  const fetchProducts = async (forceRefresh = false) => {
    if (products.length === 0) setLoading(true);
    try {
      const data = await cachedFetch('/api/admin/products', { forceRefresh, ttlMs: 60000 });
      if (data && data.success) {
        setProducts(data.data || []);
      } else {
        console.error('Failed to retrieve products:', data?.message);
      }
    } catch (error) {
      console.error('Failed to establish API connection:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminToken && activeMenu === 'products' && !isEditing && products.length === 0) {
      fetchProducts();
    }
  }, [adminToken, activeMenu, isEditing, products.length]);

  // If not authenticated, render Admin Login screen
  if (!adminToken) {
    return (
      <Suspense fallback={<PageLoadingFallback />}>
        <AdminLogin 
          onLoginSuccess={(token, adminData) => {
            localStorage.setItem('adminToken', token);
            const role = adminData?.role || 'admin';
            localStorage.setItem('userRole', role);
            setAdminToken(token);
            setUserRole(role);
            if (role === 'blog_writer') {
              setActiveMenu('blogs');
            } else {
              setActiveMenu('overview');
            }
          }} 
        />
      </Suspense>
    );
  }

  const navMenuItems = userRole === 'blog_writer'
    ? MENU_ITEMS.filter(i => i.id === 'blogs')
    : MENU_ITEMS;


  const handleEditProduct = (id: string) => {
    setSelectedProductId(id);
    setIsEditing(true);
  };

  const handleDeleteProduct = async (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${title}"?`)) {
      return;
    }
    const previousProducts = [...products];
    const previousSelected = [...selectedProductIds];
    // Optimistic UI removal
    setProducts(prev => prev.filter(p => p._id !== id));
    setSelectedProductIds(prev => prev.filter(item => item !== id));

    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        invalidateCache('/api/admin/products');
      } else {
        setProducts(previousProducts);
        setSelectedProductIds(previousSelected);
        alert(data.message || 'Failed to delete product.');
      }
    } catch (err) {
      setProducts(previousProducts);
      setSelectedProductIds(previousSelected);
      console.error(err);
      alert('An error occurred while deleting the product.');
    }
  };

  const handleCreateProduct = () => {
    setSelectedProductId('new');
    setIsEditing(true);
  };

  const handleBackToList = () => {
    setIsEditing(false);
    setSelectedProductId(undefined);
  };

  const getCategoryName = (catId: string) => {
    if (!catId) return 'Jewelry';
    const found = dynamicCategories.find(c => c.id === catId || c.name.toLowerCase() === catId.toLowerCase()) ||
                  CATEGORIES.find(c => c.id === catId || c.name.toLowerCase() === catId.toLowerCase());
    return found ? found.name : catId;
  };

  const getProductImage = (item: any): string => {
    let galleryObj: any = {};
    if (typeof item.gallery === 'string') {
      try {
        galleryObj = JSON.parse(item.gallery);
      } catch (e) {}
    } else if (item.gallery && typeof item.gallery === 'object') {
      galleryObj = item.gallery;
    }

    const keys = Object.keys(galleryObj);
    if (keys.length > 0) {
      const firstKeyImages = galleryObj[keys[0]];
      if (Array.isArray(firstKeyImages) && firstKeyImages.length > 0) {
        return firstKeyImages[0];
      }
    }
    return '';
  };

  // Filter products based on search query with pagination
  const filteredProducts = products.filter(p => {
    const title = (p.product_title || '').toLowerCase();
    const code = (p.product_code || '').toLowerCase();
    const slug = (p.product_slug || '').toLowerCase();
    const query = searchQuery.toLowerCase();
    return title.includes(query) || code.includes(query) || slug.includes(query);
  });

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE) || 1;
  const validPage = Math.min(Math.max(currentPage, 1), totalPages);
  const paginatedProducts = filteredProducts.slice((validPage - 1) * ITEMS_PER_PAGE, validPage * ITEMS_PER_PAGE);

  const handleToggleSelectProduct = (id: string) => {
    setSelectedProductIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const isAllFilteredSelected = filteredProducts.length > 0 && filteredProducts.every(p => selectedProductIds.includes(p._id));

  const handleToggleSelectAll = () => {
    if (isAllFilteredSelected) {
      const filteredIds = new Set(filteredProducts.map(p => p._id));
      setSelectedProductIds(prev => prev.filter(id => !filteredIds.has(id)));
    } else {
      const filteredIds = filteredProducts.map(p => p._id);
      setSelectedProductIds(prev => Array.from(new Set([...prev, ...filteredIds])));
    }
  };

  const handleBulkDeleteProducts = async () => {
    if (selectedProductIds.length === 0) return;

    const confirmMsg = `Are you sure you want to permanently delete the ${selectedProductIds.length} selected product(s)? This action cannot be undone.`;
    if (!window.confirm(confirmMsg)) return;

    const deletingIds = [...selectedProductIds];
    const previousProducts = [...products];
    const previousSelected = [...selectedProductIds];

    setIsBulkDeleting(true);
    // Optimistic UI removal
    setProducts(prev => prev.filter(p => !deletingIds.includes(p._id)));
    setSelectedProductIds([]);

    try {
      const res = await fetch('/api/admin/products/bulk-delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids: deletingIds }),
      });
      const data = await res.json();
      if (data.success) {
        invalidateCache('/api/admin/products');
      } else {
        setProducts(previousProducts);
        setSelectedProductIds(previousSelected);
        alert(data.message || 'Failed to delete selected products.');
      }
    } catch (error) {
      setProducts(previousProducts);
      setSelectedProductIds(previousSelected);
      console.error(error);
      alert('An error occurred while deleting selected products.');
    } finally {
      setIsBulkDeleting(false);
    }
  };

  return (
    <div className="lg:flex min-h-screen bg-[#efe7e5] text-[#12100e] font-sans antialiased overflow-x-hidden relative w-full max-w-full">
      
      {/* Mobile Backdrop Overlay */}
      {isMobileSidebarOpen && (
        <div 
          onClick={() => setIsMobileSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 z-40 backdrop-blur-xs lg:hidden transition-opacity"
        />
      )}

      {/* Mobile Drawer Sidebar (Only on mobile < lg) */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#5d463c] text-[#efe7e5] flex flex-col justify-between border-r border-black/10 select-none transition-transform duration-300 ease-in-out lg:hidden ${
        isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Brand Header */}
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#efe7e5] flex items-center justify-center shadow-sm">
              <span className="font-serif italic text-[#5d463c] font-black text-xl">Z</span>
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-bold text-lg tracking-widest text-[#efe7e5]">ZONIRAZ</span>
              <span className="text-[9px] uppercase tracking-[0.25em] text-[#efe7e5]/60 font-black">Admin Portal</span>
            </div>
          </div>
          <button 
            onClick={() => setIsMobileSidebarOpen(false)}
            className="p-2 rounded-lg text-[#efe7e5]/70 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Sidebar Menu Items */}
        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto">
          {navMenuItems.map((item) => {
            const isActive = activeMenu === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveMenu(item.id);
                  if (item.id !== 'products') {
                    setIsEditing(false);
                  }
                  setIsMobileSidebarOpen(false);
                }}
                className={`w-full flex items-center space-x-4 px-5 py-3.5 rounded-xl text-left text-xs uppercase tracking-widest font-black transition-all relative group cursor-pointer ${
                  isActive 
                    ? 'bg-black/20 text-[#efe7e5]' 
                    : 'text-[#efe7e5]/60 hover:text-[#efe7e5] hover:bg-white/5'
                }`}
              >
                <item.icon size={16} className={`shrink-0 ${isActive ? 'text-[#efe7e5]' : 'text-[#efe7e5]/50 group-hover:text-[#efe7e5]'}`} />
                <span>{item.label}</span>
                {isActive && (
                  <span className="w-1 h-5 bg-[#C5A880] rounded-full absolute right-5"></span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Sign Out */}
        <div className="p-6 border-t border-white/5">
          <button 
            onClick={() => {
              localStorage.removeItem('adminToken');
              localStorage.removeItem('adminUser');
              localStorage.removeItem('userRole');
              setAdminToken(null);
              setUserRole('admin');
            }}
            className="w-full flex items-center space-x-4 px-5 py-3.5 rounded-xl text-left text-xs uppercase tracking-widest font-black text-[#efe7e5]/60 hover:text-red-300 hover:bg-red-500/10 transition-all cursor-pointer"
          >
            <LogOut size={16} className="shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Desktop Static Sidebar (Only on desktop >= lg) */}
      <aside className="hidden lg:flex w-72 shrink-0 bg-[#5d463c] text-[#efe7e5] flex-col justify-between border-r border-black/10 select-none h-screen fixed top-0 left-0 z-30">
        {/* Brand Header */}
        <div className="p-8 flex items-center justify-between">
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#efe7e5] flex items-center justify-center shadow-sm">
              <span className="font-serif italic text-[#5d463c] font-black text-xl">Z</span>
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-bold text-lg tracking-widest text-[#efe7e5]">ZONIRAZ</span>
              <span className="text-[9px] uppercase tracking-[0.25em] text-[#efe7e5]/60 font-black">Admin Portal</span>
            </div>
          </div>
        </div>

        {/* Sidebar Menu Items */}
        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto">
          {navMenuItems.map((item) => {
            const isActive = activeMenu === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveMenu(item.id);
                  if (item.id !== 'products') {
                    setIsEditing(false);
                  }
                }}
                className={`w-full flex items-center space-x-4 px-5 py-3.5 rounded-xl text-left text-xs uppercase tracking-widest font-black transition-all relative group cursor-pointer ${
                  isActive 
                    ? 'bg-black/20 text-[#efe7e5]' 
                    : 'text-[#efe7e5]/60 hover:text-[#efe7e5] hover:bg-white/5'
                }`}
              >
                <item.icon size={16} className={`shrink-0 ${isActive ? 'text-[#efe7e5]' : 'text-[#efe7e5]/50 group-hover:text-[#efe7e5]'}`} />
                <span>{item.label}</span>
                {isActive && (
                  <span className="w-1 h-5 bg-[#C5A880] rounded-full absolute right-5"></span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Sign Out */}
        <div className="p-6 border-t border-white/5">
          <button 
            onClick={() => {
              localStorage.removeItem('adminToken');
              localStorage.removeItem('adminUser');
              localStorage.removeItem('userRole');
              setAdminToken(null);
              setUserRole('admin');
            }}
            className="w-full flex items-center space-x-4 px-5 py-3.5 rounded-xl text-left text-xs uppercase tracking-widest font-black text-[#efe7e5]/60 hover:text-red-300 hover:bg-red-500/10 transition-all cursor-pointer"
          >
            <LogOut size={16} className="shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:flex-1 lg:ml-72 flex flex-col min-w-0 w-full max-w-full min-h-screen relative overflow-x-hidden">
        
        {/* Mobile Header Bar */}
        <header className="lg:hidden bg-[#5d463c] text-[#efe7e5] px-4 py-3 flex items-center justify-between border-b border-black/10 shrink-0 sticky top-0 z-30 shadow-md w-full max-w-full overflow-hidden">
          <div className="flex items-center space-x-2.5 min-w-0">
            <button 
              onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              className="p-1.5 sm:p-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#efe7e5] cursor-pointer focus:outline-none transition-colors shrink-0"
              aria-label="Toggle navigation menu"
            >
              {isMobileSidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <div className="flex items-center space-x-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-[#efe7e5] flex items-center justify-center shadow-xs shrink-0">
                <span className="font-serif italic text-[#5d463c] font-black text-sm">Z</span>
              </div>
              <span className="font-serif font-bold text-xs sm:text-sm tracking-widest text-[#efe7e5] truncate">ZONIRAZ</span>
            </div>
          </div>
          <span className="text-[8.5px] sm:text-[9px] uppercase tracking-wider sm:tracking-widest bg-white/10 px-2 sm:px-2.5 py-1 rounded-full font-bold text-[#efe7e5]/90 shrink-0 ml-2 truncate max-w-[110px] sm:max-w-none text-center">
            {navMenuItems.find(i => i.id === activeMenu)?.label || 'Admin'}
          </span>
        </header>

        {/* Main Content Wrapper */}
        <main className="flex-1 px-4 sm:px-8 py-4 sm:py-10 max-w-7xl w-full max-w-full mx-auto overflow-x-hidden">
          <Suspense fallback={<PageLoadingFallback />}>
          {isEditing && activeMenu === 'products' ? (
            <ProductEditor 
              productId={selectedProductId} 
              onBack={handleBackToList}
              onSaveSuccess={(product) => {
                alert(`Masterpiece successfully preserved with ID: ${product._id || product.product_id}`);
                invalidateCache('/api/admin/products');
                setProducts(prev => {
                  const savedId = String(product._id || product.product_id);
                  const exists = prev.some(p => String(p._id || p.product_id) === savedId);
                  return exists
                    ? prev.map(p => (String(p._id || p.product_id) === savedId ? product : p))
                    : [product, ...prev];
                });
                handleBackToList();
              }}
            />
          ) : activeMenu === 'products' ? (
            <div className="space-y-8 animate-in fade-in duration-500">
              
              {/* Header Title Row */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.4em] font-black text-slate-500">Catalog Management</span>
                  <h1 className="text-4.5xl font-serif font-bold text-[#12100e] mt-2">
                    Products <span className="text-slate-400 font-normal italic not-serif text-2xl ml-1">({products.length})</span>
                  </h1>
                </div>
                <button 
                  onClick={handleCreateProduct}
                  className="px-8 py-4 bg-[#5d463c] hover:bg-[#4c3931] text-[#efe7e5] font-bold text-xs uppercase tracking-[0.2em] rounded-xl transition-all duration-300 shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <span className="text-sm font-light">+</span> New Masterpiece
                </button>
              </div>

              {/* Search Bar + Filters + Sort Row */}
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between p-4 bg-white rounded-3xl border border-slate-200/60 shadow-sm">
                <div className="relative flex-1 w-full">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by name, slug, or category..."
                    className="w-full bg-[#f0f3f6] border-none rounded-2xl py-3 pl-12 pr-6 text-sm text-slate-800 placeholder-slate-450 focus:ring-1 focus:ring-brand-gold/50"
                  />
                </div>
              </div>

              {/* Products Table/List */}
              <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-sm">
                <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4 bg-slate-50/50">
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center space-x-2 cursor-pointer select-none">
                      <input 
                        type="checkbox"
                        checked={isAllFilteredSelected}
                        onChange={handleToggleSelectAll}
                        className="w-4 h-4 accent-red-600 rounded cursor-pointer"
                      />
                      <span className="text-[10px] uppercase tracking-widest font-black text-slate-500">
                        Select All ({filteredProducts.length})
                      </span>
                    </label>
                    {selectedProductIds.length > 0 && (
                      <span className="px-2.5 py-1 bg-red-100 text-red-700 rounded-full text-[10px] font-bold">
                        {selectedProductIds.length} Selected
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-4">
                    {selectedProductIds.length > 0 && (
                      <button
                        onClick={handleBulkDeleteProducts}
                        disabled={isBulkDeleting}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 active:scale-95 disabled:opacity-50 text-white rounded-xl text-[10px] uppercase tracking-widest font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer"
                      >
                        {isBulkDeleting ? (
                          <Loader2 className="animate-spin" size={13} />
                        ) : (
                          <Trash2 size={13} />
                        )}
                        Delete Selected ({selectedProductIds.length})
                      </button>
                    )}
                    <span className="text-[9px] text-slate-500 uppercase tracking-widest">
                      Showing {filteredProducts.length} items
                    </span>
                  </div>
                </div>
                
                {loading ? (
                  <div className="py-20 flex flex-col items-center justify-center space-y-4">
                    <Loader2 className="animate-spin text-[#5d463c]" size={32} />
                    <span className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold">Querying vault...</span>
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div className="py-20 text-center space-y-4">
                    <span className="text-xs uppercase tracking-widest text-slate-450 font-bold block">No masterpieces in the vault</span>
                    <button 
                      onClick={handleCreateProduct}
                      className="px-6 py-2.5 bg-[#5d463c] text-[#efe7e5] rounded-xl text-[10px] uppercase tracking-widest font-bold hover:bg-[#4c3931] cursor-pointer"
                    >
                      Create First Masterpiece
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {paginatedProducts.map((item) => {
                      const isSelected = selectedProductIds.includes(item._id);
                      return (
                        <div 
                          key={item._id} 
                          className={`p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors ${
                            isSelected 
                              ? 'bg-red-50/40 border-l-4 border-l-red-600' 
                              : 'hover:bg-slate-50/30'
                          }`}
                        >
                          <div className="flex items-center space-x-5 flex-1 min-w-0">
                            <input 
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleToggleSelectProduct(item._id)}
                              className="w-5 h-5 accent-red-600 rounded cursor-pointer shrink-0 transition-transform active:scale-90"
                            />
                            <div className="w-20 h-20 bg-[#efe7e5]/40 rounded-2xl flex items-center justify-center border border-slate-200/60 shadow-sm shrink-0 overflow-hidden relative group/img">
                              {getProductImage(item) ? (
                                <img 
                                  src={resolveProductImage(getProductImage(item), true)} 
                                  className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-125" 
                                  alt={item.product_title} 
                                  loading="lazy"
                                  width="80"
                                  height="80"
                                />
                              ) : (
                                <span className="text-xl font-serif italic text-brand-gold font-bold">{item.product_title ? item.product_title[0] : 'P'}</span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-serif text-md font-bold text-[#12100e] truncate">{item.product_title}</h3>
                              <p className="text-[9px] text-slate-400 uppercase tracking-widest mt-1 truncate">{item.product_code}</p>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-6 md:gap-14 shrink-0 text-left md:text-right">
                            <div>
                              <p className="text-[9px] text-slate-400 uppercase tracking-widest">Category</p>
                              <p className="text-xs font-bold text-slate-800 mt-0.5">{getCategoryName(item.category_id)}</p>
                              <p className="text-[8px] text-slate-400 uppercase tracking-wider mt-0.5">{item.product_type}</p>
                            </div>
                            <div>
                              <p className="text-[9px] text-slate-400 uppercase tracking-widest">Price (Base)</p>
                              <p className="text-xs font-bold text-slate-800 mt-0.5">
                                {formatCurrency(item.price || 0)}
                              </p>
                            </div>
                            <div>
                              <p className="text-[9px] text-slate-400 uppercase tracking-widest">Stock Status</p>
                              <span className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide mt-1 ${item.stock > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${item.stock > 0 ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                                {item.stock > 0 ? `${item.stock} Available` : 'Out of Stock'}
                              </span>
                            </div>
                            <div>
                              <p className="text-[9px] text-slate-400 uppercase tracking-widest">Visibility</p>
                              <div className="flex items-center space-x-2 mt-1">
                                <span className={`w-7 h-4 rounded-full border flex items-center p-0.5 ${item.status === '1' ? 'bg-emerald-100 border-emerald-300 justify-end' : 'bg-slate-100 border-slate-300 justify-start'}`}>
                                  <span className={`w-2.5 h-2.5 rounded-full ${item.status === '1' ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                                </span>
                                <span className={`text-[10px] font-bold uppercase ${item.status === '1' ? 'text-emerald-600' : 'text-slate-400'}`}>
                                  {item.status === '1' ? 'Live' : 'Archived'}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button 
                                onClick={() => handleEditProduct(item._id)}
                                className="px-4 py-2 bg-[#5d463c] hover:bg-[#4c3931] text-[#efe7e5] rounded-lg text-[10px] uppercase tracking-widest font-bold transition-all border border-slate-200/50 shadow-sm cursor-pointer"
                              >
                                Refine
                              </button>
                              <button 
                                onClick={() => handleDeleteProduct(item._id, item.product_title)}
                                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[10px] uppercase tracking-widest font-bold transition-all border border-red-100/30 shadow-sm cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="p-4 sm:p-6 bg-slate-50/70 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <span className="text-[10px] uppercase tracking-widest font-black text-slate-500">
                      Page {validPage} of {totalPages} (Showing {(validPage - 1) * ITEMS_PER_PAGE + 1} - {Math.min(validPage * ITEMS_PER_PAGE, filteredProducts.length)} of {filteredProducts.length})
                    </span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={validPage <= 1}
                        className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        Previous
                      </button>
                      <span className="text-xs font-bold text-slate-700 px-2">
                        {validPage} / {totalPages}
                      </span>
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={validPage >= totalPages}
                        className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : activeMenu === 'overview' ? (
            <Dashboard onNavigate={(page) => setActiveMenu(page)} />
          ) : activeMenu === 'coins' ? (
            <CoinsPage />
          ) : activeMenu === 'blogs' ? (
            <Blogs userRole={userRole} />
          ) : activeMenu === 'loosestones' ? (


            <LooseStones />
          ) : activeMenu === 'orders' ? (
            <Orders />
          ) : activeMenu === 'goldmine' ? (
            <GoldMineWallets />
          ) : activeMenu === 'categories' ? (
            <Categories />
          ) : activeMenu === 'customers' ? (
            <Customers />
          ) : activeMenu === 'collections' ? (
            <Collections />
          ) : activeMenu === 'coupons' ? (
            <Coupons />
          ) : activeMenu === 'exchange' ? (
            <ExchangeInquiries />
          ) : activeMenu === 'sellgold' ? (
            <SellGoldInquiries />
          ) : activeMenu === 'banners' ? (
            <Banners />
          ) : activeMenu === 'pricing' ? (
            <PricingSettings />
          ) : activeMenu === 'videocall' ? (
            <VideoCallPanel />
          ) : (
            <div className="py-24 text-center">
              <span className="text-xs uppercase tracking-[0.4em] font-black text-slate-400">Atelier Admin Panel</span>
              <h2 className="text-2xl font-serif italic text-slate-700 mt-4">Section Under Refinement</h2>
              <p className="text-xs text-slate-400 mt-2">Please navigate to the &ldquo;Products&rdquo;, &ldquo;Orders&rdquo;, &ldquo;Categories&rdquo;, &ldquo;Customers&rdquo;, &ldquo;Collections&rdquo;, &ldquo;Coupons&rdquo;, &ldquo;Exchange Leads&rdquo;, or &ldquo;Sell Gold Leads&rdquo; sections to manage catalog ledger details.</p>
            </div>
          )}
          </Suspense>
        </main>
      </div>
    </div>
  );
}

export default App;
