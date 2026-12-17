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
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Account from "@/pages/Account";

const routeGroups = [
  { paths: ["/",], element: <Home /> },
  { paths: ["/productos"], element: <Products /> },
  { paths: ["/productos/:id"], element: <ProductDetail /> },
  { paths: ["/carrito", "/carrito-de-compra", "/carrito-de-compras"], element: <Cart /> },
  { paths: ["/checkout", "/check-out"], element: <Checkout /> },
  { paths: ["/pedido/:id", "/orden/:id"], element: <OrderConfirmation /> },
  { paths: ["/about-us", "/sobre-nosotros", "/sobre-norden"], element: <AboutUs /> },
  { paths: ["/envios", "/envio", "/envios-y-entregas"], element: <Shipping /> },
  { paths: ["/devoluciones", "/cambios-y-devoluciones"], element: <Returns /> },
  {
    paths: ["/contacto", "/contact"],
    element: (
      <Contact
        email={contact.email}
        whatsapp={contact.whatsapp}
        instagram={contact.instagram}
      />
    ),
  },
  { paths: ["/login", "/iniciar-sesion"], element: <Login /> },
  { paths: ["/sign-up", "/registro", "/registrarse"], element: <Register /> },
  { paths: ["/my-account", "/mi-cuenta", "/cuenta"], element: <Account /> },
];

function App() {
  return (
    <>
      <NavBar />
      <main id="main-body" className="bg-surface">
        <Routes>
          {routeGroups.flatMap(({ paths, element }) =>
            paths.map((path) => (
              <Route key={path} path={path} element={element} />
            ))
          )}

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
