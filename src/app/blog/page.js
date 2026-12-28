import Demo from "../demo";
import Image from "next/image";
import Link from "next/link";
import { photos } from "../data";
export const metadata = { title: "Blog | Oro Lozano" };
export default function Blog() {
  return (
    <Demo route="contenido">
      <section className="journal">
        <h1>Blog de Oro Lozano</h1>
        <p>Cómo elegir, comparar y cuidar tus piezas de oro.</p>
        <div className="grid">
          {[
            [
              "quilates",
              "Anillo",
              "Oro de 14 o 18 quilates",
              "Qué indica la marca de una joya y cómo comparar dos piezas del mismo peso.",
            ],
            [
              "piezas",
              "Pulsera",
              "¿Qué hace única a una pieza?",
              "Cómo leer el código, el peso y las existencias antes de comprar.",
            ],
            [
              "guias",
              "Cadena",
              "Tu primera compra",
              "Desde la elección de la pieza hasta el seguimiento del pedido.",
            ],
          ].map(([slug, img, title, desc]) => (
            <Link
              key={slug}
              href={slug === "guias" ? "/guias" : "/blog/" + slug}
            >
              <Image
                src={photos[img]}
                alt=""
                width={500}
                height={380}
                unoptimized
              />
              <h2>{title}</h2>
              <p>{desc}</p>
            </Link>
          ))}
        </div>
        <Link className="primary" href="/tienda">
          Comprar oro
        </Link>
      </section>
    </Demo>
  );
}
