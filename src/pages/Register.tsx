import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";

import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        if (password.length < 6) {
        setError("La contraseña debe tener al menos 6 caracteres.");
        return;
        }

        if (password !== confirmPassword) {
        setError("Las contraseñas no coinciden.");
        return;
        }

        if (!register(name.trim(), email.trim(), password)) {
        setError("Ya existe una cuenta registrada con ese correo.");
        return;
        }

        navigate("/cuenta");
    };

    return (
        <section className="min-h-[70vh] flex items-center justify-center px-6 py-16">
            <div className="w-full max-w-md">
                <div className="mb-10 text-center">
                    <p className="mb-3 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                        Un espacio para vos
                    </p>
                    <h1 className="text-3xl font-medium tracking-tight text-secondary">
                        Crear una cuenta
                    </h1>
                    <p className="mt-3 text-sm text-muted-foreground">
                        Registrate para disfrutar de una experiencia más personalizada.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <Label htmlFor="name">Nombre completo</Label>
                        <Input
                            id="name"
                            type="text"
                            autoComplete="name"
                            placeholder="Tu nombre"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            className="rounded-none"
                        />
                    </div>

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
                            autoComplete="new-password"
                            placeholder="Mínimo 6 caracteres"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            minLength={6}
                            required
                            className="rounded-none"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Confirmar contraseña</Label>
                        <Input
                            id="confirmPassword"
                            type="password"
                            autoComplete="new-password"
                            placeholder="Repetí tu contraseña"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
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
                        Crear cuenta
                    </Button>
                </form>

                <p className="mt-8 text-center text-sm text-muted-foreground">
                    ¿Ya tenés una cuenta?{" "}
                    <Link
                        to="/iniciar-sesion"
                        className="
                            font-medium text-secondary underline underline-offset-4
                            hover:opacity-70 active:font-semibold active:text-secondary-light
                        "
                    >
                        Iniciá sesión
                    </Link>
                </p>
            </div>
        </section>
    );
}
