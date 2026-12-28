import Link from "next/link";
import Image from "next/image";
import Demo from "./demo";
import { photos } from "./data";
export default function Reading({ title, photo, children }) {
  return (
    <Demo route="contenido">
      <section className="reading">
        <div>
          <h1>{title}</h1>
          {children}
          <Link href="/tienda" className="primary">
            Comprar oro
          </Link>{" "}
          <Link href="/blog">Más artículos</Link>
        </div>
        <Image
          src={photos[photo]}
          alt={photo}
          width={600}
          height={600}
          unoptimized
        />
      </section>
    </Demo>
  );
}
