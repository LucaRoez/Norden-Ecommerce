import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";

import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        if (login(email.trim(), password)) {
        navigate("/cuenta");
        } else {
        setError("El correo electrónico o la contraseña son incorrectos.");
        }
    };

    return (
        <section className="min-h-[70vh] flex items-center justify-center px-6 py-16">
            <div className="w-full max-w-md">
                <div className="mb-10 text-center">
                    <p className="mb-3 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                        Bienvenido de nuevo
                    </p>
                    <h1 className="text-3xl font-medium tracking-tight text-secondary">
                        Iniciar sesión
                    </h1>
                    <p className="mt-3 text-sm text-muted-foreground">
                        Accedé a tu cuenta para continuar tu experiencia en Norden.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <Label htmlFor="email">Correo electrónico</Label>
                        <Input
                            id="email"
                            type="email"
                            autoComplete="email"
                            placeholder="nombre@ejemplo.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="rounded-none"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="password">Contraseña</Label>
                        <Input
                            id="password"
                            type="password"
                            autoComplete="current-password"
                            placeholder="Tu contraseña"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="rounded-none"
                        />
                    </div>

                    {error && (
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                    )}

                    <Button type="submit" className="
                        w-full rounded-none transition-colors duration-400 bg-button-primary text-surface
                        hover:bg-button-secondary hover:text-text active:text-surface active:duration-0
                    ">
                        Iniciar sesión
                    </Button>
                </form>

                <p className="mt-8 text-center text-sm text-muted-foreground">
                    ¿Todavía no tenés una cuenta?{" "}
                    <Link
                        to="/registro"
                        className="
                            font-medium text-secondary underline underline-offset-4 hover:opacity-70
                            active:font-semibold active:text-secondary-light
                        "
                    >
                        Registrate
                    </Link>
                </p>
            </div>
        </section>
    );
}
