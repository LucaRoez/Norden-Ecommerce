
const shippingSteps = [
  {
    number: "01",
    title: "Confirmación",
    description:
      "Una vez realizado tu pedido, recibirás la confirmación correspondiente."
  },
  {
    number: "02",
    title: "Preparación",
    description:
      "Preparamos tus productos para que estén listos para el despacho."
  },
  {
    number: "03",
    title: "Despacho",
    description:
      "Coordinamos la entrega según la dirección y modalidad seleccionadas."
  },
  {
    number: "04",
    title: "Recepción",
    description:
      "Recibí tu pedido y disfrutá de tu nueva selección Norden."
  }
];

const faqs = [
  {
    question: "¿Realizan envíos a todo el país?",
    answer:
      "La cobertura y disponibilidad se confirman según la ubicación de entrega."
  },
  {
    question: "¿Cuánto cuesta el envío?",
    answer:
      "El costo se determina según el destino y las características del pedido."
  },
  {
    question: "¿Cuánto tarda en llegar mi pedido?",
    answer:
      "El plazo estimado se informa al coordinar la entrega."
  },
  {
    question: "¿Qué sucede si mi producto llega dañado?",
    answer:
      "Contactanos para revisar lo sucedido y coordinar una solución."
  }
];

export default function Shipping() {
  return (
    <section className="bg-background text-text">

      {/* HERO */}
      <section className="grid md:grid-cols-2 min-h-[480px]">
        <div className="flex flex-col justify-center px-8 py-20 md:px-20">
          <span className="text-xs tracking-[0.3em] uppercase text-text-muted">
            Norden / Información
          </span>

          <h1 className="mt-7 text-5xl md:text-6xl font-light leading-tight">
            Envíos y
            <span className="block italic font-heading">
              entregas.
            </span>
          </h1>

          <p className="mt-7 max-w-md text-text-secondary leading-7">
            Queremos que recibir tu pedido sea tan sencillo
            como elegirlo. Conocé cómo funciona nuestro
            servicio de entregas.
          </p>
        </div>

        <div className="min-h-[350px]">
          <img
            src="https://images.unsplash.com/photo-1607082349566-187342175e2f"
            alt="Preparación de pedidos"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* SHIPPING INFORMATION */}
      <section className="px-8 py-20 md:px-20">
        <div className="grid md:grid-cols-3 gap-8">

          {[
            {
              icon: "⌖",
              title: "Cobertura",
              text: "Consultá la disponibilidad de entrega para tu ubicación."
            },
            {
              icon: "◷",
              title: "Tiempos",
              text: "Conocé el plazo estimado al coordinar tu pedido."
            },
            {
              icon: "◇",
              title: "Costos",
              text: "El costo se calcula según el destino y el pedido."
            }
          ].map((item) => (
            <article
              key={item.title}
              className="bg-background-alt p-9"
            >
              <span className="text-3xl">{item.icon}</span>
              <h2 className="mt-6 text-xl font-light">
                {item.title}
              </h2>
              <p className="mt-3 text-sm text-text-secondary leading-7">
                {item.text}
              </p>
            </article>
          ))}

        </div>
      </section>

      {/* PROCESS */}
      <section className="px-8 py-20 md:px-20 lg:px-32">
        <div className="max-w-2xl mb-14">
          <span className="text-xs tracking-[0.3em] uppercase text-text-muted">
            Cómo funciona
          </span>
          <h2 className="mt-5 text-4xl md:text-5xl font-light">
            De nuestra tienda
            <span className="italic font-heading"> a tu hogar.</span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {shippingSteps.map((step) => (
            <article
              key={step.number}
              className="border-t border-border pt-6"
            >
              <span className="text-sm text-text-muted">
                {step.number}
              </span>
              <h3 className="mt-5 text-xl font-light">
                {step.title}
              </h3>
              <p className="mt-4 text-sm text-text-secondary leading-7">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-background-alt px-8 py-20 md:px-20">
        <div className="max-w-3xl mx-auto">
          <span className="text-xs tracking-[0.3em] uppercase text-text-muted">
            ¿Necesitás ayuda?
          </span>

          <h2 className="mt-5 mb-10 text-4xl font-light">
            Preguntas frecuentes
          </h2>

          <div>
            {faqs.map((faq, index) => (
              <details
                key={index}
                className="border-t border-border py-6 group"
              >
                <summary className="flex justify-between gap-4 cursor-pointer list-none">
                  <span className="font-light text-lg">
                    {faq.question}
                  </span>
                  <span className="transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>

                <p className="mt-5 text-sm text-text-secondary leading-7">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-8 py-20 text-center">
        <h2 className="text-3xl md:text-4xl font-light">
          ¿Tenés alguna consulta?
        </h2>

        <p className="mt-5 text-text-secondary">
          Estamos disponibles para ayudarte con tu pedido.
        </p>

        <a
          href="/contacto"
          className="
            inline-block mt-8 bg-surface-dark text-surface
            px-9 py-4 text-xs tracking-[0.2em] uppercase
            hover:bg-button-secondary hover:text-text
            active:text-surface active:duration-0 transition-colors
          "
        >
          Contactanos
        </a>
      </section>

    </section>
  );
}
