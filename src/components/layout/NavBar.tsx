import { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router";

import {
  Menu,
  Search,
  UserRound,
  ShoppingCart,
  X,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { getCategories } from "@/services/categoryServices";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";

const categories = getCategories();

export default function Navbar() {
    const { user, isAuthenticated, logout } = useAuth();
    const { count, status } = useCart();
    
    const [search, setSearch] = useState("");
    const [menuOpen, setMenuOpen] = useState(false);
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    const [isVisible, setIsVisible] = useState(true);
    const [isAtTop, setIsAtTop] = useState(true);
    
    // menú móvil dinámico    
    useEffect(() => {
        let previousScrollY = window.scrollY;
        let accumulatedMovement = 0;

        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            const movement = currentScrollY - previousScrollY;
            
            if (currentScrollY < 0) return;

            const atTop = currentScrollY < 60;
            setIsAtTop(atTop);

            if (atTop) {
                setIsVisible(true);
                accumulatedMovement = 0;
            } else {
                // reinicio de conteo al cambiar de dirección
                if ((movement > 0 && accumulatedMovement < 0) || (movement < 0 && accumulatedMovement > 0)) {
                    accumulatedMovement = 0;
                }

                accumulatedMovement += movement;

                // ocultar tras mover abajo
                if (accumulatedMovement > 60) {
                    setIsVisible(false);
                    accumulatedMovement = 0;
                }

                // volver a mostrar al mover arriba
                if (accumulatedMovement < -19) {
                    setIsVisible(true);
                    accumulatedMovement = 0;
                }
            }

            previousScrollY = currentScrollY;
        };

        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // función del buscador
    function handleSearch(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const query = search.trim();

        if (!query) return;

        navigate(`/productos?buscar=${encodeURIComponent(query)}`);
    }
    // reinicio si se borra la query (del URL)
    useEffect(() => {
        setSearch(searchParams.get("buscar") ?? "");
    }, [searchParams]);

    return (
        <header className={`
            sticky top-0 z-50 w-full bg-background text-primary-dark transition-transform duration-300 ease-in-out
            ${isAtTop || isVisible ? "translate-y-0" : "-translate-y-full"} sm:static sm:translate-y-0
        `}>
            <div className="border-b border-border-soft">
                <div className="mx-auto flex items-center gap-4 pl-4 pr-6 py-4 lg:gap-8 lg:pr-8 lg:pl-6">
                    {/* Menú Mobile */}
                    <div className="lg:hidden">
                        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                            <SheetTrigger
                                render={                                    
                                    <Button
                                        size="icon"
                                        className="
                                            shrink-0 size-10 bg-accent text-primary
                                            hover:bg-surface/20 hover:text-primary lg:hidden
                                        "
                                        aria-label="Abrir menú"
                                    >
                                        <Menu className="size-5" />
                                    </Button>
                                }
                            />

                            <SheetContent
                                side="left"
                                showCloseButton={false}
                                className="flex flex-col overflow-y-auto bg-surface-raised text-text data-[side=left]:w-[min(90vw,24rem)]"
                            >
                                <SheetHeader className="flex-row items-center justify-between border-b border-border px-5 py-5">
                                    <SheetTitle className="text-left font-heading text-xl font-medium tracking-widest text-text">
                                        NORDEN
                                    </SheetTitle>
                                    <SheetClose aria-label="Cerrar menú" className="rounded-full p-2 hover:bg-background-alt">
                                        <X className="size-5" />
                                    </SheetClose>
                                </SheetHeader>

                                <div className="border-b border-border px-5 py-5">
                                    <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-text-secondary">
                                        {isAuthenticated ? `Hola, ${user?.name}` : "Mi cuenta"}
                                    </p>
                                    {isAuthenticated ? (
                                        <>
                                            <Link to="/cuenta" onClick={() => setMenuOpen(false)}
                                                className="block py-2 font-medium hover:text-accent-dark">Mi cuenta</Link>
                                            <button type="button" onClick={() => { logout(); setMenuOpen(false); navigate("/"); }}
                                                className="block py-2 text-left hover:text-accent-dark">Cerrar sesión</button>
                                        </>
                                    ) : (
                                        <>
                                            <Link to="/iniciar-sesion" onClick={() => setMenuOpen(false)}
                                                className="block py-2 font-medium hover:text-accent-dark">Iniciar sesión</Link>
                                            <Link to="/registro" onClick={() => setMenuOpen(false)}
                                                className="block py-2 hover:text-accent-dark">Crear una cuenta</Link>
                                        </>
                                    )}
                                    <Link to="/carrito" onClick={() => setMenuOpen(false)}
                                        className="block py-2 hover:text-accent-dark">Carrito ({count})</Link>
                                </div>
                                <nav aria-label="Categorías de productos" className="flex flex-col px-5 py-5">
                                    <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-text-secondary">
                                        Categorías
                                    </p>
                                    {categories.map((category) => (
                                        <Link
                                            key={category.id}
                                            onClick={() => setMenuOpen(false)}
                                            to={
                                                `/productos?categoria=${category.slug}${searchParams.get("q") ?
                                                `&q=${encodeURIComponent(searchParams.get("q")!)}` : ""}`
                                            }
                                            className="border-b border-border-soft py-3 text-sm transition-colors hover:text-accent-dark"
                                        >
                                            {category.name}
                                        </Link>
                                    ))}

                                </nav>
                            </SheetContent>
                        </Sheet>
                    </div>

                    {/* Logo */}
                    <a
                        href="/"
                        className="flex shrink-0 items-center gap-2"
                        aria-label="Norden, página principal"
                    >
                        <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
                            <Zap className="size-6" strokeWidth={2.5} />
                        </span>

                        <span className="text-xl font-bold tracking-widest sm:text-2xl">
                            NORDEN
                        </span>
                    </a>

                    {/* Buscador Desktop */}
                    <form
                        onSubmit={handleSearch}
                        role="search"
                        className="hidden max-w-4xl min-w-0 flex-1 lg:block"
                    >
                        <div className="relative">
                            <Input
                                type="search"
                                value={search}
                                onChange={(event) => {
                                    const value = event.target.value;
                                    setSearch(value);

                                    if (!value) {
                                        setSearchParams(prev => {
                                            const next = new URLSearchParams(prev);
                                            next.delete("buscar");
                                            return next;
                                        });
                                    }
                                }}
                                placeholder="Buscar productos, marcas..."
                                aria-label="Buscar productos"
                                className="
                                    border-border bg-surface/10 pr-12 text-text placeholder:text-text-muted/70
                                    focus-visible:border-border focus-visible:ring-focus/30
                                "
                            />

                            <Button
                                type="submit"
                                variant="ghost"
                                size="icon"
                                aria-label="Buscar"
                                className="
                                    absolute right-1 top-1/2 -translate-y-1/2 text-text-subtle
                                    hover:bg-surface/20 hover:primary-hover
                                "
                            >
                                <Search className="size-5" />
                            </Button>
                        </div>
                    </form>

                    {/* Botones de acción */}
                    <div className="ml-auto flex shrink-0 items-center gap-2">
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                aria-label="Opciones de usuario"
                                className="
                                    inline-flex size-8 items-center justify-center rounded-full text-secondary
                                    transition-colors hover:bg-primary/10 active:bg-primary/50 active:text-surface-raised
                                    data-[popup-open]:bg-primary/30 data-[popup-open]:text-accent-dark
                                "
                            >
                                <UserRound className="size-5" />
                            </DropdownMenuTrigger>

                            <DropdownMenuContent align="end" className="w-48 rounded-none">
                                {isAuthenticated ? (
                                    <>
                                        <div className="px-2 py-2">
                                            <p className="text-sm font-medium text-secondary">
                                                Hola, {user?.name}
                                            </p>
                                            <p className="truncate text-xs text-muted-foreground">
                                                {user?.email}
                                            </p>
                                        </div>

                                        <DropdownMenuSeparator />

                                        <DropdownMenuItem className="rounded-none active:text-secondary-light"
                                            onClick={() => navigate("/cuenta")}
                                        >
                                            Mi cuenta
                                        </DropdownMenuItem>

                                        <DropdownMenuSeparator />

                                        <DropdownMenuItem className="rounded-none active:text-secondary-light"
                                            onClick={logout}
                                        >
                                            Cerrar sesión
                                        </DropdownMenuItem>
                                    </>
                                ) : (
                                    <>
                                        <DropdownMenuItem className="rounded-none active:text-secondary-light"
                                            onClick={() => navigate("/iniciar-sesion")}
                                        >
                                            Iniciar sesión
                                        </DropdownMenuItem>

                                        <DropdownMenuItem className="rounded-none active:text-secondary-light"
                                            onClick={() => navigate("/registro")}
                                        >
                                            Crear una cuenta
                                        </DropdownMenuItem>
                                    </>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <Link to="/carrito"
                            aria-label="Carrito de compras"
                            className="
                                relative inline-flex items-center justify-center size-8 rounded-full text-secondary
                                transition-colors hover:bg-primary/10 active:bg-primary/30 active:text-accent-dark
                            "
                        >
                            <ShoppingCart className="size-5" />
                                {
                                    status === "ready" && count > 0 && (
                                        <span className="
                                            absolute -right-1 -top-1 flex size-4 items-center justify-center
                                            rounded-full bg-primary text-[10px] font-bold text-secondary
                                        ">
                                            { count }
                                        </span>
                                    )
                                }
                        </Link>
                    </div>
                </div>

                {/* Buscador Mobile */}
                <form onSubmit={handleSearch} role="search" className="border-t border-border-soft px-4 lg:hidden">
                    <div className="relative">
                        <Input
                            type="search"
                            value={search}
                            onChange={(event) => {
                                const value = event.target.value;
                                setSearch(value);

                                if (!value) {
                                    setSearchParams(prev => {
                                        const next = new URLSearchParams(prev);
                                        next.delete("buscar");
                                        return next;
                                    });
                                }
                            }}
                            placeholder="Buscar productos, marcas..."
                            aria-label="Buscar productos"
                            className="
                                h-11 border-border-soft/50 bg-surface/10 pr-12 text-text placeholder:text-text-muted/70
                                focus-visible:border-border focus-visible:ring-focus/30
                            "
                        />

                        <Button
                            type="submit"
                            variant="ghost"
                            size="icon"
                            aria-label="Buscar"
                            className="
                                absolute right-1 top-1/2 -translate-y-1/2 text-text-muted
                                hover:bg-surface/20 hover:text-text-secondary
                            "
                        >
                            <Search className="size-5" />
                        </Button>
                    </div>
                </form>
            </div>

            {/* Menú Desktop */}
            <nav
                aria-label="Categorías de productos"
                className="hidden border-b border-primary/10 lg:block"
            >
                <div className="mx-auto flex max-w-7xl items-center justify-evenly gap-8 overflow-x-auto px-6 max-[1212px]:px-14">
                    {categories.map((category) => (
                        <Link
                            key={category.id}
                            to={`/productos?categoria=${category.slug}${searchParams.get("q") ? `&q=${encodeURIComponent(searchParams.get("q")!)}` : ""}`}
                            className="
                                border-b border-surface/10 px-2 py-4 text-sm transition-colors duration-300
                                hover:text-secondary active:text-primary-dark active:duration-0
                            "
                        >
                            {category.name}
                        </Link>
                    ))}
                </div>
            </nav>
        </header>
    );
}
