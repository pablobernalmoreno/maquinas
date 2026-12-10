import "./globals.css";

export const metadata = { title: "Máquinas", description: "Registro diario de entregas" };

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
