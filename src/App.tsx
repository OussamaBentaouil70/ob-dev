import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "@/src/components/layout/Navbar";
import Footer from "@/src/components/layout/Footer";
import Home from "@/src/pages/Home";
import Work from "@/src/pages/Work";
import ProjectDetail from "@/src/pages/ProjectDetail";
import Blog from "@/src/pages/Blog";
import BlogDetail from "@/src/pages/BlogDetail";
import Contact from "@/src/pages/Contact";
import { LanguageProvider } from "@/src/context/LanguageContext";
import SmoothScroll from "@/src/components/layout/SmoothScroll";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <LanguageProvider>
      <Router>
        <ScrollToTop />
        <SmoothScroll>
          <div className="min-h-screen flex flex-col selection:bg-primary selection:text-primary-foreground">
            <Navbar />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/work" element={<Work />} />
<Route path="/work/:id" element={<ProjectDetail />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:id" element={<BlogDetail />} />
                <Route path="/contact" element={<Contact />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </SmoothScroll>
      </Router>
    </LanguageProvider>
  );
}
