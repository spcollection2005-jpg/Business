import React, { useState, useEffect, useMemo } from "react";

const STORE_NAME = "எஸ்பி கலெக்ஷன்";
const WHATSAPP_NUMBER = "919876543210"; // உங்க WhatsApp நம்பரை மாத்திக்கோங்க
const SHEET_CSV_URL = ""; // Google Sheet Published CSV URL இருந்தா இங்க போடுங்க

const INITIAL_PRODUCTS = [
  {
    id: "SP-101",
    name: "Cotton Kurti Set",
    price: 799,
    image: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=600&q=80",
    inStock: true,
  },
  {
    id: "SP-102",
    name: "Festive Designer Kurti",
    price: 1199,
    image: "https://images.unsplash.com/photo-1610030469983-98e56b42c445?auto=format&fit=crop&w=600&q=80",
    inStock: true,
  },
  {
    id: "SP-103",
    name: "Daily Wear Printed Top",
    price: 549,
    image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=600&q=80",
    inStock: true,
  },
];

// Shipping Rule:
// - 2 பீஸுக்கு மேல (> 2): Free Shipping (₹0)
// - 2 பீஸ் வரை (1 அல்லது 2 பீஸ்): ₹50 Shipping
export function getShippingCharge(totalPieces) {
  const pieces = Number(totalPieces) || 0;
  if (pieces <= 0) return 0;
  if (pieces > 2) return 0;
  return 50;
}

