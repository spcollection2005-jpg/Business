import React, { useState, useEffect } from "react";
import { ShoppingBag, Heart, RefreshCw, Search, X } from "lucide-react";

const DEFAULT_STORE_CONFIG = {
  boutiqueName: "SP Collections",
  whatsappNumber: "918883167626",
  upiId: "shopammu5@okhdfcbank",
  sheetCsvUrl:
    "https://docs.google.com/spreadsheets/d/1CfwxMZeN8tuck1f_8Ez6Vsk31eekrywlLmWR-gtfT2o/export?format=csv&gid=0",
};

const SIZE_LIST = ["M", "L", "XL", "XXL"];

const FALLBACK_PRODUCTS = [
  {
    id: 1,
    Category: "Cotton Sets",
    Product_Name: "Jaipur Cotton with Dupatta",
    Fabric_Details: "Pure Cotton",
    MRP_Price: "₹1,299",
    Offer_Price: "₹650",
    Image_URL: "",
    M_Qty: "1",
    L_Qty: "2",
    XL_Qty: "2",
    XXL_Qty: "3",
  },
  {
    id: 2,
    Category: "Rayon Sets",
    Product_Name: "Rayon Embroidery Work",
    Fabric_Details: "Rayon",
    MRP_Price: "₹899",
    Offer_Price: "₹699",
    Image_URL: "",
    M_Qty: "1",
    L_Qty: "2",
    XL_Qty: "2",
    XXL_Qty: "3",
  },
  {
    id: 3,
    Category: "Cotton Sets",
    Product_Name: "Jaipur Cotton with Dupatta",
    Fabric_Details: "Cotton",
    MRP_Price: "₹899",
    Offer_Price: "₹699",
    Image_URL: "",
    M_Qty: "1",
    L_Qty: "2",
    XL_Qty: "2",
    XXL_Qty: "3",
  },
];

