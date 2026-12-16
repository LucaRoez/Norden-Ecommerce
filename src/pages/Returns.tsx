
import { Link } from "react-router";
import {
    Package,
    ClipboardList,
    ArrowRight,
    RefreshCcw,
    type LucideIcon,
} from "lucide-react";

type Step = {
    number: string;
    icon: LucideIcon;
    title: string;
    description: string;
};

type Condition = {
    title: string;
    description: string;
};

type FAQ = {
    question: string;
    answer: string;
};

const steps: Step[] = [
    {
        number: "01",
        icon: ClipboardList,
        title: "Contactanos",
        description:
            "Comunicate con nuestro equipo indicando tu número de pedido y el motivo de tu solicitud.",
    },
    {
        number: "02",
        icon: Package,
        title: "Evaluamos tu solicitud",
        description:
            "Revisaremos el caso y te indicaremos cómo proceder según las condiciones aplicables.",
    },
    {
        number: "03",
        icon: RefreshCcw,
        title: "Coordinamos la solución",
        description:
            "Una vez aprobada la solicitud, coordinaremos los siguientes pasos para resolverla.",
    },
];

const conditions: Condition[] = [
    {
        title: "Estado del producto",
        description:
            "Para evaluar una solicitud, es importante que el producto conserve su estado original y sus componentes, cuando corresponda.",
    },
    {
        title: "Comprobante de compra",
        description:
            "Necesitaremos identificar la compra mediante el número de pedido o el comprobante correspondiente.",
    },
    {
        title: "Productos con inconvenientes",
        description:
            "Si recibiste un producto dañado, incorrecto o con algún defecto, contactanos para evaluar el caso.",
    },
    {
        title: "Evaluación individual",
        description:
            "Cada solicitud será revisada según el producto, las circunstancias de la compra y las condiciones comerciales y legales aplicables.",
    },
];

const faqs: FAQ[] = [
    {
        question: "¿Cómo solicito un cambio o devolución?",
        answer:
            "Contactanos indicando tu número de pedido y explicando el motivo de tu solicitud. Nuestro equipo te orientará sobre los pasos a seguir.",
    },
    {
        question: "¿Qué sucede si recibí un producto dañado?",
        answer:
            "Comunicate con nosotros lo antes posible y adjuntá fotografías del producto y su embalaje para que podamos evaluar el inconveniente.",
    },
    {
        question: "¿Puedo cambiar un producto por otro?",
        answer:
            "La posibilidad de realizar un cambio dependerá de la disponibilidad del producto y de las condiciones aplicables a tu compra.",
    },
    {
        question: "¿Cuánto tarda el proceso?",
        answer:
            "El tiempo dependerá del tipo de solicitud y de la coordinación necesaria. Nuestro equipo te informará los plazos correspondientes.",
    },
];

