import { useEffect } from "react";
import { Link, useNavigate } from "react-router";

import { useAuth } from "@/hooks/useAuth";

import { Button } from "@/components/ui/button";
import { UserRound, LogOut } from "lucide-react";
import MyPurchases from "@/components/layout/account/MyPurchases";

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
          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-text-muted">
            Mi espacio
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-secondary">
            Hola, {user.name}
          </h1>
          <p className="mt-3 text-sm text-text-muted">
            Gestioná tu información y consultá tu actividad en Norden.
          </p>
        </header>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="rounded-sm border border-border bg-background p-6">
            <div className="mb-5 flex items-center gap-3">
              <UserRound className="size-5 text-secondary" />
              <h2 className="font-semibold text-secondary">
                Datos personales
              </h2>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <p className="mb-1 text-text-muted">Nombre</p>
                <p className="text-secondary">{user.name}</p>
              </div>
              <div>
                <p className="mb-1 text-text-muted">
                  Correo electrónico
                </p>
                <p className="break-all text-secondary">{user.email}</p>
              </div>
            </div>
          </div>

          <MyPurchases user={user} />
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8">
          <Link to="/productos" className="
              text-sm text-secondary underline underline-offset-4 transition-opacity
              duration-400 hover:opacity-70 active:font-semibold
            "
          >
            Seguir explorando
          </Link>

          <Button onClick={handleLogout} className="
            bg-surface text-primary-light border-[1.5px] border-primary-light
            transition-colors duration-300 hover:bg-primary hover:text-surface-alt
            active:text-surface active:font-semibold active:duration-0
          ">
            <LogOut className="mr-2 size-4" />
            Cerrar sesión
          </Button>
        </div>
      </div>
    </section>
  );
}
