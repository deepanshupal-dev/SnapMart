import { useEffect, useState } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Package,
  ImagePlus,
} from "lucide-react";

import api from "../api/axios";

import { getCategories } from "../api/categoryApi";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    stock: "",
    image: "",
  });

  // Backend se products load karna
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("products/");

      const productList = Array.isArray(response.data)
        ? response.data
        : response.data.results || [];

      setProducts(productList);
    } catch (err) {
      console.error("Product loading error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load products. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Backend se categories load karna
  const fetchCategories = async () => {
    try {
      setCategoriesLoading(true);

      const data = await getCategories();

      const categoryList = Array.isArray(data) ? data : data.results || [];

      setCategories(categoryList);
    } catch (err) {
      console.error("Category loading error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load categories. Please try again.",
      );
    } finally {
      setCategoriesLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // Sirf active products show karna
  const activeProducts = products.filter(
    (product) => product.is_active !== false,
  );

  // Search aur category filtering
  const filteredProducts = activeProducts.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory = category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  // Add Product Modal
  const openAddModal = () => {
    if (categories.length === 0) {
      setError("Please create a category before adding a product.");
      return;
    }

    setEditingProduct(null);

    setFormData({
      name: "",
      category: categories[0].name,
      price: "",
      stock: "",
      image: "",
    });

    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  // Edit Product Modal
  const openEditModal = (product) => {
    setEditingProduct(product);

    setFormData({
      name: product.name,
      category: product.category,
      price: product.price,
      stock: product.stock,
      image: product.image || "",
    });

    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  // Form inputs handle karna
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Add aur Update Product
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const price = Number(formData.price);
    const stock = Number(formData.stock);

    if (
      !formData.name.trim() ||
      !formData.category ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(stock) ||
      stock < 0 ||
      formData.price === "" ||
      formData.stock === ""
    ) {
      setError("Please enter valid product details.");
      return;
    }

    const productData = {
      name: formData.name.trim(),
      category: formData.category,
      price: price.toFixed(2),
      stock,
      image: formData.image.trim(),
    };

    try {
      setSaving(true);

      if (editingProduct) {
        await api.patch(`products/${editingProduct.id}/`, productData);

        setSuccess("Product updated successfully.");
      } else {
        await api.post("products/", {
          ...productData,
          old_price: null,
          description: "",
          features: [],
        });

        setSuccess("Product added successfully.");
      }

      setModalOpen(false);
      setEditingProduct(null);

      await fetchProducts();

      window.dispatchEvent(new Event("snapmart-data-updated"));
    } catch (err) {
      console.error("Product save error:", err);

      const responseData = err.response?.data;

      if (typeof responseData === "object" && responseData !== null) {
        const firstError = Object.values(responseData).flat()[0];

        setError(
          typeof firstError === "string"
            ? firstError
            : "Unable to save product. Please check your details.",
        );
      } else {
        setError("Unable to save product. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  // Delete Product - backend soft delete
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!confirmDelete) return;

    setError("");
    setSuccess("");
    setDeletingId(id);

    try {
      await api.delete(`products/${id}/`);

      setProducts((prevProducts) =>
        prevProducts.map((product) =>
          product.id === id ? { ...product, is_active: false } : product,
        ),
      );

      setSuccess("Product deleted successfully.");

      window.dispatchEvent(new Event("snapmart-data-updated"));

      await fetchProducts();
    } catch (err) {
      console.error("Product delete error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to delete product. Please try again.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm font-medium text-orange-600">
            Store Management
          </p>

          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            Products
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage all products in your store.
          </p>
        </div>

        <button
          onClick={openAddModal}
          disabled={categoriesLoading || categories.length === 0}
          className="flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus size={19} />
          Add New Product
        </button>
      </div>

      {/* Success and Error Messages */}
      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Products</p>
            <Package className="text-orange-500" size={22} />
          </div>

          <h2 className="mt-2 text-2xl font-bold text-gray-900">
            {activeProducts.length}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Active Products</p>

          <h2 className="mt-2 text-2xl font-bold text-green-600">
            {activeProducts.filter((p) => p.stock > 0).length}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Out of Stock</p>

          <h2 className="mt-2 text-2xl font-bold text-red-500">
            {activeProducts.filter((p) => p.stock === 0).length}
          </h2>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="mb-6 flex flex-col gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm md:flex-row">
        <div className="relative flex-1">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-orange-500"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          disabled={categoriesLoading}
          className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500 disabled:opacity-60"
        >
          <option value="All">All Categories</option>

          {categories
            .filter((item) => item.is_active)
            .map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
        </select>
      </div>

      {/* Products Table */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-bold text-gray-900">
            Active Products ({filteredProducts.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-212.5 text-left">
            <thead className="bg-gray-50 text-sm text-gray-500">
              <tr>
                <th className="px-5 py-4 font-medium">Product</th>
                <th className="px-5 py-4 font-medium">Category</th>
                <th className="px-5 py-4 font-medium">Price</th>
                <th className="px-5 py-4 font-medium">Stock</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center">
                    <p className="text-sm text-gray-500">Loading products...</p>
                  </td>
                </tr>
              ) : (
                <>
                  {filteredProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image || ""}
                            alt={product.name}
                            className="h-12 w-12 rounded-lg object-cover"
                          />

                          <span className="text-sm font-semibold text-gray-900">
                            {product.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {product.category}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {product.stock}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            product.stock > 0
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-600"
                          }`}
                        >
                          {product.stock > 0 ? "Active" : "Out of Stock"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEditModal(product)}
                            className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                            title="Edit Product"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => handleDelete(product.id)}
                            disabled={deletingId === product.id}
                            className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            title="Delete Product"
                          >
                            {deletingId === product.id ? (
                              <span className="text-xs">...</span>
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan="6" className="px-5 py-12 text-center">
                        <Package
                          size={35}
                          className="mx-auto mb-3 text-gray-300"
                        />

                        <p className="font-semibold text-gray-700">
                          No products found
                        </p>

                        <p className="mt-1 text-sm text-gray-400">
                          Try changing your search or category filter.
                        </p>
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter your product information below.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                disabled={saving}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Product Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  maxLength={255}
                  required
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Category
                </label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500"
                >
                  {categories.map((item) => (
                    <option key={item.id} value={item.name}>
                      {item.name}
                      {!item.is_active ? " (Inactive)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Price (₹)
                  </label>

                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="Enter price"
                    min="0.01"
                    step="0.01"
                    required
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Stock Quantity
                  </label>

                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    placeholder="Enter stock"
                    min="0"
                    step="1"
                    required
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Product Image URL
                </label>

                <div className="relative">
                  <ImagePlus
                    size={19}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="url"
                    name="image"
                    value={formData.image}
                    onChange={handleChange}
                    placeholder="https://example.com/image.jpg"
                    maxLength={500}
                    className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* Buttons */}
              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || categories.length === 0}
                  className="rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingProduct
                      ? "Update Product"
                      : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
