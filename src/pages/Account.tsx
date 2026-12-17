import { useEffect } from "react";
import { Link, useNavigate } from "react-router";

import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { UserRound, LogOut, ShoppingBag } from "lucide-react";

export default function Account() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/iniciar-sesion", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated || !user) return null;

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <section className="min-h-[70vh] px-6 py-16">
      <div className="mx-auto max-w-4xl">
        <header className="mb-12">
          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Mi espacio
          </p>
          <h1 className="text-3xl font-medium tracking-tight text-secondary">
            Hola, {user.name}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Gestioná tu información y consultá tu actividad en Norden.
          </p>
        </header>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="border border-border bg-background p-6">
            <div className="mb-5 flex items-center gap-3">
              <UserRound className="size-5 text-secondary" />
              <h2 className="font-medium text-secondary">
                Datos personales
              </h2>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <p className="mb-1 text-muted-foreground">Nombre</p>
                <p className="text-secondary">{user.name}</p>
              </div>
              <div>
                <p className="mb-1 text-muted-foreground">
                  Correo electrónico
                </p>
                <p className="break-all text-secondary">{user.email}</p>
              </div>
            </div>
          </div>

          <div className="border border-border bg-background p-6">
            <div className="mb-5 flex items-center gap-3">
              <ShoppingBag className="size-5 text-secondary" />
              <h2 className="font-medium text-secondary">
                Mis compras
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-muted-foreground">
              Acá podrás consultar tus pedidos y el estado de tus compras.
            </p>
            <p className="mt-3 text-xs text-muted-foreground">
              Esta sección es una demostración.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8">
          <Link
            to="/productos"
            className="text-sm text-secondary underline underline-offset-4 hover:opacity-70"
          >
            Seguir explorando
          </Link>

          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="mr-2 size-4" />
            Cerrar sesión
          </Button>
        </div>
      </div>
    </section>
  );
}
