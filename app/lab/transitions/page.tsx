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
import { parsePattern } from "@/components/lab/patterns";

// セクション切り替え演出の比較用プロトタイプ。本番のトップページ(app/page.tsx)とは独立。
export default async function TransitionsLabPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const pattern = parsePattern(params.pattern);
  // ?webgl=0 で「WebGL が使えない環境」のフォールバックを確認できる(lab 専用)
  const forceNoWebGL = params.webgl === "0";

  const papers: Paper[] = [
    { id: "top", code: "00", label: "TOP", node: <Hero /> },
    { id: "services", code: "01", label: "SERVICES", node: <Services /> },
    { id: "works", code: "02", label: "WORKS", node: <Works /> },
    { id: "process", code: "03", label: "PROCESS", node: <Process /> },
    { id: "about", code: "04", label: "ABOUT", node: <About /> },
    { id: "products", code: "05", label: "PRODUCTS", node: <Products /> },
    { id: "contact", code: "06", label: "CONTACT", node: <Contact /> },
  ];

  return (
    <>
      <Header />
      <TransitionsLab pattern={pattern} papers={papers} forceNoWebGL={forceNoWebGL} />
      <Footer />
    </>
  );
}
