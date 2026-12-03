import { useState, useEffect } from "react";
import {
  Menu,
  Search,
  UserRound,
  ShoppingCart,
  Zap
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Link, useSearchParams } from "react-router";

import { getCategories } from "@/services/categoryServices";
import { useCart } from "@/hooks/useCart";

const categories = getCategories();

export default function Navbar() {
    const { count, status } = useCart();
    const [search, setSearch] = useState("");
    const [searchParams, setSearchParams] = useSearchParams();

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

        setSearchParams(prev => {
            const next = new URLSearchParams(prev);

            if (query) {
                next.set("q", query);
            } else {
                next.delete("q");
            }

            return next;
        });
    }
    // reinicio si se borra la query (del URL)
    useEffect(() => {
        setSearch(searchParams.get("q") ?? "");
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
                        <Sheet>
                            <SheetTrigger
                                render={                                    
                                    <Button
                                        size="icon"
                                        className="shrink-0 text-secondary hover:bg-surface/20 hover:text-primary lg:hidden size-10"
                                        aria-label="Abrir menú"
                                    >
                                        <Menu className="size-5" />
                                    </Button>
                                }
                            />

                            <SheetContent
                                side="left"
                                className="bg-primary text-surface"
                            >
                                <SheetHeader>
                                    <SheetTitle className="text-left text-xl font-bold tracking-widest text-secondary">
                                        NORDEN
                                    </SheetTitle>
                                </SheetHeader>

                                <nav className="mt-6 flex flex-col">
                                    {categories.map((category) => (
                                        <Link
                                            key={category.id}
                                            to={`/productos?categoria=${category.slug}${searchParams.get("q") ? `&q=${encodeURIComponent(searchParams.get("q")!)}` : ""}`}
                                            className="border-b border-surface/10 px-2 py-4 text-sm transition-colors hover:text-secondary"
                                        >
                                            {category.name}
                                        </Link>
                                    ))}

                                    <a
                                    href="#cuenta"
                                    className="px-2 py-4 text-sm hover:text-secondary"
                                    >
                                        Mi cuenta
                                    </a>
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
                        <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-secondary">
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
                                            next.delete("q");
                                            return next;
                                        });
                                    }
                                }}
                                placeholder="Buscar productos, marcas..."
                                aria-label="Buscar productos"
                                className="border-border bg-surface/10 pr-12 text-text placeholder:text-text-muted/70 focus-visible:border-border focus-visible:ring-focus/30"
                            />

                            <Button
                                type="submit"
                                variant="ghost"
                                size="icon"
                                aria-label="Buscar"
                                className="absolute right-1 top-1/2 -translate-y-1/2 text-text-subtle hover:bg-surface/20 hover:primary-hover"
                            >
                                <Search className="size-5" />
                            </Button>
                        </div>
                    </form>

                    {/* Botones de acción */}
                    <div className="ml-auto flex shrink-0 items-center gap-2">
                        <Link to="/cuenta" className="">
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Mi cuenta"
                                className="hidden text-secondary hover:bg-surface/20 hover:button-primary-hover sm:inline-flex"
                            >
                                <UserRound className="size-5" />
                            </Button>
                        </Link>

                        <Link to="/carrito" className="">
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Carrito de compras"
                                className="relative text-secondary hover:bg-surface/20 hover:button-primary-hover"
                            >
                                <ShoppingCart className="size-5" />
                                    {
                                        status === "ready" && count > 0 && (
                                            <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-secondary">
                                                { count }
                                            </span>
                                        )
                                    }
                            </Button>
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
                                        next.delete("q");
                                        return next;
                                    });
                                }
                            }}
                            placeholder="Buscar productos, marcas..."
                            aria-label="Buscar productos"
                            className="h-11 border-border-soft/50 bg-surface/10 pr-12 text-text placeholder:text-text-muted/70
                                focus-visible:border-border focus-visible:ring-focus/30
                            "
                        />

                        <Button
                            type="submit"
                            variant="ghost"
                            size="icon"
                            aria-label="Buscar"
                            className="absolute right-1 top-1/2 -translate-y-1/2 text-text-muted hover:bg-surface/20 hover:text-text-secondary"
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
