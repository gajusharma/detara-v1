import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/libre-caslon-display/latin-400.css";
import "./style.css";
import "./customer.css";
export const metadata = { title: "DETARA · Fine Jewellery" };
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
