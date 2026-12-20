const trustBar = {
    "Envíos a todo el país": "Recibí tus productos rápido y seguro",
    "Compra protegida": "Tus datos y pagos están seguros",
    "Devoluciones fáciles": "Comprá con tranquilidad",
    "Productos sustentables": "Pensados para el futuro",
};

const TrustBar = () => (
    <section id="trust-bar" className="border-y border-border bg-background px-5 py-6 sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-[1600px] grid-cols-2 gap-x-5 gap-y-6 lg:grid-cols-4">
            {Object.entries(trustBar).map(([title, description]) => (
                <div key={title} className="border-l border-border-strong pl-4">
                    <h3 className="font-semibold text-text">{title}</h3>
                    <p className="mt-1 text-sm text-text-secondary">{description}</p>
                </div>
            ))}
        </div>
    </section>
);

export default TrustBar;
