import React, { useState, useEffect, useMemo } from 'react';
import Papa from 'papaparse';
import {
  ShoppingBag,
  Heart,
  Search,
  RefreshCw,
  Ruler,
  Settings,
  X,
  Plus,
  Minus,
  Trash2,
  Sparkles,
  CheckCircle2,
  Copy,
  Check,
  MessageCircle,
  ShieldCheck,
  Truck
} from 'lucide-react';

const DEFAULT_SHEET_CSV_URL =
  'https://docs.google.com/spreadsheets/d/1CfwxMZeN8fucK1f_8Ez6Vsck31eeKrywLmWR-gjtf2o/gviz/tq?tqx=out:csv';

const DEFAULT_STORE_CONFIG = {
  boutiqueName: 'SP Collections',
  tagline: 'Readymade 2-Piece & 3-Piece Churidar Sets',
  whatsappNumber: '918883167626',
  upiId: 'shopammu5@okhdfcbank',
  sheetUrl: DEFAULT_SHEET_CSV_URL,
};

const FALLBACK_PRODUCTS = [
  {
    Product_ID: 'CH001',
    Category: '3-Piece Set',
    Product_Name: 'Pastel Pink Cotton Set',
    Fabric_Details: 'Pure Jaipur Cotton with Dupatta',
    Sizes_Available: 'M, L, XL, XXL',
    MRP_Price: 1299,
    Offer_Price: 999,
    Image_URL: '',
    Stock_Status: 'In Stock',
    Badge: 'Best Seller',
  },
  {
    Product_ID: 'CH002',
    Category: '2-Piece Set',
    Product_Name: 'Lavender Rayon Kurti & Pant',
    Fabric_Details: 'Soft Rayon Embroidery Work',
    Sizes_Available: 'L, XL',
    MRP_Price: 899,
    Offer_Price: 699,
    Image_URL: '',
    Stock_Status: 'In Stock',
    Badge: 'New Arrival',
  },
  {
    Product_ID: 'CH003',
    Category: '3-Piece Set',
    Product_Name: 'Rose Gold Chanderi Festive Set',
    Fabric_Details: 'Chanderi Silk Blend with Organza Dupatta',
    Sizes_Available: 'M, L, XL',
    MRP_Price: 1699,
    Offer_Price: 1299,
    Image_URL: '',
    Stock_Status: 'In Stock',
    Badge: 'New Arrival',
  },
  {
    Product_ID: 'CH004',
    Category: '2-Piece Set',
    Product_Name: 'Blush Floral Daily Set',
    Fabric_Details: 'Breathable Mulmul Cotton Kurti & Straight Pant',
    Sizes_Available: 'M, L, XL, XXL',
    MRP_Price: 949,
    Offer_Price: 749,
    Image_URL: '',
    Stock_Status: 'In Stock',
    Badge: 'Best Seller',
  },
];

const SIZE_CHART_DATA = [
  { size: 'M', bust: '38"', waist: '34"', hip: '40"', length: '44"' },
  { size: 'L', bust: '40"', waist: '36"', hip: '42"', length: '44"' },
  { size: 'XL', bust: '42"', waist: '38"', hip: '44"', length: '45"' },
  { size: 'XXL', bust: '44"', waist: '40"', hip: '46"', length: '45"' },
];

const PLACEHOLDER_DRESS_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 520" fill="none">
  <rect width="400" height="520" rx="20" fill="#FFF0F5"/>
  <rect x="18" y="18" width="364" height="484" rx="14" stroke="#B76E79" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="6 6"/>
  <path d="M160 120 L200 155 L240 120 L285 155 L262 205 L242 192 L248 415 L152 415 L158 192 L138 205 L115 155 Z" fill="#E6E6FA" stroke="#673147" stroke-width="3" stroke-linejoin="round"/>
  <circle cx="200" cy="140" r="14" fill="#B76E79" fill-opacity="0.25"/>
  <text x="200" y="455" text-anchor="middle" fill="#673147" font-family="Georgia, serif" font-size="18" font-weight="bold">Boutique Churidar</text>
  <text x="200" y="480" text-anchor="middle" fill="#B76E79" font-family="sans-serif" font-size="13">Add Image_URL in Google Sheet</text>
</svg>
`)}`;

