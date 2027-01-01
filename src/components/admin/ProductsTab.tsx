import React, { useState, useMemo, useRef } from 'react';
import { Plus, Copy, Trash2, Search, X, ArrowUpRight, Pencil } from 'lucide-react';
import { Product, ProductCategory, ProductSize } from '../../types';
import { teeImg, jacketImg } from '../../data/products';
import { TextField, TextAreaField, ImagePicker } from './AdminField';

const PRODUCT_CATEGORIES: ProductCategory[] = [
  'ESSENTIALS',
  'OUTERWEAR',
  'TAILORING',
  'KNITWEAR',
  'ACCESSORIES'
];

const ALL_SIZES: ProductSize[] = ['XS', 'S', 'M', 'L', 'XL', 'ONE SIZE'];

interface ProductsTabProps {
  products: Product[];
  onChange: (next: Product[], summary: string) => void;
  onPreviewShop: () => void;
}

export const ProductsTab: React.FC<ProductsTabProps> = ({
  products,
  onChange,
  onPreviewShop
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ProductCategory>('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const editorRef = useRef<HTMLDivElement | null>(null);

  const openEditor = (id: string) => {
    setEditingId(id);
    if (window.innerWidth < 1280) {
      setTimeout(() => {
        editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat = categoryFilter === 'ALL' || p.category === categoryFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.colorName.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, search, categoryFilter]);

  const activeProduct = products.find((p) => p.id === editingId) || null;

  const updateProduct = (id: string, patch: Partial<Product>, summary?: string) => {
    const next = products.map((p) => (p.id === id ? { ...p, ...patch } : p));
    onChange(next, summary || `Updated product ${activeProduct?.name || id}`);
  };

  const handleAddProduct = () => {
    const nextNum = products.length + 1;
    const code = `E${String(nextNum).padStart(2, '0')}`;
    const newProduct: Product = {
      id: `item-${Date.now()}`,
      code,
      name: 'NEW SILHOUETTE',
      price: 1499,
      category: 'ESSENTIALS',
      color: '#0B0B0A',
      colorName: 'OBSIDIAN',
      description: 'Draft garment description. Edit copy, pricing, sizing, and imagery here.',
      details: {
        material: '100% heavyweight organic cotton (280gsm).',
        fit: 'Relaxed architectural silhouette designed for fluid movement.',
        care: 'Cold gentle wash inside out. Dry flat.',
        shipping: 'Complimentary South African shipping on orders above R2,500.'
      },
      sizes: ['S', 'M', 'L', 'XL'],
      primaryImage: teeImg,
      secondaryImage: jacketImg,
      isNewArrival: true,
      isEssential: false
    };
    onChange([newProduct, ...products], `Added product ${code} ${newProduct.name}`);
    openEditor(newProduct.id);
  };

  const handleDuplicate = (product: Product) => {
    const copy: Product = {
      ...product,
      id: `item-${Date.now()}`,
      code: `${product.code}B`,
      name: `${product.name} COPY`,
      details: { ...product.details },
      sizes: [...product.sizes]
    };
    onChange([copy, ...products], `Duplicated ${product.name}`);
    openEditor(copy.id);
  };

  const handleDelete = (product: Product) => {
    onChange(
      products.filter((p) => p.id !== product.id),
      `Deleted product ${product.name}`
    );
    if (editingId === product.id) setEditingId(null);
    setConfirmDeleteId(null);
  };

  const toggleSize = (product: Product, size: ProductSize) => {
    const has = product.sizes.includes(size);
    const nextSizes = has
      ? product.sizes.filter((s) => s !== size)
      : [...product.sizes, size];
    if (nextSizes.length === 0) return;
    updateProduct(product.id, { sizes: nextSizes }, `Updated sizes for ${product.name}`);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 max-w-xl">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-[#77736D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, code, or colour"
              className="w-full bg-[#121210] border border-[#252422] pl-9 pr-3 py-2 text-xs text-[#F3F0E9] placeholder-[#77736D] focus:border-[#C9BDAA] focus:outline-none"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | ProductCategory)}
            className="bg-[#121210] border border-[#252422] px-3 py-2 text-xs text-[#F3F0E9] focus:border-[#C9BDAA] focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Categories</option>
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onPreviewShop}
            className="px-3.5 py-2 border border-[#252422] hover:border-[#C9BDAA] text-[11px] font-mono uppercase tracking-wider text-[#C9BDAA] hover:text-[#F3F0E9] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span>View Shop</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleAddProduct}
            className="px-4 py-2 bg-[#F3F0E9] hover:bg-[#C9BDAA] text-[#0B0B0A] text-[11px] font-mono uppercase tracking-wider font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Main Split: Table + Live Editor */}
      <div className={`grid grid-cols-1 ${activeProduct ? 'xl:grid-cols-12' : ''} gap-6 items-start`}>
        {/* Product Table */}
        <div className={`${activeProduct ? 'xl:col-span-7' : ''} bg-[#121210] border border-[#252422] overflow-x-auto`}>
          {filtered.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="font-serif text-xl uppercase text-[#F3F0E9]">No matching products</p>
              <p className="text-xs text-[#77736D]">Try clearing your search or adding a new piece.</p>
              <button
                onClick={() => {
                  setSearch('');
                  setCategoryFilter('ALL');
                }}
                className="px-4 py-2 border border-[#252422] text-xs font-mono text-[#C9BDAA] hover:text-[#F3F0E9] uppercase cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-[#252422] text-[10px] font-mono uppercase tracking-[0.15em] text-[#77736D]">
                  <th className="py-3 px-4 font-normal">Item</th>
                  <th className="py-3 px-3 font-normal">Category</th>
                  <th className="py-3 px-3 font-normal">Flags</th>
                  <th className="py-3 px-3 font-normal text-right">Price</th>
                  <th className="py-3 px-4 font-normal text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#252422] text-xs">
                {filtered.map((product) => {
                  const isSelected = editingId === product.id;
                  const flags = [
                    product.isNewArrival ? 'New' : null,
                    product.isEssential ? 'Essential' : null
                  ].filter(Boolean);

                  return (
                    <tr
                      key={product.id}
                      onClick={() => openEditor(product.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#1A1A17]' : 'hover:bg-[#161614]'
                      }`}
                    >
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={product.primaryImage}
                            alt={product.name}
                            className="w-9 h-11 object-cover border border-[#252422] shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-sans text-[#F3F0E9] font-medium truncate">
                              {product.name}
                            </p>
                            <p className="text-[10px] font-mono text-[#77736D]">
                              {product.code} · {product.colorName}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#C9BDAA]">
                        {product.category}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#77736D]">
                        {flags.length > 0 ? flags.join(' · ') : 'Standard'}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[#F3F0E9] text-right tabular-nums whitespace-nowrap">
                        R{product.price.toLocaleString()}
                      </td>
                      <td
                        className="py-2.5 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {confirmDeleteId === product.id ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => handleDelete(product)}
                              className="text-[10px] font-mono uppercase text-[#EF4444] hover:underline cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-[10px] font-mono uppercase text-[#77736D] hover:text-[#F3F0E9] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => openEditor(product.id)}
                              className="p-1.5 text-[#C9BDAA] hover:text-[#F3F0E9] cursor-pointer"
                              title="Edit product"
                              aria-label={`Edit ${product.name}`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDuplicate(product)}
                              className="p-1.5 text-[#77736D] hover:text-[#F3F0E9] cursor-pointer"
                              title="Duplicate product"
                              aria-label={`Duplicate ${product.name}`}
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(product.id)}
                              className="p-1.5 text-[#77736D] hover:text-[#EF4444] cursor-pointer"
                              title="Delete product"
                              aria-label={`Delete ${product.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Selected Product Editor */}
        {activeProduct && (
          <div
            ref={editorRef}
            className="xl:col-span-5 bg-[#121210] border border-[#252422] scroll-mt-20"
          >
            <div className="px-5 py-4 border-b border-[#252422] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#A66A45]">
                  Editing {activeProduct.code}
                </p>
                <h3 className="font-serif text-xl uppercase text-[#F3F0E9] truncate">
                  {activeProduct.name}
                </h3>
              </div>
              <button
                onClick={() => setEditingId(null)}
                className="p-1.5 text-[#77736D] hover:text-[#F3F0E9] cursor-pointer"
                aria-label="Close product editor"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <TextField
                  label="Code"
                  value={activeProduct.code}
                  onChange={(v) => updateProduct(activeProduct.id, { code: v })}
                />
                <div className="col-span-2">
                  <TextField
                    label="Product Name"
                    value={activeProduct.name}
                    onChange={(v) => updateProduct(activeProduct.id, { name: v })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-sans tracking-[0.14em] uppercase text-[#C9BDAA]">
                    Category
                  </label>
                  <select
                    value={activeProduct.category}
                    onChange={(e) =>
                      updateProduct(activeProduct.id, {
                        category: e.target.value as ProductCategory
                      })
                    }
                    className="w-full bg-[#0B0B0A] border border-[#252422] px-3 py-2 text-xs text-[#F3F0E9] focus:border-[#C9BDAA] focus:outline-none cursor-pointer"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <TextField
                  label="Price (ZAR)"
                  type="number"
                  value={String(activeProduct.price)}
                  onChange={(v) =>
                    updateProduct(activeProduct.id, {
                      price: Math.max(0, Number(v) || 0)
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <TextField
                  label="Colour Name"
                  value={activeProduct.colorName}
                  onChange={(v) => updateProduct(activeProduct.id, { colorName: v })}
                />
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-sans tracking-[0.14em] uppercase text-[#C9BDAA]">
                    Swatch Hex
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={activeProduct.color}
                      onChange={(e) =>
                        updateProduct(activeProduct.id, { color: e.target.value })
                      }
                      className="w-9 h-8 bg-[#0B0B0A] border border-[#252422] cursor-pointer"
                    />
                    <input
                      type="text"
                      value={activeProduct.color}
                      onChange={(e) =>
                        updateProduct(activeProduct.id, { color: e.target.value })
                      }
                      className="flex-1 min-w-0 bg-[#0B0B0A] border border-[#252422] px-2.5 py-2 text-xs font-mono text-[#F3F0E9] focus:border-[#C9BDAA] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Placement Flags */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    updateProduct(activeProduct.id, {
                      isNewArrival: !activeProduct.isNewArrival
                    })
                  }
                  className={`px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider border cursor-pointer ${
                    activeProduct.isNewArrival
                      ? 'bg-[#F3F0E9] text-[#0B0B0A] border-[#F3F0E9] font-semibold'
                      : 'bg-[#0B0B0A] text-[#77736D] border-[#252422]'
                  }`}
                >
                  New Arrival
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateProduct(activeProduct.id, {
                      isEssential: !activeProduct.isEssential
                    })
                  }
                  className={`px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider border cursor-pointer ${
                    activeProduct.isEssential
                      ? 'bg-[#F3F0E9] text-[#0B0B0A] border-[#F3F0E9] font-semibold'
                      : 'bg-[#0B0B0A] text-[#77736D] border-[#252422]'
                  }`}
                >
                  Essential
                </button>
              </div>

              {/* Sizes */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-sans tracking-[0.14em] uppercase text-[#C9BDAA]">
                  Available Sizes
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_SIZES.map((size) => {
                    const active = activeProduct.sizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSize(activeProduct, size)}
                        className={`px-2.5 py-1.5 text-[10px] font-mono border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#C9BDAA] text-[#0B0B0A] border-[#C9BDAA] font-semibold'
                            : 'bg-[#0B0B0A] text-[#77736D] border-[#252422] hover:text-[#F3F0E9]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <TextAreaField
                label="Description"
                rows={3}
                value={activeProduct.description}
                onChange={(v) => updateProduct(activeProduct.id, { description: v })}
              />

              <TextAreaField
                label="Material"
                rows={2}
                value={activeProduct.details.material}
                onChange={(v) =>
                  updateProduct(activeProduct.id, {
                    details: { ...activeProduct.details, material: v }
                  })
                }
              />

              <TextAreaField
                label="Fit & Cut"
                rows={2}
                value={activeProduct.details.fit}
                onChange={(v) =>
                  updateProduct(activeProduct.id, {
                    details: { ...activeProduct.details, fit: v }
                  })
                }
              />

              <div className="grid grid-cols-1 gap-3">
                <TextField
                  label="Care Instructions"
                  value={activeProduct.details.care}
                  onChange={(v) =>
                    updateProduct(activeProduct.id, {
                      details: { ...activeProduct.details, care: v }
                    })
                  }
                />
                <TextField
                  label="Shipping Note"
                  value={activeProduct.details.shipping}
                  onChange={(v) =>
                    updateProduct(activeProduct.id, {
                      details: { ...activeProduct.details, shipping: v }
                    })
                  }
                />
              </div>

              <div className="pt-3 border-t border-[#252422] space-y-4">
                <ImagePicker
                  label="Primary Image"
                  value={activeProduct.primaryImage}
                  onChange={(v) => updateProduct(activeProduct.id, { primaryImage: v })}
                />
                <ImagePicker
                  label="Secondary Hover Image"
                  value={activeProduct.secondaryImage}
                  onChange={(v) => updateProduct(activeProduct.id, { secondaryImage: v })}
                />
              </div>

              <div className="pt-4 border-t border-[#252422] flex items-center justify-between gap-3">
                <span className="text-[11px] font-mono text-[#77736D]">
                  Live in session
                </span>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="px-4 py-2 bg-[#F3F0E9] hover:bg-[#C9BDAA] text-[#0B0B0A] text-[11px] font-mono uppercase tracking-wider font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
