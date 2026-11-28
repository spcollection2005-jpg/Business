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
  boutiqueName: 'Aaradhya Boutique',
  tagline: 'Readymade 2-Piece & 3-Piece Churidar Sets',
  whatsappNumber: '919876543210',
  upiId: 'aaradhyaboutique@okicici',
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
              鉁� {product.Badge}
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
              鈧箋offer.toLocaleString('en-IN')}
            </span>
            {mrp > offer && (
              <span className="text-xs line-through text-[#B76E79]">
                鈧箋mrp.toLocaleString('en-IN')}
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

  const categories = ['All Collections', '2-Piece Set', '3-Piece Set', 'Under 鈧�999'];

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const price = Number(p.Offer_Price) || Number(p.MRP_Price) || 0;
      const matchesCat =
        selectedCategory === 'All Collections' ||
        (selectedCategory === 'Under 鈧�999' && price > 0 && price < 1000) ||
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

  const upiPayLink = `upi://pay?pa=${encodeURIComponent(
    storeConfig.upiId
  )}&pn=${encodeURIComponent(storeConfig.boutiqueName)}&am=${totalAmount}&cu=INR`;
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
      `鉁� *New Order 鈥� ${storeConfig.boutiqueName}* 鉁╜,
      `Order ID: *${orderId}*`,
      ``,
      `馃懁 *Customer:* ${customer.name.trim()}`,
      `馃摓 *Mobile:* ${customer.phone.trim()}`,
      `馃搷 *Address:* ${customer.address.trim()}${
        customer.pincode ? ` - ${customer.pincode.trim()}` : ''
      }`,
      `馃挸 *Payment:* ${customer.paymentMode}`,
      ``,
      `馃憲 *Items Ordered:*`,
      ...bag.map(
        (item, i) =>
          `${i + 1}. ${item.Product_Name} (Size: ${item.size}) x ${item.qty} = 鈧�${(
            item.price * item.qty
          ).toLocaleString('en-IN')}`
      ),
      ``,
      `馃挵 *Total Amount:* 鈧�${totalAmount.toLocaleString('en-IN')}`,
    ];

    const waUrl = `https://wa.me/${String(
      storeConfig.whatsappNumber
    ).replace(/[^0-9]/g, '')}?text=${encodeURIComponent(lines.join('
'))}`;

    setOrderSummary({
      orderId,
      items: [...bag],
      totalAmount,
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
        <span className="hidden sm:inline">鈥�</span>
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
              onChange={(e) => setSearchQuery
