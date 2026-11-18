
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import CustomerLayout from "./layouts/CustomerLayout";
import AdminLayout from "./layouts/AdminLayout";
import AdminRoute from "./components/AdminRoute";

// Customer Pages
import Home from "./pages/customer/Home";
import Shop from "./pages/customer/Shop";
import Categories from "./pages/customer/Categories";
import ProductDetails from "./pages/customer/ProductDetails";

import CustomizationChat from "./pages/customer/CustomizationChat";
import Cart from "./pages/customer/Cart";
import Checkout from "./pages/customer/Checkout";
import OrderSuccess from "./pages/customer/OrderSuccess";
import MyOrders from "./pages/customer/MyOrders";
import OrderDetails from "./pages/customer/OrderDetails";

import Profile from "./pages/customer/Profile";
import Teddy from "./pages/customer/Teddy";
import GraduationTeddy from "./pages/customer/GraduationTeddy";
import GiftItems from "./pages/customer/GiftItems";
import About from "./pages/customer/About";
import Contact from "./pages/customer/Contact";

import Wishlist from "./pages/customer/Wishlist";



import CustomizeTeddy from "./pages/customer/CustomizeTeddy";
import GraduationCustomize from "./pages/customer/GraduationCustomize";

// Customer Authentication
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Admin Pages
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminCustomers from "./pages/admin/AdminCustomer";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminAddProducts from "./pages/admin/AdminAddProducts";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminRevenue from "./pages/admin/AdminRevenue";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminUpdateProducts from "./pages/admin/AdminUpdateProducts";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* CUSTOMER ROUTES */}

        <Route element={<CustomerLayout />}>

          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/categories" element={<Categories />} />
          

          <Route path="/wishlist" element={<Wishlist />} />

          <Route path="/product/:id" element={<ProductDetails />} />

          <Route path="/customize-teddy" element={<CustomizeTeddy />} />
          <Route path="/graduation-customize" element={<GraduationCustomize />} />

          <Route path="/customization-chat" element={<CustomizationChat />} />

          <Route path="/teddy" element={<Teddy />} />
          <Route path="/graduation-teddy" element={<GraduationTeddy />} />
          <Route path="/gift-items" element={<GiftItems />} />

          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-success" element={<OrderSuccess />} />

          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/order/:id" element={<OrderDetails />} />

          <Route path="/profile" element={<Profile />} />

          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

        </Route>

        {/* CUSTOMER AUTHENTICATION */}

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ADMIN LOGIN */}

        <Route path="/admin/login" element={<AdminLogin />} />

        {/* PROTECTED ADMIN ROUTES */}

        <Route element={<AdminRoute />}>

    <Route path="/admin" element={<AdminLayout />}>

    <Route index element={<Navigate to="/admin/dashboard" replace />}/>

    <Route path="dashboard" element={<AdminDashboard />}/>

    <Route path="customers" element={<AdminCustomers />}/>
    <Route path="orders" element={<AdminOrders />}/>
<Route path="categories" element={<AdminCategories/>}/>
   
  <Route path="revenue" element={<AdminRevenue/>}/>
<Route path="settings" element={<AdminSettings/>}/>
    <Route path="products" element={<AdminProducts />}/>
<Route path="products/add" element={<AdminAddProducts />}/>

<Route path="products/update/:id" element={<AdminUpdateProducts />} />

            </Route>
        </Route>

        {/* 404 PAGE */}

        <Route
          path="*"
          element={<h2>404 - Page Not Found</h2>}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
