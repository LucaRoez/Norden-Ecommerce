import { Routes, Route } from "react-router";
import contact from "@/data/contact-info.json";

import NavBar from "@/components/layout/NavBar";
import Footer from "@/components/layout/Footer";
import Home from "@/pages/Home";
import Products from "@/pages/Products";
import ProductDetail from "@/pages/ProductDetail";
import NotFound from "@/pages/NotFound";
import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import OrderConfirmation from "@/pages/OrderConfirmation";
import AboutUs from "@/pages/AboutUs";
import Shipping from "@/pages/Shipping";
import Returns from "@/pages/Returns";
import Contact from "@/pages/Contact";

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
          <Route path="/orden/:id" element={<OrderConfirmation />} />
          <Route path="/about-us" element={<AboutUs />} />
          <Route path="/sobre-nosotros" element={<AboutUs />} />
          <Route path="/sobre-norden" element={<AboutUs />} />
          <Route path="/envios" element={<Shipping />} />
          <Route path="/envio" element={<Shipping />} />
          <Route path="/envios-y-entregas" element={<Shipping />} />
          <Route path="/devoluciones" element={<Returns />} />
          <Route path="/cambios-y-devoluciones" element={<Returns />} />
          <Route path="/contacto" element={<Contact
            email={contact.email}
            whatsapp={contact.whatsapp}
            instagram={contact.instagram}
          />} />
          <Route path="/contact" element={<Contact
            email={contact.email}
            whatsapp={contact.whatsapp}
            instagram={contact.instagram}
          />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer
        email={contact.email}
        whatsapp={contact.whatsapp}
        instagram={contact.instagram}
      />
    </>
  )
}

export default App
