import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import { ScrollArea } from "@/components/ui/scroll-area";
import BreadcrumbNavigation from "@/components/Breadcrumb-Navigation/BreadcrumbNavigation";

export default function Products() {
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const searchParams = new URLSearchParams(location.search);
  const searchQuery = searchParams.get("search") || "";

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        `${import.meta.env.VITE_REACT_APP_BACKEND_BASEURL}/api/products`,
        {
          params: searchQuery ? { search: searchQuery } : {},
        }
      );

      setProducts(response.data?.type || []);
      console.log(response)
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [searchQuery]);

  const handleOrderNow = (productId) => {
    navigate(`/order-page?product=${productId}`);
  };

  const handleCloseDetails = () => setSelectedProduct(null);

  return (
    <div className="bg-gray-100 min-h-screen p-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <BreadcrumbNavigation />
        <h1 className="text-3xl font-bold">
          {searchQuery
            ? `Search results for "${searchQuery}"`
            : "All Products"}
        </h1>
      </div>

      {/* Products Section */}
      <div className="bg-white rounded-lg shadow-md p-5">
        {loading ? (
          <p className="text-center text-lg">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="text-center text-lg text-gray-600">
            No products found.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-7 md:gap-8 m-2">
            {products.map((product, idx) => (
              <div
                key={idx}
                className="w-full bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 border border-gray-200 overflow-hidden flex flex-col"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-80 object-cover"
                  loading="lazy"
                />

                <div className="p-4 flex flex-col flex-grow">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    {product.name}
                  </h3>
                  <p className="text-gray-600 text-sm flex-grow">
                    {product.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 p-4 pt-0">
                  <button
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-black font-medium py-2 rounded-full transition"
                    onClick={() => setSelectedProduct(product)}
                  >
                    Details
                  </button>
                  <button
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-full transition"
                    onClick={() => handleOrderNow(product.id)}
                  >
                    Order Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Details Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 px-2">
          <div className="bg-white rounded-lg p-4 sm:p-6 md:p-8 shadow-xl w-full max-w-full sm:max-w-lg md:max-w-2xl xl:max-w-3xl">
            <h3 className="text-2xl sm:text-3xl font-semibold text-center mb-4">
              {selectedProduct.name}
            </h3>

            <ScrollArea className="h-[50vh] rounded-md border p-4">
              <p className="text-gray-700 text-lg">
                {selectedProduct.description}
              </p>

              {selectedProduct.cost && (
                <div className="mt-4">
                  <h4 className="font-semibold text-xl mb-2">Base Price</h4>
                  <p className="text-lg">₹{selectedProduct.cost}</p>
                </div>
              )}
            </ScrollArea>

            <div className="mt-6 text-center">
              <button
                className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
                onClick={handleCloseDetails}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