export function createWhatsAppLink({
  customerName,
  customerPhone,
  customerAddress,
  cart,
  subtotal,
  shipping,
  total,
}) {
  const itemLines = cart
    .map((item, idx) => `${idx + 1}. ${item.name} x ${item.qty} = ₹${item.price * item.qty}`)
    .join("\n");

  const text = [
    `*${STORE_NAME} - Order (GPay Only)*`,
    "----------------------",
    `Name: ${customerName}`,
    `Phone: ${customerPhone}`,
    `Address: ${customerAddress}`,
    "----------------------",
    itemLines,
    "----------------------",
    `Subtotal: ₹${subtotal}`,
    `Shipping: ${shipping === 0 ? "FREE (₹0)" : `₹${shipping}`}`,
    `*Total Payable (GPay): ₹${total}*`,
    "Payment: GPay Only (No COD)",
  ].join("\n");

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export default function App() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [alertText, setAlertText] = useState("");

  useEffect(() => {
    if (!SHEET_CSV_URL) return;
    fetch(SHEET_CSV_URL)
      .then((r) => r.text())
      .then((csv) => {
        const rows = csv
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean);
        if (rows.length <= 1) return;

        const items = rows.slice(1).map((line, i) => {
          const cols = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
          return {
            id: cols[0] || `SP-${i + 1}`,
            name: cols[1] || "Dress",
            price: Number(cols[2]) || 0,
            image: cols[3] || INITIAL_PRODUCTS[0].image,
            inStock: (cols[4] || "true").toLowerCase() !== "false",
          };
        });

        const valid = items.filter((p) => p.name && p.price > 0 && p.inStock);
        if (valid.length > 0) setProducts(valid);
      })
      .catch(() => {});
  }, []);

  const addItem = (product) => {
    setAlertText("");
    setCart((prev) => {
      const found = prev.find((x) => x.id === product.id);
      if (found) {
        return prev.map((x) => (x.id === product.id ? { ...x, qty: x.qty + 1 } : x));
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const changeQty = (id, diff) => {
    setAlertText("");
    setCart((prev) =>
      prev
        .map((x) => (x.id === id ? { ...x, qty: x.qty + diff } : x))
        .filter((x) => x.qty > 0)
    );
  };

  const totalPieces = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );

  const shipping = useMemo(() => getShippingCharge(totalPieces), [totalPieces]);
  const total = subtotal + shipping;

  const onSubmitOrder = (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      setAlertText("முதலில் ஏதாவது ஒரு டிரஸ் சேர்க்கவும்.");
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      setAlertText("பெயர், போன் நம்பர், அட்ரஸ் மூன்றையும் நிரப்பவும்.");
      return;
    }

    const url = createWhatsAppLink({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      cart,
      subtotal,
      shipping,
      total,
    });

    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 20, fontFamily: "sans-serif" }}>
      <div style={{ borderBottom: "1px solid #e5e7eb", paddingBottom: 12, marginBottom: 20 }}>
        <h1 style={{ margin: 0 }}>{STORE_NAME}</h1>
        <p style={{ margin: "6px 0 0" }}>
          <strong>GPay Only (No COD)</strong> | 2 பீஸ் வரை: <strong>₹50 Shipping</strong> | 2 பீஸுக்கு மேல: <strong>Free Shipping</strong>
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 16, marginBottom: 24 }}>
        {products.map((p) => (
          <div key={p.id} style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: 12 }}>
            <img
              src={p.image}
              alt={p.name}
              style={{ width: "100%", height: 210, objectFit: "cover", borderRadius: 8 }}
            />
            <h3 style={{ margin: "10px 0 4px" }}>{p.name}</h3>
            <p style={{ margin: "0 0 10px", fontWeight: 700 }}>₹{p.price}</p>
            <button
              type="button"
              onClick={() => addItem(p)}
              style={{ padding: "8px 14px", borderRadius: 6, border: "none", background: "#111827", color: "#fff", cursor: "pointer" }}
            >
              Add to Cart
            </button>
          </div>
        ))}
      </div>

      <div style={{ border: "1px solid #d1d5db", borderRadius: 10, padding: 16, background: "#f9fafb" }}>
        <h2 style={{ marginTop: 0 }}>Cart & Checkout (GPay Only)</h2>

        {cart.length === 0 ? (
          <p>Cart காலியாக உள்ளது.</p>
        ) : (
          <div>
            {cart.map((item) => (
              <div
                key={item.id}
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #e5e7eb" }}
              >
                <div>
                  <strong>{item.name}</strong> — ₹{item.price} x {item.qty} = <strong>₹{item.price * item.qty}</strong>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <button type="button" onClick={() => changeQty(item.id, -1)}>-</button>
                  <span>{item.qty}</span>
                  <button type="button" onClick={() => changeQty(item.id, 1)}>+</button>
                </div>
              </div>
            ))}

            <div style={{ marginTop: 14, lineHeight: 1.8 }}>
              <div>Total Pieces: <strong>{totalPieces}</strong></div>
              <div>Subtotal: <strong>₹{subtotal}</strong></div>
              <div>Shipping: <strong>{shipping === 0 ? "FREE (₹0)" : `₹${shipping}`}</strong></div>
              <div>Payment Mode: <strong>GPay Only (COD கிடையாது)</strong></div>
              <div style={{ fontSize: 18, marginTop: 4 }}>
                Total Payable (GPay): <strong>₹{total}</strong>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={onSubmitOrder} style={{ marginTop: 16, display: "grid", gap: 10 }}>
          <input
            type="text"
            placeholder="உங்கள் பெயர்"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            style={{ padding: 10, borderRadius: 6, border: "1px solid #cbd5e1" }}
          />
          <input
            type="tel"
            placeholder="போன் நம்பர்"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            style={{ padding: 10, borderRadius: 6, border: "1px solid #cbd5e1" }}
          />
          <textarea
            placeholder="முழு அட்ரஸ்"
            rows={3}
            value={customerAddress}
            onChange={(e) => setCustomerAddress(e.target.value)}
            style={{ padding: 10, borderRadius: 6, border: "1px solid #cbd5e1" }}
          />
          {alertText && <p style={{ color: "#b91c1c", margin: 0 }}>{alertText}</p>}
          <button
            type="submit"
            style={{ padding: "12px 16px", borderRadius: 8, border: "none", background: "#15803d", color: "#fff", fontWeight: 600, cursor: "pointer" }}
          >
            WhatsApp-ல் ஆர்டர் அனுப்பவும் (GPay Only)
          </button>
        </form>
      </div>
    </div>
  );
}
