import { getCategories } from "@/services/categoryServices";
import { Link } from "react-router";

type FooterProps = {
    email?: string;
    whatsapp?: string;
    instagram?: string;
};

const categories = getCategories();

const Footer = ({ email, whatsapp, instagram }: FooterProps) => {
    return (
        <footer className="bg-[#2D3432] text-[#F5F2EC]">
            <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">

                {/* Main footer */}
                <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">

                    {/* Brand */}
                    <div className="flex flex-col gap-4">
                        <Link
                            to="/"
                            className="w-fit text-3xl font-bold tracking-tight"
                        >
                            norden<span className="text-secondary">.</span>
                        </Link>

                        <p className="text-sm font-medium tracking-wide text-secondary">
                            Diseño para habitar.
                        </p>

                        <p className="max-w-xs text-sm leading-relaxed text-[#D8D2C8]">
                            Diseño y funcionalidad para tu hogar.
                            Objetos pensados para acompañar y transformar
                            tus espacios.
                        </p>
                    </div>

                    {/* Explore */}
                    <nav aria-label="Explorar productos">
                        <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider">
                            Explorar
                        </h3>

                        <ul className="flex flex-col gap-3 text-sm text-[#D8D2C8]">
                            <li>
                                <Link
                                    to="/productos"
                                    className="transition-colors hover:text-secondary"
                                >
                                    Todos los productos
                                </Link>
                            </li>

                            {categories.map((category) => (
                                <li key={category.slug}>
                                    <Link
                                        to={`/productos?categoria=${category.slug}`}
                                        className="transition-colors hover:text-secondary"
                                    >
                                        {category.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    {/* Customer service */}
                    <nav aria-label="Atención al cliente">
                        <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider">
                            Atención al cliente
                        </h3>

                        <ul className="flex flex-col gap-3 text-sm text-[#D8D2C8]">
                            <li>
                                <Link
                                    to="/sobre-norden"
                                    className="transition-colors hover:text-secondary"
                                >
                                    Sobre Norden
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/envios"
                                    className="transition-colors hover:text-secondary"
                                >
                                    Envíos y entregas
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/cambios-y-devoluciones"
                                    className="transition-colors hover:text-secondary"
                                >
                                    Cambios y devoluciones
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/contacto"
                                    className="transition-colors hover:text-secondary"
                                >
                                    Contacto
                                </Link>
                            </li>
                        </ul>
                    </nav>

                    {/* Contact */}
                    <div>
                        <h3 className="mb-5 text-sm font-semibold uppercase tracking-wider">
                            Contacto
                        </h3>

                        <ul className="flex flex-col gap-3 text-sm text-[#D8D2C8]">
                            {whatsapp && (
                                <li>
                                    <a
                                        href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="transition-colors hover:text-secondary"
                                    >
                                        WhatsApp
                                    </a>
                                </li>
                            )}

                            {email && (
                                <li>
                                    <a
                                        href={`mailto:${email}`}
                                        className="transition-colors hover:text-secondary"
                                    >
                                        Correo electrónico
                                    </a>
                                </li>
                            )}

                            {instagram && (
                                <li>
                                    <a
                                        href={instagram}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="transition-colors hover:text-secondary"
                                    >
                                        Instagram
                                    </a>
                                </li>
                            )}
                        </ul>
                    </div>
                </div>

                {/* Bottom footer */}
                <div className="mt-12 flex flex-col gap-4 border-t border-[#758477]/40 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-[#D8D2C8]">
                        © {new Date().getFullYear()} Norden. Todos los derechos reservados.
                    </p>

                    <p className="text-xs tracking-wide text-secondary">
                        Diseño y funcionalidad para tu hogar.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
