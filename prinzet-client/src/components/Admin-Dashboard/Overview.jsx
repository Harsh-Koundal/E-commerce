import { DollarSign, Package, ShoppingBag, TrendingUp, Users } from "lucide-react";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const Overview = () => {
  const token = localStorage.getItem("token");

  // Dashboard States
  const [topProducts, setTopProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [orderGrowth, setOrderGrowth] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);
  const [userGrowth, setUserGrowth] = useState(0);
  const [revenue, setRevenue] = useState(0);
  const [revenueGrowth, setRevenueGrowth] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);

  useEffect(() => {
    if (!token) return;

    const headers = { Authorization: `Bearer ${token}` };

    const fetchDashboardData = async () => {
      try {
        // USERS
        const usersRes = await axios.get(
          `${import.meta.env.VITE_REACT_APP_BACKEND_BASEURL}/api/admin/users`,
          { headers }
        );
        setTotalUsers(usersRes.data.totalUsers);
        setUserGrowth(usersRes.data.percentageChange);

        // ORDERS 
        const ordersRes = await axios.get(
          `${import.meta.env.VITE_REACT_APP_BACKEND_BASEURL}/api/admin/orders`,
          { headers }
        );

        const orderData = ordersRes.data.data;

        setRecentOrders(orderData.orders);
        setTotalOrders(orderData.totalOrders);
        setOrderGrowth(orderData.percentageChange); 

        // REVENUE 
        const revenueRes = await axios.get(
          `${import.meta.env.VITE_REACT_APP_BACKEND_BASEURL}/api/admin/revenue`,
          { headers }
        );

        setRevenue(revenueRes.data.currentRevenue);
        setRevenueGrowth(revenueRes.data.percentageChange);

        // TOP PRODUCTS
        const productsRes = await axios.get(
          `${import.meta.env.VITE_REACT_APP_BACKEND_BASEURL}/api/admin/top-products`,
          { headers }
        );

        setTopProducts(productsRes.data.data);

        // TOTAL PRODUCTS COUNT 
        const totalProductsRes = await axios.get(
          `${import.meta.env.VITE_REACT_APP_BACKEND_BASEURL}/api/admin/total-products`,
          { headers }
        );

        setTotalProducts(totalProductsRes.data.totalProducts);

      } catch (error) {
        console.error(error);
        toast.error("Failed to load dashboard data");
      }
    };

    fetchDashboardData();
  }, [token]);

  return (
    <div className="space-y-6">

      {/* TOP CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

        {/* USERS */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{totalUsers}</p>
            </div>
            <Users className="h-8 w-8 text-blue-500" />
          </div>

          <div className="flex items-center mt-2 text-sm text-green-600">
            <TrendingUp className="h-4 w-4 mr-1" />
            <span>{userGrowth}% from last month</span>
          </div>
        </div>

        {/* ORDERS */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">{totalOrders}</p>
            </div>
            <ShoppingBag className="h-8 w-8 text-green-500" />
          </div>

          <div className="flex items-center mt-2 text-sm text-green-600">
            <TrendingUp className="h-4 w-4 mr-1" />
            <span>{orderGrowth}% from last month</span>
          </div>
        </div>

        {/* REVENUE */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Revenue</p>
              <p className="text-2xl font-bold text-gray-900">₹{revenue}</p>
            </div>
            <DollarSign className="h-8 w-8 text-purple-500" />
          </div>

          <div className="flex items-center mt-2 text-sm text-green-600">
            <TrendingUp className="h-4 w-4 mr-1" />
            <span>{revenueGrowth}% from last month</span>
          </div>
        </div>

        {/* PRODUCTS */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{totalProducts}</p>
            </div>
            <Package className="h-8 w-8 text-orange-500" />
          </div>

          <div className="flex items-center mt-2 text-sm text-green-600">
            <TrendingUp className="h-4 w-4 mr-1" />
            <span>Total across all categories</span>
          </div>
        </div>

      </div>
      {/* RECENT ORDERS & TOP PRODUCTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* RECENT ORDERS */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold mb-4">Recent Orders</h3>

          <div className="space-y-4">
            {recentOrders.slice(0, 5).map((order) => (
              <div
                key={order._id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium">{order._id}</p>
                  <p className="text-sm text-gray-600">
                    {order.customerDetails?.name}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-medium">₹{order.totalCost}</p>
                  <span className="inline-block px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                    Paid
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* TOP PRODUCTS */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold mb-4">Top Products</h3>

          <div className="space-y-4">
            {topProducts.slice(0, 5).map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium capitalize">{item.subCategory}</p>
                  <p className="text-sm text-gray-600">
                    Orders: {item.totalOrders}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-medium">₹{item.lastOrderPrice}</p>
                  <p className="text-sm text-gray-500">
                    Avg: ₹{item.averagePrice}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
};

export default Overview;