function normalizeKey(key) {
  return String(key || "")
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function parseCsvText(csvText) {
  if (!csvText || typeof csvText !== "string") return [];
  const trimmedStart = csvText.trimStart().toLowerCase();
  if (trimmedStart.startsWith("<!doctype") || trimmedStart.startsWith("<html")) {
    return [];
  }

  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const splitRow = (row) => {
    const result = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (ch === '"') {
        if (inQuotes && row[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        result.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const rawHeaders = splitRow(lines[0]);
  const normHeaders = rawHeaders.map(normalizeKey);

  return lines
    .slice(1)
    .map((line, index) => {
      const cols = splitRow(line);
      const item = { id: index + 1 };
      rawHeaders.forEach((h, idx) => {
        const val = cols[idx] ?? "";
        item[h] = val;
        const nKey = normHeaders[idx];
        if (nKey) {
          item[nKey] = val;
        }
      });
      return item;
    })
    .filter((row) =>
      Object.entries(row).some(
        ([k, v]) => k !== "id" && String(v || "").trim() !== ""
      )
    );
}

function parseQtyValue(val) {
  if (val === undefined || val === null) return 0;
  const str = String(val).trim();
  if (!str) return 0;
  const cleaned = str.replace(/[^\d.-]/g, "");
  if (!cleaned || cleaned === "-" || cleaned === ".") return 0;
  const num = Number(cleaned);
  return Number.isNaN(num) ? 0 : Math.max(0, Math.floor(num));
}

function getField(product, possibleKeys) {
  for (const key of possibleKeys) {
    if (product[key] !== undefined && String(product[key]).trim() !== "") {
      return String(product[key]).trim();
    }
    const norm = normalizeKey(key);
    if (product[norm] !== undefined && String(product[norm]).trim() !== "") {
      return String(product[norm]).trim();
    }
  }
  return "";
}

function getSizeStockMap(product) {
  const map = {};
  SIZE_LIST.forEach((sz) => {
    const lower = sz.toLowerCase();
    const raw = getField(product, [
      `${sz}_Qty`,
      `${sz} Qty`,
      `${lower}_qty`,
      `${lower} qty`,
      `${lower}qty`,
      `${sz}_Stock`,
      `${lower}_stock`,
      `${sz}_Available`,
      `${lower}_available`,
      sz,
      lower,
    ]);

    if (raw !== "") {
      map[sz] = parseQtyValue(raw);
    } else {
      map[sz] = 0;
    }
  });
  return map;
}

function getTotalStock(sizeStockMap) {
  return SIZE_LIST.reduce((sum, sz) => sum + (sizeStockMap[sz] || 0), 0);
}

function parsePriceNumber(val) {
  const cleaned = String(val ?? "").replace(/[^\d.]/g, "");
  const num = Number(cleaned);
  return Number.isNaN(num) ? 0 : num;
}

function formatPriceDisplay(val) {
  const str = String(val ?? "").trim();
  if (!str) return "";
  if (str.startsWith("₹")) return str;
  const num = parsePriceNumber(str);
  return num > 0 ? `₹${num}` : str;
}

function buildUpiQrUrl(upiId, payeeName, amount) {
  const cleanAmount = Math.max(1, Number(amount) || 0);
  const upiUri = `upi://pay?pa=${encodeURIComponent(
    upiId
  )}&pn=${encodeURIComponent(payeeName)}&am=${cleanAmount}&cu=INR`;
  return `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
    upiUri
  )}`;
}

export default function App() {
  const storeConfig = DEFAULT_STORE_CONFIG;
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [wishlist, setWishlist] = useState([]);
  const [bag, setBag] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState({});
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [paymentMethod, setPaymentMethod] = useState("GPay");
  const [copiedUpi, setCopiedUpi] = useState(false);

  const loadProducts = async () => {
    if (!storeConfig.sheetCsvUrl) return;
    setLoading(true);
    try {
      const sep = storeConfig.sheetCsvUrl.includes("?") ? "&" : "?";
      const fetchUrl = `${storeConfig.sheetCsvUrl}${sep}_t=${Date.now()}`;
      const res = await fetch(fetchUrl, { cache: "no-store" });
      const text = await res.text();
      const parsed = parseCsvText(text);
      if (parsed.length > 0) {
        setProducts(parsed);
      }
    } catch (err) {
      console.error("Failed to load products:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const toggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleSelectSize = (productId, size, qty) => {
    if (qty <= 0) return;
    setSelectedSizes((prev) => ({ ...prev, [productId]: size }));
  };

  const addToBag = (product) => {
    const stockMap = getSizeStockMap(product);
    const chosenSize =
      selectedSizes[product.id] ||
      SIZE_LIST.find((sz) => stockMap[sz] > 0) ||
      "";
    const maxQtyForSize = chosenSize ? stockMap[chosenSize] || 0 : 0;
    if (!chosenSize || maxQtyForSize <= 0) return;

    setBag((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.id === product.id && item.selectedSize === chosenSize
      );
      if (existingIndex > -1) {
        const currentItem = prev[existingIndex];
        if (currentItem.qty >= maxQtyForSize) return prev;
        return prev.map((item, idx) =>
          idx === existingIndex ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, selectedSize: chosenSize, qty: 1 }];
    });
  };

  const removeFromBag = (indexToRemove) => {
    setBag((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const totalQty = bag.reduce((sum, item) => sum + item.qty, 0);

  const calculateShipping = (qty, method) => {
    if (qty <= 0) return 0;
    if (method === "COD") return 100;
    if (qty === 1) return 50;
    if (qty > 2) return 60;
    return 60;
  };

  const shippingCharge = calculateShipping(totalQty, paymentMethod);

  const subtotal = bag.reduce((sum, item) => {
    const rawPrice = getField(item, ["Offer_Price", "MRP_Price"]);
    return sum + parsePriceNumber(rawPrice) * item.qty;
  }, 0);

  const grandTotal = subtotal + shippingCharge;
  const qrImageUrl = buildUpiQrUrl(
    storeConfig.upiId,
    storeConfig.boutiqueName,
    grandTotal
  );

  const handleCopyUpi = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(storeConfig.upiId).catch(() => {});
    }
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleWhatsAppOrder = () => {
    const lines = bag.map((item, i) => {
      const rawPrice = getField(item, ["Offer_Price", "MRP_Price"]);
      const displayPrice = formatPriceDisplay(rawPrice);
      const prodName =
        getField(item, ["Product_Name", "Name", "Title"]) || "Dress";
      return `${i + 1}. ${prodName} (Size: ${item.selectedSize}) x${item.qty}${
        displayPrice ? ` - ${displayPrice}` : ""
      }`;
    });

    const paymentNote =
      paymentMethod === "COD"
        ? `Payment Mode: Cash on Delivery (Shipping: ₹${shippingCharge})`
        : `Payment Mode: GPay / UPI (UPI ID: ${storeConfig.upiId})`;

    const message = [
      `Hello *${storeConfig.boutiqueName}*, I would like to place an order:`,
      ...lines,
      paymentNote,
      `Subtotal: ₹${subtotal}`,
      `Shipping: ₹${shippingCharge}`,
      `Total: ₹${grandTotal}`,
    ].join("\n");

    const url = `https://wa.me/${storeConfig.whatsappNumber}?text=${encodeURIComponent(
      message
    )}`;
    window.open(url, "_blank");
  };

  const categories = [
    "All",
    ...Array.from(
      new Set(
        products
          .map((p) => getField(p, ["Category", "Type"]))
          .filter(Boolean)
      )
    ),
  ];

  const filteredProducts = products.filter((p) => {
    const cat = getField(p, ["Category", "Type"]);
    const matchesCat = selectedCategory === "All" || cat === selectedCategory;
    const q = searchQuery.toLowerCase();
    const name = getField(p, ["Product_Name", "Name", "Title"]).toLowerCase();
    const fabric = getField(p, [
      "Fabric_Details",
      "Fabric",
      "Description",
    ]).toLowerCase();
    const prodId = getField(p, ["Product_ID", "ID", "SKU"]).toLowerCase();
    const matchesSearch =
      !q ||
      name.includes(q) ||
      fabric.includes(q) ||
      cat.toLowerCase().includes(q) ||
      prodId.includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#FFF8FA] text-[#2D1B22]">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#F3D5DE] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-bold text-lg text-[#673147]">
            {storeConfig.boutiqueName}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadProducts}
            title="Refresh Catalog"
            className="p-2 rounded-full hover:bg-[#FFF0F5]"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            type="button"
            title="Wishlist"
            className="p-2 rounded-full hover:bg-[#FFF0F5] relative"
          >
            <Heart className="w-4 h-4" />
            {wishlist.length > 0 && (
              <span className="text-[10px] ml-0.5 font-semibold">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsBagOpen(true)}
            className="flex items-center gap-1.5 bg-[#673147] text-white px-3 py-1.5 rounded-full text-sm font-medium"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Bag</span>
            <span className="bg-white text-[#673147] rounded-full px-1.5 text-xs font-bold">
              {totalQty}
            </span>
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 pt-5">
        <div className="relative max-w-md mx-auto mb-4">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search cotton, rayon, 3-piece..."
            className="w-full pl-10 pr-4 py-2 rounded-full border border-[#E5C2CE] bg-white text-sm focus:outline-none"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${
                selectedCategory === cat
                  ? "bg-[#673147] text-white"
                  : "bg-white text-[#673147] border border-[#E5C2CE]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-12">
          {filteredProducts.map((product) => {
            const isWished = wishlist.includes(product.id);
            const stockMap = getSizeStockMap(product);
            const totalStock = getTotalStock(stockMap);
            const isAnyInStock = totalStock > 0;

            const currentSelected = selectedSizes[product.id];
            const activeSize =
              currentSelected && stockMap[currentSelected] > 0
                ? currentSelected
                : SIZE_LIST.find((sz) => stockMap[sz] > 0) || "";

            const activeSizeQty = activeSize ? stockMap[activeSize] || 0 : 0;

            const imageUrl = getField(product, [
              "Image_URL",
              "Image URL",
              "Image",
              "Photo_URL",
            ]);
            const categoryText = getField(product, ["Category", "Type"]);
            const productName = getField(product, [
              "Product_Name",
              "Name",
              "Title",
            ]);
            const fabricDetails = getField(product, [
              "Fabric_Details",
              "Fabric",
              "Description",
            ]);
            const offerPrice = getField(product, ["Offer_Price", "Offer Price"]);
            const mrpPrice = getField(product, ["MRP_Price", "MRP Price", "MRP"]);

            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-[#F3D5DE] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[3/4] bg-[#FDF2F6]">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={productName || "Dress"}
                        className={`w-full h-full object-cover ${
                          !isAnyInStock ? "opacity-60" : ""
                        }`}
                      />
                    ) : null}

                    <span
                      className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        isAnyInStock
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {isAnyInStock
                        ? `In Stock (${totalStock})`
                        : "Out of Stock"}
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      className="absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isWished
                            ? "fill-[#673147] text-[#673147]"
                            : "text-[#673147]"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-3">
                    {categoryText && (
                      <p className="text-[11px] text-[#8E5A6E]">
                        {categoryText}
                      </p>
                    )}
                    <h3 className="font-semibold text-sm line-clamp-1">
                      {productName || `Item #${product.id}`}
                    </h3>
                    {fabricDetails && (
                      <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                        {fabricDetails}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-1.5 mt-2.5">
                      {SIZE_LIST.map((sz) => {
                        const qty = stockMap[sz] || 0;
                        const hasStock = qty > 0;
                        const isSelected = activeSize === sz && hasStock;
                        return (
                          <button
                            key={sz}
                            type="button"
                            disabled={!hasStock}
                            onClick={() => handleSelectSize(product.id, sz, qty)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-semibold border flex items-center justify-between ${
                              !hasStock
                                ? "bg-gray-100 text-gray-400 border-gray-200 line-through cursor-not-allowed"
                                : isSelected
                                ? "bg-[#673147] text-white border-[#673147]"
                                : "bg-white text-[#673147] border-[#E5C2CE]"
                            }`}
                          >
                            <span>{sz}</span>
                            <span>{hasStock ? `${qty} left` : "Out"}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2 mt-2.5">
                      <span className="font-bold text-sm text-[#673147]">
                        {formatPriceDisplay(offerPrice || mrpPrice)}
                      </span>
                      {offerPrice && mrpPrice && (
                        <span className="text-xs line-through text-gray-400">
                          {formatPriceDisplay(mrpPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-3 pb-3">
                  <button
                    type="button"
                    disabled={!isAnyInStock || activeSizeQty <= 0}
                    onClick={() => addToBag(product)}
                    className={`w-full py-2 rounded-xl text-xs font-semibold ${
                      isAnyInStock && activeSizeQty > 0
                        ? "bg-[#673147] text-white"
                        : "bg-gray-200 text-gray-500 cursor-not-allowed"
                    }`}
                  >
                    {isAnyInStock
                      ? `Add ${activeSize} to Bag`
                      : "Out of Stock"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {isBagOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full p-5 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between border-b pb-3 mb-4">
                <h2 className="font-bold text-lg text-[#673147]">Your Bag</h2>
                <button type="button" onClick={() => setIsBagOpen(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>

              {bag.length === 0 ? (
                <p className="text-sm text-gray-500">Your bag is empty.</p>
              ) : (
                <div className="space-y-3">
                  {bag.map((item, idx) => {
                    const itemName =
                      getField(item, ["Product_Name", "Name", "Title"]) ||
                      "Dress";
                    const itemPrice = formatPriceDisplay(
                      getField(item, ["Offer_Price", "MRP_Price"])
                    );
                    return (
                      <div
                        key={`${item.id}-${item.selectedSize}-${idx}`}
                        className="flex items-center justify-between border-b pb-2 text-sm"
                      >
                        <div>
                          <p className="font-semibold">{itemName}</p>
                          <p className="text-xs text-gray-500">
                            Size: {item.selectedSize} | Qty: {item.qty}
                            {itemPrice ? ` × ${itemPrice}` : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromBag(idx)}
                          className="text-xs text-red-600"
                        >
                          Remove
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {bag.length > 0 && (
              <div className="border-t pt-4 space-y-3">
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("GPay")}
                    className={`flex-1 py-2 rounded-lg border font-medium ${
                      paymentMethod === "GPay"
                        ? "bg-[#673147] text-white border-[#673147]"
                        : "bg-white text-[#673147]"
                    }`}
                  >
                    GPay / UPI
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("COD")}
                    className={`flex-1 py-2 rounded-lg border font-medium ${
                      paymentMethod === "COD"
                        ? "bg-[#673147] text-white border-[#673147]"
                        : "bg-white text-[#673147]"
                    }`}
                  >
                    Cash on Delivery
                  </button>
                </div>

                {paymentMethod === "GPay" ? (
                  <div className="bg-[#FFF8FA] border border-[#F3D5DE] p-3 rounded-xl text-xs space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="break-all">
                        <strong>UPI ID:</strong> {storeConfig.upiId}
                      </p>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="px-2.5 py-1 rounded-md bg-[#673147] text-white text-[11px] font-semibold shrink-0"
                      >
                        {copiedUpi ? "Copied" : "Copy"}
                      </button>
                    </div>

                    <div className="flex flex-col items-center justify-center bg-white p-2.5 rounded-lg border border-[#F3D5DE]">
                      <img
                        src={qrImageUrl}
                        alt="UPI Scan QR Code"
                        className="w-36 h-36 object-contain"
                      />
                      <p className="text-[11px] text-[#673147] font-semibold mt-1">
                        Scan & Pay ₹{grandTotal} ({storeConfig.upiId})
                      </p>
                      <p className="text-[10px] text-gray-500">
                        Payment screenshot-ஐ WhatsApp-ல் அனுப்பவும்
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[#FFF8FA] border border-[#F3D5DE] p-3 rounded-xl text-xs space-y-1">
                    <p className="font-semibold text-[#673147]">
                      Cash on Delivery (COD)
                    </p>
                    <p className="text-gray-600">
                      COD டெலிவரி கட்டணம் ₹100 சேர்க்கப்பட்டுள்ளது. ஆர்டர் உறுதி செய்த பிறகு WhatsApp-ல் உங்கள் முழு முகவரியை அனுப்பவும்.
                    </p>
                  </div>
                )}

                <div className="bg-[#FFF8FA] p-3 rounded-xl text-xs space-y-1">
                  <p>Subtotal: ₹{subtotal}</p>
                  <p>Shipping: ₹{shippingCharge}</p>
                  <p className="font-bold text-sm text-[#673147]">
                    Total: ₹{grandTotal}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleWhatsAppOrder}
                  className="w-full py-2.5 rounded-xl bg-[#25D366] text-white font-semibold text-sm"
                >
                  Order on WhatsApp
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
