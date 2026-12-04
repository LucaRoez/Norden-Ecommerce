import { Routes, Route } from "react-router";

import NavBar from "@/components/layout/NavBar";
import Footer from "@/components/layout/Footer";
import Home from "@/pages/Home";
import Products from "@/pages/Products";
import ProductDetail from "@/pages/ProductDetail";
import NotFound from "@/pages/NotFound";
import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import OrderConfirmation from "@/pages/OrderConfirmation";

function App() {
  return (
    <>
      <NavBar />
      <main id="main-body" className="bg-surface">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/productos" element={<Products />} />
          <Route path="/productos/:id" element={<ProductDetail />} />
          <Route path="/carrito" element={<Cart />} />
          <Route path="/carrito-de-compra" element={<Cart />} />
          <Route path="/carrito-de-compras" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/check-out" element={<Checkout />} />
          <Route path="/pedido/:id" element={<OrderConfirmation />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer
        email="contacto@tudominio.com"
        whatsapp="595XXXXXXXXX"
        instagram="https://instagram.com/tu_cuenta"
      />
    </>
  )
}

export default App