export default function Returns() {
    return (
        <section className="bg-background text-text">

            {/* Hero */}
            <section className="px-6 lg:px-12 pt-20 pb-16 lg:pt-28 lg:pb-24">
                <div className="max-w-7xl mx-auto">
                    <p className="text-xs tracking-[.25em] uppercase text-text-secondary mb-6">
                        Atención al cliente
                    </p>

                    <h1 className="text-4xl sm:text-5xl lg:text-7xl font-medium tracking-tight max-w-4xl">
                        Cambios y devoluciones.
                    </h1>

                    <p className="mt-7 text-base lg:text-lg text-text-secondary max-w-2xl leading-relaxed">
                        Queremos que tu experiencia con Norden sea satisfactoria.
                        Si necesitás realizar un cambio o tenés algún inconveniente
                        con tu compra, estamos para ayudarte.
                    </p>
                </div>
            </section>

            {/* Intro */}
            <section className="bg-surface px-6 lg:px-12 py-14 lg:py-20">
                <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

                    <div>
                        <p className="text-xs tracking-[.25em] uppercase text-text-secondary mb-5">
                            Nuestra atención
                        </p>

                        <h2 className="text-3xl lg:text-4xl font-medium tracking-tight">
                            Cada situación merece una solución clara.
                        </h2>
                    </div>

                    <p className="text-text-secondary leading-relaxed lg:text-lg">
                        Nuestro equipo está disponible para revisar inconvenientes
                        relacionados con tus compras y orientarte durante el
                        proceso. Para agilizar la atención, tené a mano los datos
                        de tu pedido y cualquier información que ayude a explicar
                        lo sucedido.
                    </p>
                </div>
            </section>

            {/* Conditions */}
            <section className="px-6 lg:px-12 py-20 lg:py-28">
                <div className="max-w-7xl mx-auto">

                    <div className="max-w-2xl mb-14">
                        <p className="text-xs tracking-[.25em] uppercase text-text-secondary mb-5">
                            Información importante
                        </p>

                        <h2 className="text-3xl lg:text-4xl font-medium tracking-tight">
                            Antes de iniciar una solicitud.
                        </h2>

                        <p className="mt-5 text-text-secondary leading-relaxed">
                            Estos son algunos aspectos que nos ayudarán a
                            gestionar tu consulta.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12">
                        {conditions.map((condition, index) => (
                            <div
                                key={condition.title}
                                className="border-t border-border py-7"
                            >
                                <span className="text-xs text-text-secondary">
                                    0{index + 1}
                                </span>

                                <h3 className="mt-4 text-xl font-medium">
                                    {condition.title}
                                </h3>

                                <p className="mt-3 text-sm text-text-secondary leading-relaxed">
                                    {condition.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Process */}
            <section className="bg-surface px-6 lg:px-12 py-20 lg:py-24">
                <div className="max-w-7xl mx-auto">

                    <div className="max-w-2xl mb-14">
                        <p className="text-xs tracking-[.25em] uppercase text-text-secondary mb-5">
                            El proceso
                        </p>

                        <h2 className="text-3xl lg:text-4xl font-medium tracking-tight">
                            ¿Cómo gestionar tu solicitud?
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                        {steps.map((step) => {
                            const Icon = step.icon;

                            return (
                                <div key={step.number}>
                                    <div className="flex justify-between items-center border-b border-border pb-5">
                                        <span className="text-sm text-text-secondary">
                                            {step.number}
                                        </span>
                                        <Icon size={22} strokeWidth={1.5} />
                                    </div>

                                    <h3 className="mt-6 text-xl font-medium">
                                        {step.title}
                                    </h3>

                                    <p className="mt-3 text-sm text-text-secondary leading-relaxed">
                                        {step.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section className="px-6 lg:px-12 py-20 lg:py-28">
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16">

                    <div>
                        <p className="text-xs tracking-[.25em] uppercase text-text-secondary mb-5">
                            Preguntas frecuentes
                        </p>

                        <h2 className="text-3xl lg:text-4xl font-medium tracking-tight">
                            ¿Tenés alguna duda?
                        </h2>

                        <p className="mt-5 text-text-secondary leading-relaxed">
                            Estas son algunas consultas habituales sobre
                            cambios y devoluciones.
                        </p>
                    </div>

                    <div>
                        {faqs.map((faq) => (
                            <details
                                key={faq.question}
                                className="group border-b border-border py-5"
                            >
                                <summary className="flex justify-between items-center gap-5 cursor-pointer list-none font-medium">
                                    {faq.question}
                                    <ArrowRight
                                        size={17}
                                        className="shrink-0 transition-transform group-open:rotate-90"
                                    />
                                </summary>

                                <p className="mt-4 text-sm text-text-secondary leading-relaxed">
                                    {faq.answer}
                                </p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="bg-primary text-primary-foreground px-6 py-16 lg:py-20 text-center">
                <h2 className="text-3xl lg:text-4xl font-medium">
                    ¿Necesitás asistencia?
                </h2>

                <p className="mt-4 opacity-75 max-w-xl mx-auto">
                    Escribinos y te ayudaremos a encontrar la mejor manera
                    de resolver tu solicitud.
                </p>

                <Link
                    to="/contacto"
                    className="
                        inline-flex items-center gap-3 mt-8 px-7 py-4
                        text-text-inverse text-sm font-medium border border-text-inverse
                        hover:bg-background hover:text-primary-hover transition-colors
                    "
                >
                    Contactar con Norden
                    <ArrowRight size={16} />
                </Link>
            </section>

        </section>
    );
}