function FloralCorner({ className = '' }) {
  return (
    <svg
      viewBox="0 0 80 80"
      className={`w-12 h-12 pointer-events-none text-[#B76E79]/35 ${className}`}
      fill="none"
    >
      <path d="M4 4 H36 C20 4 4 20 4 36 Z" fill="currentColor" opacity="0.22" />
      <circle cx="18" cy="18" r="5" fill="currentColor" />
      <circle cx="29" cy="12" r="3" fill="#673147" opacity="0.5" />
      <circle cx="12" cy="29" r="3" fill="#673147" opacity="0.5" />
    </svg>
  );
}

function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToBag,
}) {
  const sizes = useMemo(() => {
    if (!product.Sizes_Available) return ['M', 'L', 'XL'];
    return String(product.Sizes_Available)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }, [product.Sizes_Available]);

  const [selectedSize, setSelectedSize] = useState(sizes[0] || 'M');
  const [imgSrc, setImgSrc] = useState(
    product.Image_URL && product.Image_URL.trim() !== ''
      ? product.Image_URL.trim()
      : PLACEHOLDER_DRESS_SVG
  );
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setSelectedSize(sizes[0] || 'M');
  }, [product.Product_ID, sizes]);

  useEffect(() => {
    setImgSrc(
      product.Image_URL && product.Image_URL.trim() !== ''
        ? product.Image_URL.trim()
        : PLACEHOLDER_DRESS_SVG
    );
  }, [product.Image_URL]);

  const isInStock =
    String(product.Stock_Status || 'In Stock')
      .trim()
      .toLowerCase() === 'in stock';

  const mrp = Number(product.MRP_Price) || 0;
  const offer = Number(product.Offer_Price) || mrp;
  const discountPct =
    mrp > offer && mrp > 0 ? Math.round(((mrp - offer) / mrp) * 100) : 0;

  const handleAdd = () => {
    if (!isInStock) return;
    onAddToBag(product, selectedSize);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div className="boutique-card relative rounded-2xl overflow-hidden transition-all duration-300 flex flex-col group">
      <div className="relative aspect-[3/4] bg-[#FFF0F5] overflow-hidden">
        <img
          src={imgSrc}
          alt={product.Product_Name}
          onError={() => setImgSrc(PLACEHOLDER_DRESS_SVG)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-white/90 backdrop-blur text-[#673147] border border-[#B76E79]/30">
            {product.Category || 'Churidar Set'}
          </span>
          {isInStock && product.Badge && (
            <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-gradient-to-r from-[#B76E79] to-[#673147] text-white shadow-sm">
              ✦ {product.Badge}
            </span>
          )}
          {!isInStock && (
            <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-stone-800/90 text-white">
              Out of Stock
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleWishlist(product.Product_ID)}
          aria-label="Toggle Wishlist"
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow hover:scale-105 transition"
        >
          <Heart
            className={`w-4 h-4 transition ${
              isWishlisted
                ? 'fill-[#673147] text-[#673147]'
                : 'text-[#B76E79]'
            }`}
          />
        </button>

        {discountPct > 0 && isInStock && (
          <div className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-md bg-[#E6E6FA] text-[#673147] text-xs font-semibold border border-[#B76E79]/30">
            {discountPct}% OFF
          </div>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between bg-white">
        <div>
          <h3 className="font-boutique text-lg font-semibold text-[#673147] leading-snug line-clamp-1">
            {product.Product_Name}
          </h3>
          <p className="text-xs text-[#673147]/70 mt-1 line-clamp-2">
            {product.Fabric_Details}
          </p>

          <div className="flex items-baseline gap-2.5 mt-3">
            <span className="text-xl font-bold text-[#673147]">
              ₹{offer.toLocaleString('en-IN')}
            </span>
            {mrp > offer && (
              <span className="text-xs line-through text-[#B76E79]">
                ₹{mrp.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <div className="mt-3">
            <span className="text-[11px] uppercase tracking-wider text-[#673147]/75 font-medium block mb-1.5">
              Select Size
            </span>
            <div className="flex flex-wrap gap-1.5">
              {sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  disabled={!isInStock}
                  onClick={() => setSelectedSize(sz)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                    selectedSize === sz
                      ? 'bg-[#673147] text-white border-[#673147]'
                      : 'bg-[#FFF0F5] text-[#673147] border-[#B76E79]/30 hover:border-[#673147]'
                  } disabled:opacity-40`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={!isInStock}
          onClick={handleAdd}
          className={`mt-4 w-full py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition ${
            !isInStock
              ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
              : justAdded
              ? 'bg-emerald-700 text-white'
              : 'bg-[#673147] hover:bg-[#4e2335] text-white shadow-sm'
          }`}
        >
          {!isInStock ? (
            'Sold Out'
          ) : justAdded ? (
            <>
              <Check className="w-4 h-4" /> Added to Bag
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" /> Add to Bag
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [storeConfig, setStoreConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('boutique_store_config_v1');
      return saved
        ? { ...DEFAULT_STORE_CONFIG, ...JSON.parse(saved) }
        : DEFAULT_STORE_CONFIG;
    } catch {
      return DEFAULT_STORE_CONFIG;
    }
  });

  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [loadingSheet, setLoadingSheet] = useState(false);
  const [sheetNotice, setSheetNotice] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Collections');
  const [searchQuery, setSearchQuery] = useState('');

  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('boutique_wishlist_v1') || '[]');
    } catch {
      return [];
    }
  });

  const [bag, setBag] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('boutique_bag_v1') || '[]');
    } catch {
      return [];
    }
  });

  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);
  const [isOwnerModalOpen, setIsOwnerModalOpen] = useState(false);

  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    address: '',
    pincode: '',
    paymentMode: 'UPI / Google Pay QR',
  });
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [orderSummary, setOrderSummary] = useState(null);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    localStorage.setItem('boutique_store_config_v1', JSON.stringify(storeConfig));
  }, [storeConfig]);

  useEffect(() => {
    localStorage.setItem('boutique_wishlist_v1', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('boutique_bag_v1', JSON.stringify(bag));
  }, [bag]);

  const fetchProductsFromSheet = async (urlToUse = storeConfig.sheetUrl) => {
    if (!urlToUse) return;
    setLoadingSheet(true);
    setSheetNotice('');
    try {
      const sep = urlToUse.includes('?') ? '&' : '?';
      const cacheBustedUrl = `${urlToUse}${sep}_t=${Date.now()}`;
      const res = await fetch(cacheBustedUrl);
      if (!res.ok) throw new Error('Sheet fetch failed');
      const csvText = await res.text();
      Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const validRows = (results.data || [])
            .filter((row) => row.Product_Name && String(row.Product_Name).trim() !== '')
            .map((row, idx) => ({
              Product_ID: String(row.Product_ID || `SKU${idx + 1}`).trim(),
              Category: String(row.Category || '3-Piece Set').trim(),
              Product_Name: String(row.Product_Name).trim(),
              Fabric_Details: String(row.Fabric_Details || 'Boutique Ethnic Wear').trim(),
              Sizes_Available: String(row.Sizes_Available || 'M, L, XL, XXL').trim(),
              MRP_Price: Number(String(row.MRP_Price || '').replace(/[^0-9.]/g, '')) || 0,
              Offer_Price: Number(String(row.Offer_Price || '').replace(/[^0-9.]/g, '')) || 0,
              Image_URL: String(row.Image_URL || '').trim(),
              Stock_Status: String(row.Stock_Status || 'In Stock').trim(),
              Badge: idx % 2 === 0 ? 'New Arrival' : 'Best Seller',
            }));

          if (validRows.length > 0) {
            setProducts(validRows);
            setSheetNotice(`Synced ${validRows.length} items from Google Sheet`);
          } else {
            setProducts(FALLBACK_PRODUCTS);
            setSheetNotice('Showing sample catalog (add rows in Google Sheet)');
          }
          setLoadingSheet(false);
        },
        error: () => {
          setProducts(FALLBACK_PRODUCTS);
          setSheetNotice('Using sample catalog');
          setLoadingSheet(false);
        },
      });
    } catch {
      setProducts(FALLBACK_PRODUCTS);
      setSheetNotice('Using sample catalog');
      setLoadingSheet(false);
    }
  };

  useEffect(() => {
    fetchProductsFromSheet(storeConfig.sheetUrl);
  }, []);

  const categories = ['All Collections', '2-Piece Set', '3-Piece Set', 'Under ₹999'];

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const price = Number(p.Offer_Price) || Number(p.MRP_Price) || 0;
      const matchesCat =
        selectedCategory === 'All Collections' ||
        (selectedCategory === 'Under ₹999' && price > 0 && price < 1000) ||
        String(p.Category).toLowerCase() === selectedCategory.toLowerCase();

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        String(p.Product_Name).toLowerCase().includes(q) ||
        String(p.Fabric_Details).toLowerCase().includes(q) ||
        String(p.Category).toLowerCase().includes(q);

      return matchesCat && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const toggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const addToBag = (product, size) => {
    const unitPrice = Number(product.Offer_Price) || Number(product.MRP_Price) || 0;
    setBag((prev) => {
      const idx = prev.findIndex(
        (item) => item.Product_ID === product.Product_ID && item.size === size
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], qty: updated[idx].qty + 1 };
        return updated;
      }
      return [
        ...prev,
        {
          Product_ID: product.Product_ID,
          Product_Name: product.Product_Name,
          Category: product.Category,
          size,
          price: unitPrice,
          qty: 1,
          Image_URL: product.Image_URL,
        },
      ];
    });
  };

  const updateQty = (index, delta) => {
    setBag((prev) =>
      prev
        .map((item, idx) =>
          idx === index ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromBag = (index) => {
    setBag((prev) => prev.filter((_, idx) => idx !== index));
  };

  const totalItems = bag.reduce((sum, item) => sum + item.qty, 0);
  const totalAmount = bag.reduce((sum, item) => sum + item.price * item.qty, 0);

  const isCod = customer.paymentMode === 'Cash on Delivery (COD)';
  const shippingCharge =
    totalItems === 0 ? 0 : isCod ? 100 : totalItems === 1 ? 50 : 60;
  const grandTotal = totalAmount + shippingCharge;

  const upiPayLink = `upi://pay?pa=${encodeURIComponent(
    storeConfig.upiId
  )}&pn=${encodeURIComponent(storeConfig.boutiqueName)}&am=${grandTotal}&cu=INR`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
    upiPayLink
  )}`;

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(storeConfig.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 1800);
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (bag.length === 0) {
      setFormError('Please add at least one Churidar set to your bag.');
      return;
    }
    if (!customer.name.trim() || !customer.phone.trim() || !customer.address.trim()) {
      setFormError('Please fill in Name, Mobile Number, and Delivery Address.');
      return;
    }
    setFormError('');

    const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const lines = [
      `✨ *New Order — ${storeConfig.boutiqueName}* ✨`,
      `Order ID: *${orderId}*`,
      ``,
      `👤 *Customer:* ${customer.name.trim()}`,
      `📞 *Mobile:* ${customer.phone.trim()}`,
      `📍 *Address:* ${customer.address.trim()}${
        customer.pincode ? ` - ${customer.pincode.trim()}` : ''
      }`,
      `💳 *Payment:* ${customer.paymentMode}`,
      ``,
      `👗 *Items Ordered:*`,
      ...bag.flatMap((item, i) => {
        const cleanImgUrl = String(item.Image_URL || '').trim();
        const itemLine = `${i + 1}. ${item.Product_Name} (Size: ${item.size}) x ${item.qty} = ₹${(
          item.price * item.qty
        ).toLocaleString('en-IN')}`;
        return cleanImgUrl
          ? [itemLine, `   🖼 Image: ${cleanImgUrl}`]
          : [itemLine];
      }),
      ``,
      `🧾 *Items Subtotal:* ₹${totalAmount.toLocaleString('en-IN')}`,
      `🚚 *Shipping Charge (${isCod ? 'COD' : `GPay/UPI - ${totalItems} pc${totalItems > 1 ? 's' : ''}`}):* ₹${shippingCharge.toLocaleString('en-IN')}`,
      `💰 *Total Amount:* ₹${grandTotal.toLocaleString('en-IN')}`,
    ];

    const waUrl = `https://wa.me/${String(
      storeConfig.whatsappNumber
    ).replace(/[^0-9]/g, '')}?text=${encodeURIComponent(lines.join('\n'))}`;
    setOrderSummary({
      orderId,
      items: [...bag],
      totalAmount,
      shippingCharge,
      grandTotal,
      customer: { ...customer },
      waUrl,
    });
    setBag([]);
  };

  const wishlistedProducts = products.filter((p) =>
    wishlist.includes(p.Product_ID)
  );

  return (
    <div className="min-h-screen bg-[#FFF0F5] text-[#2D141E] relative overflow-x-hidden">
      {/* Top Announcement Strip */}
      <div className="bg-[#673147] text-[#FFF0F5] text-xs py-2 px-4 text-center tracking-wide flex flex-wrap items-center justify-center gap-4">
        <span className="flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-[#E6E6FA]" /> Festive & Daily Readymade Churidar Sets
        </span>
        <span className="hidden sm:inline">•</span>
        <span className="flex items-center gap-1">
          <Truck className="w-3.5 h-3.5 text-[#E6E6FA]" /> Direct WhatsApp Order & UPI Support
        </span>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#B76E79]/25 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#B76E79] to-[#673147] flex items-center justify-center text-white font-boutique font-bold text-lg shadow">
              {storeConfig.boutiqueName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="font-boutique text-xl sm:text-2xl font-bold text-[#673147] leading-none">
                {storeConfig.boutiqueName}
              </h1>
              <p className="text-[11px] text-[#B76E79] font-medium mt-0.5">
                {storeConfig.tagline}
              </p>
            </div>
          </div>

          <div className="relative flex-1 max-w-md order-3 lg:order-2 w-full lg:w-auto">
            <Search className="w-4 h-4 text-[#B76E79] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cotton, rayon, 3-piece..."
              className="w-full pl-10 pr-4 py-2 rounded-full bg-[#FFF0F5] border border-[#B76E79]/35 text-sm text-[#673147] placeholder:text-[#673147]/50 focus:outline-none focus:border-[#673147]"
            />
          </div>

          <div className="flex items-center gap-2 order-2 lg:order-3">
            <button
              type="button"
              onClick={() => fetchProductsFromSheet(storeConfig.sheetUrl)}
              title="Refresh Google Sheet"
              className="p-2.5 rounded-full bg-[#E6E6FA]/70 hover:bg-[#E6E6FA] text-[#673147] transition"
            >
              <RefreshCw
                className={`w-4 h-4 ${loadingSheet ? 'animate-spin' : ''}`}
              />
            </button>

            <button
              type="button"
              onClick={() => setIsSizeChartOpen(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#FFF0F5] hover:bg-[#E6E6FA]/60 text-[#673147] text-xs font-medium border border-[#B76E79]/30 transition"
            >
              <Ruler className="w-3.5 h-3.5 text-[#B76E79]" /> Size Chart
            </button>

            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              className="relative p-2.5 rounded-full bg-[#FFF0F5] hover:bg-[#E6E6FA]/60 text-[#673147] border border-[#B76E79]/30 transition"
              aria-label="Wishlist"
            >
              <Heart className="w-4 h-4 text-[#673147]" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#B76E79] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsOwnerModalOpen(true)}
              className="p-2.5 rounded-full bg-[#FFF0F5] hover:bg-[#E6E6FA]/60 text-[#673147] border border-[#B76E79]/30 transition"
              title="Owner Settings"
            >
              <Settings className="w-4 h-4 text-[#673147]" />
            </button>

            <button
              type="button"
              onClick={() => {
                setOrderSummary(null);
                setIsBagOpen(true);
              }}
              className="relative flex items-center gap-2 px-4 py-2 rounded-full bg-[#673147] hover:bg-[#4e2335] text-white text-xs sm:text-sm font-semibold shadow transition"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Bag</span>
              <span className="px-2 py-0.5 rounded-full bg-[#E6E6FA] text-[#673147] text-xs font-bold">
                {totalItems}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#673147] via-[#8a4560] to-[#B76E79] text-white p-7 sm:p-12 shadow-xl">
          <FloralCorner className="top-0 left-0 rotate-0" />
          <FloralCorner className="bottom-0 right-0 rotate-180" />

          <div className="max-w-2xl relative z-10">
            <span className="inline-block px-3.5 py-1 rounded-full bg-white/15 backdrop-blur text-[#FFF0F5] text-xs font-medium mb-4 border border-white/25">
              ✦ Handpicked Women’s Ethnic Wear
            </span>
            <h2 className="font-boutique text-3xl sm:text-5xl font-bold leading-tight">
              Graceful Churidar Sets Crafted for Everyday & Festive Charm
            </h2>
            <p className="text-sm sm:text-base text-[#FFF0F5]/90 mt-3 max-w-xl">
              Explore soft cotton, embroidered rayon, and festive 2-piece & 3-piece sets in M to XXL sizes with instant WhatsApp ordering.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#collections"
                className="px-6 py-3 rounded-full bg-[#FFF0F5] text-[#673147] font-semibold text-sm hover:bg-[#E6E6FA] transition shadow"
              >
                Shop Collections
              </a>
              <button
                type="button"
                onClick={() => setIsSizeChartOpen(true)}
                className="px-5 py-3 rounded-full bg-white/15 hover:bg-white/25 text-white font-medium text-sm border border-white/30 transition"
              >
                View Size Guide
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Tabs & Catalog */}
      <main id="collections" className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition border ${
                  selectedCategory === cat
                    ? 'bg-[#673147] text-white border-[#673147] shadow'
                    : 'bg-white text-[#673147] border-[#B76E79]/35 hover:bg-[#E6E6FA]/50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {sheetNotice && (
            <div className="text-xs text-[#673147] bg-[#E6E6FA]/80 px-3.5 py-1.5 rounded-full border border-[#B76E79]/30">
              {sheetNotice}
            </div>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="boutique-card rounded-2xl p-10 text-center">
            <p className="font-boutique text-xl text-[#673147]">
              No Churidar sets match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All Collections');
                setSearchQuery('');
              }}
              className="mt-4 px-5 py-2 rounded-full bg-[#673147] text-white text-sm"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={`${product.Product_ID}-${product.Product_Name}`}
                product={product}
                isWishlisted={wishlist.includes(product.Product_ID)}
                onToggleWishlist={toggleWishlist}
                onAddToBag={addToBag}
              />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#B76E79]/25 mt-12 py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#673147]/80">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#B76E79]" />
            <span>
              <strong>{storeConfig.boutiqueName}</strong> • Quality Checked Ethnic Wear
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsSizeChartOpen(true)}
              className="underline hover:text-[#673147]"
            >
              Size Chart
            </button>
            <button
              type="button"
              onClick={() => setIsOwnerModalOpen(true)}
              className="underline hover:text-[#673147]"
            >
              Store Settings
            </button>
          </div>
        </div>
      </footer>

      {/* Shopping Bag & Checkout Drawer */}
      {isBagOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#FFF0F5] h-full shadow-2xl flex flex-col justify-between overflow-y-auto">
            <div className="p-5 bg-white border-b border-[#B76E79]/25 flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#673147]" />
                <h3 className="font-boutique text-xl font-bold text-[#673147]">
                  Your Shopping Bag
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsBagOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#FFF0F5] text-[#673147]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 flex-1 space-y-5">
              {orderSummary ? (
                <div className="bg-white rounded-2xl p-6 border border-[#B76E79]/35 shadow text-center space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h4 className="font-boutique text-2xl font-bold text-[#673147]">
                    Order Ready for WhatsApp!
                  </h4>
                  <p className="text-xs text-[#673147]/75">
                    Order Reference: <strong>{orderSummary.orderId}</strong>
                  </p>
                  <div className="text-left bg-[#FFF0F5] rounded-xl p-3.5 text-xs space-y-1.5">
                    <div>
                      <strong>Customer:</strong> {orderSummary.customer.name} (
                      {orderSummary.customer.phone})
                    </div>
                    <div>
                      <strong>Payment:</strong> {orderSummary.customer.paymentMode}
                    </div>
                    <div>
                      <strong>Items Subtotal:</strong> ₹
                      {orderSummary.totalAmount.toLocaleString('en-IN')}
                    </div>
                    <div>
                      <strong>Shipping Charge:</strong> ₹
                      {orderSummary.shippingCharge.toLocaleString('en-IN')}
                    </div>
                    <div>
                      <strong>Total Payable:</strong> ₹
                      {orderSummary.grandTotal.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <a
                    href={orderSummary.waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow"
                  >
                    <MessageCircle className="w-4 h-4" /> Send Order on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderSummary(null);
                      setIsBagOpen(false);
                    }}
                    className="w-full py-2 text-xs text-[#673147] underline"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : bag.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 text-center border border-[#B76E79]/25">
                  <p className="font-boutique text-lg text-[#673147]">
                    Your bag is currently empty.
                  </p>
                  <p className="text-xs text-[#673147]/70 mt-1">
                    Pick a size and tap Add to Bag on any Churidar set.
                  </p>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {bag.map((item, idx) => (
                      <div
                        key={`${item.Product_ID}-${item.size}-${idx}`}
                        className="bg-white rounded-xl p-3.5 border border-[#B76E79]/25 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <h4 className="font-semibold text-sm text-[#673147] truncate">
                            {item.Product_Name}
                          </h4>
                          <p className="text-xs text-[#B76E79]">
                            Size: <strong>{item.size}</strong> • ₹
                            {item.price.toLocaleString('en-IN')} each
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateQty(idx, -1)}
                            className="w-7 h-7 rounded-lg bg-[#FFF0F5] text-[#673147] flex items-center justify-center"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(idx, 1)}
                            className="w-7 h-7 rounded-lg bg-[#FFF0F5] text-[#673147] flex items-center justify-center"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromBag(idx)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Checkout Form */}
                  <form
                    onSubmit={handlePlaceOrder}
                    className="bg-white rounded-2xl p-4 border border-[#B76E79]/30 space-y-3"
                  >
                    <h4 className="font-boutique text-lg font-bold text-[#673147]">
                      Delivery & Payment Details
                    </h4>

                    {formError && (
                      <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-lg">
                        {formError}
                      </p>
                    )}

                    <input
                      type="text"
                      required
                      placeholder="Customer Full Name *"
                      value={customer.name}
                      onChange={(e) =>
                        setCustomer({ ...customer, name: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FFF0F5] border border-[#B76E79]/30 text-sm focus:outline-none focus:border-[#673147]"
                    />

                    <input
                      type="tel"
                      required
                      placeholder="Mobile Number (10 digits) *"
                      value={customer.phone}
                      onChange={(e) =>
                        setCustomer({ ...customer, phone: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FFF0F5] border border-[#B76E79]/30 text-sm focus:outline-none focus:border-[#673147]"
                    />

                    <textarea
                      rows={2}
                      required
                      placeholder="Complete Delivery Address *"
                      value={customer.address}
                      onChange={(e) =>
                        setCustomer({ ...customer, address: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FFF0F5] border border-[#B76E79]/30 text-sm focus:outline-none focus:border-[#673147]"
                    />

                    <input
                      type="text"
                      placeholder="Pincode (e.g., 625001)"
                      value={customer.pincode}
                      onChange={(e) =>
                        setCustomer({ ...customer, pincode: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FFF0F5] border border-[#B76E79]/30 text-sm focus:outline-none focus:border-[#673147]"
                    />

                    <div className="pt-1 space-y-2">
                      <span className="text-xs font-semibold text-[#673147] block">
                        Payment Mode
                      </span>
                      <label className="flex items-center gap-2 text-xs font-medium text-[#673147] cursor-pointer">
                        <input
                          type="radio"
                          name="paymentMode"
                          checked={customer.paymentMode === 'UPI / Google Pay QR'}
                          onChange={() =>
                            setCustomer({
                              ...customer,
                              paymentMode: 'UPI / Google Pay QR',
                            })
                          }
                        />
                        Google Pay / UPI QR Code (₹50 for 1 pc, ₹60 for 2+ pcs)
                      </label>
                      <label className="flex items-center gap-2 text-xs font-medium text-[#673147] cursor-pointer">
                        <input
                          type="radio"
                          name="paymentMode"
                          checked={customer.paymentMode === 'Cash on Delivery (COD)'}
                          onChange={() =>
                            setCustomer({
                              ...customer,
                              paymentMode: 'Cash on Delivery (COD)',
                            })
                          }
                        />
                        Cash on Delivery (COD) (₹100 Shipping)
                      </label>
                    </div>

                    {customer.paymentMode === 'UPI / Google Pay QR' && (
                      <div className="bg-[#FFF0F5] rounded-xl p-3.5 border border-[#B76E79]/30 text-center space-y-2">
                        <img
                          src={qrImageUrl}
                          alt="UPI Payment QR"
                          className="w-36 h-36 mx-auto rounded-lg bg-white p-1.5 border border-[#B76E79]/25"
                        />
                        <div className="flex items-center justify-center gap-2 text-xs">
                          <span className="font-mono text-[#673147]">
                            {storeConfig.upiId}
                          </span>
                          <button
                            type="button"
                            onClick={handleCopyUpi}
                            className="px-2 py-1 rounded bg-white border border-[#B76E79]/30 text-[#673147] flex items-center gap-1"
                          >
                            {copiedUpi ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" /> Copy
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="pt-2 border-t border-[#B76E79]/20 space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-[#673147]/80">
                        <span>Items Subtotal ({totalItems} {totalItems === 1 ? 'pc' : 'pcs'})</span>
                        <span>₹{totalAmount.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-[#673147]/80">
                        <span>
                          Shipping Charge ({isCod ? 'COD' : `GPay/UPI • ${totalItems} ${totalItems === 1 ? 'pc' : 'pcs'}`})
                        </span>
                        <span>₹{shippingCharge.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="pt-1 border-t border-[#B76E79]/15 flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#673147]">
                          Total Payable
                        </span>
                        <span className="text-xl font-bold text-[#673147]">
                          ₹{grandTotal.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-[#673147] hover:bg-[#4e2335] text-white font-semibold text-sm shadow transition"
                    >
                      Confirm & Prepare WhatsApp Order
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Wishlist Modal */}
      {isWishlistOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[#B76E79]/35 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-boutique text-xl font-bold text-[#673147]">
                Saved Wishlist ({wishlistedProducts.length})
              </h3>
              <button
                type="button"
                onClick={() => setIsWishlistOpen(false)}
                className="p-1 rounded-full hover:bg-[#FFF0F5]"
              >
                <X className="w-5 h-5 text-[#673147]" />
              </button>
            </div>
            {wishlistedProducts.length === 0 ? (
              <p className="text-sm text-[#673147]/70 py-4">
                Tap the heart icon on any dress to save it here.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-80 overflow-y-auto">
                {wishlistedProducts.map((item) => (
                  <div
                    key={item.Product_ID}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#FFF0F5]"
                  >
                    <div>
                      <div className="font-semibold text-sm text-[#673147]">
                        {item.Product_Name}
                      </div>
                      <div className="text-xs text-[#B76E79]">
                        ₹{(item.Offer_Price || item.MRP_Price).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        addToBag(item, (item.Sizes_Available || 'M').split(',')[0].trim());
                        setIsWishlistOpen(false);
                        setIsBagOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#673147] text-white text-xs font-medium"
                    >
                      Add to Bag
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Size Chart Modal */}
      {isSizeChartOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-[#B76E79]/35 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-boutique text-xl font-bold text-[#673147]">
                Churidar Size Guide (Inches)
              </h3>
              <button
                type="button"
                onClick={() => setIsSizeChartOpen(false)}
                className="p-1 rounded-full hover:bg-[#FFF0F5]"
              >
                <X className="w-5 h-5 text-[#673147]" />
              </button>
            </div>
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-[#FFF0F5] text-[#673147]">
                  <th className="p-2.5 rounded-tl-lg">Size</th>
                  <th className="p-2.5">Bust</th>
                  <th className="p-2.5">Waist</th>
                  <th className="p-2.5">Hip</th>
                  <th className="p-2.5 rounded-tr-lg">Length</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_CHART_DATA.map((row) => (
                  <tr key={row.size} className="border-b border-[#B76E79]/15">
                    <td className="p-2.5 font-bold text-[#673147]">{row.size}</td>
                    <td className="p-2.5">{row.bust}</td>
                    <td className="p-2.5">{row.waist}</td>
                    <td className="p-2.5">{row.hip}</td>
                    <td className="p-2.5">{row.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Owner Settings Modal */}
      {isOwnerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-[#B76E79]/35 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-boutique text-xl font-bold text-[#673147]">
                Boutique Owner Settings
              </h3>
              <button
                type="button"
                onClick={() => setIsOwnerModalOpen(false)}
                className="p-1 rounded-full hover:bg-[#FFF0F5]"
              >
                <X className="w-5 h-5 text-[#673147]" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-[#673147] block mb-1">
                  Boutique Name
                </label>
                <input
                  type="text"
                  value={storeConfig.boutiqueName}
                  onChange={(e) =>
                    setStoreConfig({ ...storeConfig, boutiqueName: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#FFF0F5] border border-[#B76E79]/30"
                />
              </div>
              <div>
                <label className="font-semibold text-[#673147] block mb-1">
                  WhatsApp Number (with country code, e.g. 919876543210)
                </label>
                <input
                  type="text"
                  value={storeConfig.whatsappNumber}
                  onChange={(e) =>
                    setStoreConfig({ ...storeConfig, whatsappNumber: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#FFF0F5] border border-[#B76E79]/30"
                />
              </div>
              <div>
                <label className="font-semibold text-[#673147] block mb-1">
                  UPI ID for QR Payments
                </label>
                <input
                  type="text"
                  value={storeConfig.upiId}
                  onChange={(e) =>
                    setStoreConfig({ ...storeConfig, upiId: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#FFF0F5] border border-[#B76E79]/30"
                />
              </div>
              <div>
                <label className="font-semibold text-[#673147] block mb-1">
                  Google Sheet CSV URL
                </label>
                <input
                  type="text"
                  value={storeConfig.sheetUrl}
                  onChange={(e) =>
                    setStoreConfig({ ...storeConfig, sheetUrl: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#FFF0F5] border border-[#B76E79]/30"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  fetchProductsFromSheet(storeConfig.sheetUrl);
                  setIsOwnerModalOpen(false);
                }}
                className="px-5 py-2 rounded-xl bg-[#673147] text-white text-xs font-semibold"
              >
                Save & Sync Sheet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
