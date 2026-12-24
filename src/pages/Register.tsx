import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";

import { useAuth } from "@/hooks/useAuth";
import { createUserProfile } from "@/services/userServices";
import { validateCommonField } from "@/utils/validations";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/layout/FieldError";
import type { User } from "@/interfaces/user";

type RegisterField =
    | "name"
    | "email"
    | "phone"
    | "street"
    | "number"
    | "city"
    | "department"
    | "password"
    | "confirmPassword";

type RegisterErrors = Partial<Record<RegisterField, string>>;

const validateRegisterField = (
    field: RegisterField,
    value: string,
    password?: string
): string => {
    if (
        field === "name" ||
        field === "email" ||
        field === "phone" ||
        field === "city"
    ) {
        return validateCommonField(field, value);
    }

    const normalizedValue = value.trim();

    if (!normalizedValue) {
        return "Este campo es obligatorio.";
    }

    switch (field) {
        case "street":
            if (normalizedValue.length < 3) {
                return "Ingresá una calle válida.";
            }
            if (normalizedValue.length > 100) {
                return "La calle no puede superar los 100 caracteres.";
            }
            if (!/^[\p{L}\d\s.'#/-]+$/u.test(normalizedValue)) {
                return "Ingresá una calle válida.";
            }
            break;

        case "number":
            if (!/^[\p{L}\d\s./#-]{1,15}$/u.test(normalizedValue)) {
                return "Ingresá un número de vivienda válido.";
            }
            break;

        case "department":
            if (!/^[\p{L}\s'-]{3,40}$/u.test(normalizedValue)) {
                return "Ingresá un departamento válido.";
            }
            break;

        case "password":
            if (value.length < 6) {
                return "La contraseña debe tener al menos 6 caracteres.";
            }
            break;

        case "confirmPassword":
            if (value !== password) {
                return "Las contraseñas no coinciden.";
            }
            break;
    }

    return "";
};

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");

    const [street, setStreet] = useState("");
    const [number, setNumber] = useState("");
    const [city, setCity] = useState("");
    const [department, setDepartment] = useState("");
    
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [errors, setErrors] = useState<RegisterErrors>({});
    const [touched, setTouched] = useState<
        Partial<Record<RegisterField, boolean>>
    >({});
    const [submitError, setSubmitError] = useState("");

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const field = name as RegisterField;

        const setters: Record<RegisterField, (value: string) => void> = {
            name: setName,
            email: setEmail,
            phone: setPhone,
            street: setStreet,
            number: setNumber,
            city: setCity,
            department: setDepartment,
            password: setPassword,
            confirmPassword: setConfirmPassword,
        };

        setters[field](value);

        if (touched[field]) {
            setErrors(prev => ({
                ...prev,
                [field]: validateRegisterField(
                    field,
                    value,
                    field === "confirmPassword" ? password : password
                ),
            }));
        }

        if (field === "password" && touched.confirmPassword) {
            setErrors(prev => ({
                ...prev,
                confirmPassword: validateRegisterField(
                    "confirmPassword",
                    confirmPassword,
                    value
                ),
            }));
        }
    };

    const handleBlur = (e: React.ChangeEvent<HTMLInputElement>) => {
        const field = e.target.name as RegisterField;

        setTouched(prev => ({
            ...prev,
            [field]: true,
        }));

        setErrors(prev => ({
            ...prev,
            [field]: validateRegisterField(field, e.target.value, password),
        }));
    };

    const validateRegister = (): boolean => {
        const fields: RegisterField[] = [
            "name",
            "email",
            "phone",
            "street",
            "number",
            "city",
            "department",
            "password",
            "confirmPassword",
        ];

        const values: Record<RegisterField, string> = {
            name,
            email,
            phone,
            street,
            number,
            city,
            department,
            password,
            confirmPassword,
        };

        const newErrors: RegisterErrors = {};

        fields.forEach(field => {
            const error = validateRegisterField(
                field,
                values[field],
                password
            );

            if (error) newErrors[field] = error;
        });

        setErrors(newErrors);
        setTouched(
            Object.fromEntries(fields.map(field => [field, true]))
        );

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitError("");

        if (!validateRegister()) return;

        const authUser = register(
            name.trim(),
            email.trim(),
            password
        );

        if (!authUser) {
            setSubmitError("Ya existe una cuenta registrada con ese correo.");
            return;
        }

        try {
            const profile: User = {
                id: authUser.id,
                name: authUser.name,
                email: authUser.email,
                phone: phone.trim(),
                address: {
                    id: crypto.randomUUID(),
                    userId: authUser.id,
                    recipient: name.trim(),
                    street: street.trim(),
                    number: number.trim(),
                    city: city.trim(),
                    department: department.trim(),
                    isDefault: true,
                },
                createdAt: new Date().toISOString(),
            };

            createUserProfile(profile);
            navigate("/cuenta");
            
        } catch (error) {
            console.error("Error al crear el perfil:", error);
            setSubmitError(
                "La cuenta se creó, pero no se pudo guardar el perfil. Intentá nuevamente."
            );
        }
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
                    {
                        submitError && (
                            <p role="alert" className="text-sm text-destructive">
                                {submitError}
                            </p>
                        )
                    }

                    {/* Datos personales */}
                    <div className="space-y-5">
                        <h2 className="text-lg font-medium text-secondary">
                            Datos personales
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div className="space-y-2 sm:col-span-2">
                                <Label htmlFor="name">Nombre completo</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    type="text"
                                    autoComplete="name"
                                    placeholder="Tu nombre"
                                    value={name}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    required
                                    className="rounded-sm"
                                />
                                <FieldError error={errors.name} touched={touched.name} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email">Correo electrónico</Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="nombre@ejemplo.com"
                                    value={email}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    required
                                    className="rounded-sm"
                                />
                                <FieldError error={errors.email} touched={touched.email} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="phone">Teléfono</Label>
                                <Input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    autoComplete="tel"
                                    placeholder="Tu número de teléfono"
                                    value={phone}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    required
                                    className="rounded-sm"
                                />
                                <FieldError error={errors.phone} touched={touched.phone} />
                            </div>
                        </div>
                    </div>

                    {/* Dirección habitual */}
                    <div className="space-y-5">
                        <h2 className="text-lg font-medium text-secondary">
                            Dirección habitual
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div className="space-y-2">
                                <Label htmlFor="street">Calle</Label>
                                <Input
                                    id="street"
                                    name="street"
                                    type="text"
                                    autoComplete="address-line1"
                                    placeholder="Nombre de la calle"
                                    value={street}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    required
                                    className="rounded-sm"
                                />
                                <FieldError error={errors.street} touched={touched.street} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="number">Número</Label>
                                <Input
                                    id="number"
                                    name="number"
                                    type="text"
                                    placeholder="Número de vivienda"
                                    value={number}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    required
                                    className="rounded-sm"
                                />
                                <FieldError error={errors.number} touched={touched.number} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="city">Ciudad</Label>
                                <Input
                                    id="city"
                                    name="city"
                                    type="text"
                                    autoComplete="address-level2"
                                    placeholder="Tu ciudad"
                                    value={city}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    required
                                    className="rounded-sm"
                                />
                                <FieldError error={errors.city} touched={touched.city} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="department">Departamento</Label>
                                <Input
                                    id="department"
                                    name="department"
                                    type="text"
                                    autoComplete="address-level1"
                                    placeholder="Tu departamento"
                                    value={department}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    required
                                    className="rounded-sm"
                                />
                                <FieldError error={errors.department} touched={touched.department} />
                            </div>
                        </div>
                    </div>

                    {/* Seguridad */}
                    <div className="space-y-5">
                        <h2 className="text-lg font-medium text-secondary">
                            Seguridad de la cuenta
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div className="space-y-2">
                                <Label htmlFor="password">Contraseña</Label>
                                <Input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="new-password"
                                    placeholder="Mínimo 6 caracteres"
                                    value={password}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    minLength={6}
                                    required
                                    className="rounded-sm"
                                />
                                <FieldError error={errors.password} touched={touched.password} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">
                                    Confirmar contraseña
                                </Label>
                                <Input
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    type="password"
                                    autoComplete="new-password"
                                    placeholder="Repetí tu contraseña"
                                    value={confirmPassword}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    required
                                    className="rounded-sm"
                                />
                                <FieldError error={errors.confirmPassword} touched={touched.confirmPassword} />
                            </div>
                        </div>
                    </div>
                    
                    <Button
                        type="submit" className="
                            w-full rounded-sm bg-button-primary text-surface transition-colors duration-400
                            hover:bg-button-secondary hover:text-text active:text-surface active:duration-0
                        "
                    >
                        Crear cuenta
                    </Button>
                </form>

                <p className="mt-8 text-center text-sm text-muted-foreground">
                    ¿Ya tenés una cuenta?{" "}
                    <Link
                        to="/iniciar-sesion" className="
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
