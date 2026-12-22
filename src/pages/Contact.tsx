import { useState } from "react";
import {
    Mail,
    MessageCircle,
    ArrowUpRight,
    Send,
} from "lucide-react";
import { FaInstagram } from "react-icons/fa";
import { Button } from "@/components/ui/button";

type ContactForm = {
    name: string;
    email: string;
    subject: string;
    message: string;
};

interface ContactProps {
    email?: string;
    whatsapp?: string;
    instagram?: string;
}

export default function Contact({ email, whatsapp, instagram }: ContactProps) {
    const [form, setForm] = useState<ContactForm>({
        name: "",
        email: "",
        subject: "Consulta general",
        message: "",
    });
    const contactMethods = [
        {
            icon: Mail,
            title: "Correo electrónico",
            description: "Para consultas generales y asistencia.",
            value: email,
            href: `mailto:${email}`,
        },
        {
            icon: MessageCircle,
            title: "WhatsApp",
            description: "Para una atención más directa.",
            value: "Contactar por WhatsApp",
            href: `https://wa.me/${whatsapp}`,
        },
        {
            icon: FaInstagram,
            title: "Instagram",
            description: "Conocé nuestras novedades y colecciones.",
            value: "@norden",
            href: instagram,
        },
    ];

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.ChangeEvent<HTMLFormElement>) => {
        e.preventDefault();

        const body = `
            Nombre: ${form.name}
            Correo: ${form.email}
            Motivo: ${form.subject}

            Mensaje:
            ${form.message}
        `;

        window.location.href =
            `mailto:${email}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(body)}`;
    };

    return (
        <section className="bg-background text-text">

            {/* Hero */}
            <section className="px-6 lg:px-12 pt-20 pb-16 lg:pt-28 lg:pb-24">
                <div className="max-w-7xl mx-auto">
                    <p className="text-xs tracking-[.25em] uppercase text-text-secondary mb-6">
                        Estamos para ayudarte
                    </p>

                    <h1 className="text-4xl sm:text-5xl lg:text-7xl font-medium tracking-tight max-w-4xl">
                        Hablemos de lo que necesitás.
                    </h1>

                    <p className="mt-7 text-base lg:text-lg text-text-secondary max-w-2xl leading-relaxed">
                        Si tenés alguna consulta sobre nuestros productos,
                        pedidos o servicios, estamos disponibles para ayudarte.
                    </p>
                </div>
            </section>

            {/* Contact information */}
            <section className="bg-surface px-6 lg:px-12 py-16 lg:py-20">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-16">
                        {contactMethods.map((method) => {
                            const Icon = method.icon;

                            return (
                                <a
                                    key={method.title}
                                    href={method.href}
                                    target={method.href?.startsWith("http") ? "_blank" : undefined}
                                    rel="noopener noreferrer"
                                    className="group"
                                >
                                    <Icon size={23} strokeWidth={1.5} />

                                    <h2 className="mt-6 text-xl font-medium">
                                        {method.title}
                                    </h2>

                                    <p className="mt-2 text-sm text-text-secondary">
                                        {method.description}
                                    </p>

                                    <span className="inline-flex items-center gap-2 mt-5 text-sm font-medium">
                                        {method.value}
                                        <ArrowUpRight
                                            size={15}
                                            className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                                        />
                                    </span>
                                </a>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Contact form */}
            <section className="px-6 lg:px-12 py-20 lg:py-28">
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">

                    <div>
                        <p className="text-xs tracking-[.25em] uppercase text-text-secondary mb-5">
                            Contacto directo
                        </p>

                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight">
                            Contanos cómo podemos ayudarte.
                        </h2>

                        <p className="mt-6 text-text-secondary leading-relaxed max-w-md">
                            Completá el formulario y envianos tu consulta.
                            Nuestro equipo podrá ayudarte con la información
                            que necesitás.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">

                        <div>
                            <label className="block text-sm mb-2" htmlFor="name">
                                Nombre
                            </label>
                            <input
                                id="name"
                                name="name"
                                required
                                value={form.name}
                                onChange={handleChange}
                                className="w-full bg-transparent border-b border-border py-3 outline-none focus:border-text"
                                placeholder="Tu nombre"
                            />
                        </div>

                        <div>
                            <label className="block text-sm mb-2" htmlFor="email">
                                Correo electrónico
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                value={form.email}
                                onChange={handleChange}
                                className="w-full bg-transparent border-b border-border py-3 outline-none focus:border-text"
                                placeholder="tu@email.com"
                            />
                        </div>

                        <div>
                            <label className="block text-sm mb-2" htmlFor="subject">
                                Motivo de consulta
                            </label>
                            <select
                                id="subject"
                                name="subject"
                                value={form.subject}
                                onChange={handleChange}
                                className="w-full bg-transparent border-b border-border py-3 outline-none"
                            >
                                <option>Consulta general</option>
                                <option>Información sobre productos</option>
                                <option>Estado de mi pedido</option>
                                <option>Envíos</option>
                                <option>Cambios y devoluciones</option>
                                <option>Otro motivo</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm mb-2" htmlFor="message">
                                Mensaje
                            </label>
                            <textarea
                                id="message"
                                name="message"
                                required
                                rows={5}
                                value={form.message}
                                onChange={handleChange}
                                className="
                                    w-full bg-transparent border-b border-border py-3 outline-none resize-none focus:border-text
                                "
                                placeholder="Escribí tu consulta..."
                            />
                        </div>

                        <Button
                            type="submit"
                            className="
                                flex items-center justify-center gap-3 py-6 px-8 md:text-lg rounded-none
                                bg-button-primary text-surface transition-colors
                                hover:bg-button-secondary hover:text-text active:text-surface active:duration-0
                            "
                        >
                            Enviar consulta
                            <Send size={16} />
                        </Button>
                    </form>
                </div>
            </section>

            {/* Final CTA */}
            <section className="bg-primary text-primary-foreground px-6 py-16 lg:py-20 text-center">
                <h2 className="text-3xl lg:text-4xl font-medium">
                    Estamos a un mensaje de distancia.
                </h2>
                <p className="mt-4 opacity-75">
                    Elegí el canal que te resulte más cómodo.
                </p>
            </section>

        </section>
    );
}
