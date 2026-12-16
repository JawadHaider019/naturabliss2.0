// PromoProductPicker.jsx - choose up to 4 products to feature under a promo banner.
import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";

const MAX_PRODUCTS = 4;

const api = axios.create({ baseURL: `${import.meta.env.VITE_BACKEND_URL}`, timeout: 10000 });

// The product list is the same for every banner card on the page, so it is fetched once and
// shared instead of once per card.
let productCache = null;
let productRequest = null;

const loadProducts = async () => {
  if (productCache) return productCache;
  if (!productRequest) {
    productRequest = api
      .get("/api/product/list")
      .then((res) => {
        const list = res.data?.products || res.data?.data || [];
        productCache = list.filter((p) => p && p._id);
        return productCache;
      })
      .finally(() => {
        productRequest = null;
      });
  }
  return productRequest;
};

const thumb = (p) => (Array.isArray(p.image) ? p.image[0] : p.image) || "";

/**
 * value    array of product ids, in display order
 * onChange called with the next array of ids
 */
const PromoProductPicker = ({ value = [], onChange }) => {
  const [products, setProducts] = useState(productCache || []);
  const [loading, setLoading] = useState(!productCache);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    if (productCache) return undefined;

    loadProducts()
      .then((list) => {
        if (!cancelled) setProducts(list);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load products. Check that the backend is running.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const byId = useMemo(() => new Map(products.map((p) => [String(p._id), p])), [products]);

  // Selected products keep the admin's chosen order, which is the order they render on the site.
  const selected = useMemo(
    () => value.map((id) => byId.get(String(id))).filter(Boolean),
    [value, byId]
  );

  const results = useMemo(() => {
    const q = search.trim().toLowerCase();
    const available = products.filter((p) => !value.map(String).includes(String(p._id)));
    if (!q) return available.slice(0, 8);
    return available
      .filter((p) => `${p.name || ""} ${p.category || ""}`.toLowerCase().includes(q))
      .slice(0, 8);
  }, [products, value, search]);

  const atLimit = value.length >= MAX_PRODUCTS;

  const add = (id) => {
    if (atLimit) return;
    onChange([...value.map(String), String(id)]);
    setSearch("");
  };

  const remove = (id) => onChange(value.map(String).filter((v) => v !== String(id)));

  const move = (from, to) => {
    if (to < 0 || to >= value.length) return;
    const next = value.map(String);
    [next[from], next[to]] = [next[to], next[from]];
    onChange(next);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Featured Products{" "}
        <span className="text-xs text-gray-500">
          ({value.length}/{MAX_PRODUCTS} chosen, shown in this order)
        </span>
      </label>

      {error && <p className="text-xs text-red-600 mb-2">{error}</p>}
      {loading && <p className="text-xs text-gray-500 mb-2">Loading products…</p>}

      {/* Chosen products */}
      {selected.length > 0 && (
        <ul className="space-y-2 mb-3">
          {selected.map((p, i) => (
            <li
              key={p._id}
              className="flex items-center gap-3 p-2 rounded-xl border border-[#E8EFE2] bg-[#F5F8F2]/50"
            >
              {thumb(p) ? (
                <img src={thumb(p)} alt="" className="w-10 h-10 object-cover rounded-lg border" />
              ) : (
                <div className="w-10 h-10 rounded-lg border bg-gray-100" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{p.name}</p>
                <p className="text-xs text-gray-500 truncate">
                  {p.category}
                  {p.status && p.status !== "published" && (
                    <span className="ml-2 text-amber-600">
                      {p.status} — it will not show on the site until published
                    </span>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => move(i, i - 1)}
                  disabled={i === 0}
                  className="bg-gray-200 text-gray-700 p-1 hover:bg-gray-300 disabled:opacity-30 text-xs"
                  title="Move up"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => move(i, i + 1)}
                  disabled={i === selected.length - 1}
                  className="bg-gray-200 text-gray-700 p-1 hover:bg-gray-300 disabled:opacity-30 text-xs"
                  title="Move down"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => remove(p._id)}
                  className="ml-1 px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded-lg"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Search and add */}
      {atLimit ? (
        <p className="text-xs text-gray-500">
          Maximum of {MAX_PRODUCTS} products reached. Remove one to choose another.
        </p>
      ) : (
        <>
          <input
            type="text"
            placeholder="Search products by name or category…"
            className="w-full p-2.5 rounded-xl border border-[#E8EFE2] focus:outline-none focus:border-[#587a3b] text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {results.length > 0 && (
            <ul className="mt-2 max-h-56 overflow-y-auto rounded-xl border border-[#E8EFE2] divide-y divide-[#E8EFE2]">
              {results.map((p) => (
                <li key={p._id}>
                  <button
                    type="button"
                    onClick={() => add(p._id)}
                    className="w-full flex items-center gap-3 p-2 text-left hover:bg-[#F5F8F2]"
                  >
                    {thumb(p) ? (
                      <img src={thumb(p)} alt="" className="w-8 h-8 object-cover rounded border" />
                    ) : (
                      <div className="w-8 h-8 rounded border bg-gray-100" />
                    )}
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm text-gray-800 truncate">{p.name}</span>
                      <span className="block text-xs text-gray-500 truncate">{p.category}</span>
                    </span>
                    <span className="text-xs text-[#587a3b] font-medium">Add</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {!loading && search.trim() && results.length === 0 && (
            <p className="mt-2 text-xs text-gray-500">No products match “{search.trim()}”.</p>
          )}
        </>
      )}
    </div>
  );
};

export default PromoProductPicker;
