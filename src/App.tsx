import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { AppProvider, useApp } from "@/context/app-context";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { HomePage } from "@/pages/home-page";
import { ProjectsPage } from "@/pages/projects-page";
import { AboutPage } from "@/pages/about-page";
import { BlogPage } from "@/pages/blog-page";
import { PostPage } from "@/pages/post-page";
import { GalleryPage } from "@/pages/gallery-page";

const DevFloatingBar = import.meta.env.DEV
  ? lazy(() =>
      import("@/components/dev/dev-floating-bar").then((m) => ({
        default: m.DevFloatingBar,
      }))
    )
  : null;

function ScrollToTop() {
  const { pathname } = useLocation();
  const routeKey = pathname.startsWith("/projects") ? "/projects" : pathname;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [routeKey]);
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  const routeKey = location.pathname.startsWith("/projects") ? "/projects" : location.pathname;
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={routeKey}>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:slug" element={<ProjectsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<PostPage />} />
        <Route path="/sketchbook" element={<GalleryPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </AnimatePresence>
  );
}

function AppShell() {
  const { motionPref } = useApp();
  return (
    <MotionConfig reducedMotion={motionPref === "reduced" ? "always" : "user"}>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <ScrollToTop />
        <AnalyticsTracker />
        <div className="page-bg" aria-hidden="true" />
        <Header />
        <AnimatedRoutes />
        <Footer />
        {import.meta.env.DEV && DevFloatingBar && (
          <Suspense fallback={null}>
            <DevFloatingBar />
          </Suspense>
        )}
      </BrowserRouter>
    </MotionConfig>
  );
}

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
