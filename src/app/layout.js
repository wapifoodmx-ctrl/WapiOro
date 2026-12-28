import "./globals.css";

export const metadata = {
  title: "Oro Lozano | Joyería",
  description: "Colección de joyería de Oro Lozano. Tienda de demostración.",
  robots: { index: false, follow: false },
  icons: { icon: "/oro.svg" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es-MX">
      <body>{children}</body>
    </html>
  );
}
