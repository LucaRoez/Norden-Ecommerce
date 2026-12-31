
export default function AboutUs() {
  return (
    <section className="bg-background text-text">

      {/* HERO */}
      <section className="grid lg:grid-cols-2 min-h-[580px]">
        <div className="flex flex-col justify-center px-8 py-20 md:px-20 lg:px-28">
          <span className="text-xs uppercase tracking-[0.3em] text-text-muted mb-6">
            Nuestra esencia
          </span>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-light leading-[1.08] tracking-tight">
            Un hogar que
            <span className="block italic font-heading">
              habla de vos.
            </span>
          </h1>

          <p className="mt-8 text-text-secondary leading-7 max-w-md">
            Creemos que los espacios que habitamos tienen el poder
            de transformar nuestra manera de vivir. Por eso,
            seleccionamos objetos que combinan estética,
            funcionalidad y personalidad.
          </p>

          <a
            href="/productos"
            className="
              pt-10 pb-2 inline-flex items-center gap-4 text-sm uppercase tracking-widest w-fit             
              border-b border-primary transition-all duration-500 hover:gap-20 min-[858px]:hover:gap-100
              min-[858px]:hover:gap-120 min-[978px]:hover:gap-150 min-[1024px]:hover:gap-20
              min-[1106px]:hover:gap-30 min-[1184px]:hover:gap-40 min-[1350px]:hover:gap-60
            "
          >
            Explorar colección
            <span>→</span>
          </a>
        </div>

        <div className="min-h-[400px] md:min-h-full">
          <img
            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0"
            alt="Interior contemporáneo con decoración natural"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* HISTORIA DE MARCA */}
      <section className="px-8 py-24 md:px-20 lg:px-32">
        <div className="max-w-3xl mx-auto text-center">
          <span className="text-xs uppercase tracking-[0.3em] text-text-muted">
            Nuestra historia
          </span>

          <h2 className="mt-6 text-3xl md:text-5xl font-light leading-tight">
            Los pequeños detalles hacen
            <span className="italic font-heading"> la diferencia.</span>
          </h2>

          <p className="mt-8 text-text-secondary leading-8">
            Norden nace de una idea simple: el diseño no debería
            ser complicado. Buscamos acercar objetos que aporten
            armonía, carácter y practicidad a los espacios
            cotidianos.
          </p>

          <p className="mt-5 text-text-secondary leading-8">
            Más que seguir tendencias, nos inspira crear
            ambientes que se sientan propios. Lugares donde
            cada elemento tenga sentido y cada detalle
            encuentre su lugar.
          </p>
        </div>
      </section>

      {/* IMAGE + FILOSOFÍA */}
      <section className="grid lg:grid-cols-2 bg-background-alt">
        <div className="min-h-[400px] md:min-h-[550px]">
          <img
            src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace"
            alt="Espacio interior de diseño minimalista"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-center px-8 py-20 md:px-16 lg:px-24">
          <span className="text-xs uppercase tracking-[0.3em] text-text-muted">
            Nuestra filosofía
          </span>

          <h2 className="mt-6 text-4xl md:text-5xl font-light leading-tight">
            Menos ruido.
            <span className="block italic font-heading">
              Más significado.
            </span>
          </h2>

          <p className="mt-8 text-text-secondary leading-8">
            Nos inspira la simplicidad bien pensada.
            Preferimos las formas atemporales, los materiales
            agradables y los objetos que cumplen una función
            sin renunciar a la belleza.
          </p>
        </div>
      </section>

      {/* VALORES */}
      <section className="px-8 py-24 md:px-20 lg:px-32">
        <div className="text-center mb-16">
          <span className="text-xs uppercase tracking-[0.3em] text-text-muted">
            Lo que nos define
          </span>
          <h2 className="mt-5 text-3xl md:text-5xl font-light">
            Nuestra manera de ver el diseño
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-12">
          {
            [
              {
                number: "01",
                title: "Simplicidad",
                text: "Diseños que encuentran belleza en lo esencial, sin elementos innecesarios.",
              },
              {
                number: "02",
                title: "Funcionalidad",
                text: "Objetos pensados para integrarse naturalmente en la vida cotidiana.",
              },
              {
                number: "03",
                title: "Armonía",
                text: "Colores, formas y texturas que conviven para crear espacios equilibrados.",
              },
            ].map((item) => (
              <article key={item.number} className="border-t border-border pt-6">
                <span className="text-sm text-text-subtle">
                  {item.number}
                </span>
                <h3 className="mt-6 text-2xl font-light">
                  {item.title}
                </h3>
                <p className="mt-4 text-text-secondary leading-7">
                  {item.text}
                </p>
              </article>
            ))
          }
        </div>
      </section>

      {/* CTA */}
      <section className="bg-surface-dark text-text-inverse px-8 py-24 text-center">
        <span className="text-xs uppercase tracking-[0.3em] text-decorative-sage">
          Norden · Living spaces
        </span>

        <h2 className="mt-6 text-4xl md:text-6xl font-light">
          Hacé espacio para
          <span className="block italic font-heading">
            lo que importa.
          </span>
        </h2>

        <p className="mt-6 text-decorative-sage max-w-md mx-auto leading-7">
          Descubrí objetos que acompañan tu estilo
          y transforman tus espacios.
        </p>

        <a
          href="/products"
          className="
            inline-block mt-10 px-9 py-4
            border border-text-inverse text-xs uppercase
            tracking-[0.2em] hover:bg-background
            hover:text-primary-hover transition-colors
          "
        >
          Descubrir Norden
        </a>
      </section>

    </section>
  );
}
