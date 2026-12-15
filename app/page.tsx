import About from "@/components/About";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Process from "@/components/Process";
import Products from "@/components/Products";
import Services from "@/components/Services";
import Works from "@/components/Works";
import TransitionsLab, { type Paper } from "@/components/lab/TransitionsLab";

// セクションを1枚ずつの方眼紙にして、スクロールで右下からめくって次の紙へ切り替える(パターンB)。
// WebGL が使えない環境では重なる演出(パターンA)、動きを減らす設定では演出なしの縦スクロールになる。
const papers: Paper[] = [
  { id: "top", code: "00", label: "TOP", node: <Hero /> },
  { id: "services", code: "01", label: "SERVICES", node: <Services /> },
  { id: "works", code: "02", label: "WORKS", node: <Works /> },
  { id: "process", code: "03", label: "PROCESS", node: <Process /> },
  { id: "about", code: "04", label: "ABOUT", node: <About /> },
  { id: "products", code: "05", label: "PRODUCTS", node: <Products /> },
  { id: "contact", code: "06", label: "CONTACT", node: <Contact /> },
];

export default function Home() {
  return (
    <>
      <Header />
      <TransitionsLab pattern="curl" papers={papers} showSwitcher={false} />
      <Footer />
    </>
  );
}
