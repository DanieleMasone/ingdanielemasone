import React, {lazy, Suspense, useEffect, useRef} from 'react';
import {Route, Routes, useLocation} from 'react-router-dom';
import './i18n/i18n';
import {Header} from './components/header/Header';
import {Footer} from './components/footer/Footer';
import {NotFound} from './components/notFound/NotFound';
import {Loading} from "@/components/loading/Loading";
import {useTranslation} from "react-i18next";
import {MotionConfig} from "framer-motion";

const Home = lazy(() => import('./pages/home/Home'));
const Experience = lazy(() => import('./pages/experience/Experience'));
const Projects = lazy(() => import('./pages/projects/Projects'));
const GithubProjects = lazy(() => import('./pages/githubProjects/GithubProjects'));
const Courses = lazy(() => import('./pages/courses/Courses'));
const Certifications = lazy(() => import('./pages/certifications/Certifications'));
const Trading = lazy(() => import('./pages/trading/Trading'));
const Testimonials = lazy(() => import('./pages/testimonials/Testimonials'));
const Privacy = lazy(() => import('./pages/privacy/Privacy'));
const CookiePolicy = lazy(() => import('./pages/cookiePolicy/CookiePolicy'));

/**
 * Root layout for the portfolio application.
 *
 * Provides the persistent header, footer, route-level lazy loading,
 * a keyboard-accessible skip link to the main page content, route-change
 * scroll and focus management, and a shared reduced-motion policy for Framer
 * Motion components. Initial page loads preserve the browser's normal focus
 * order; only client-side pathname changes focus the main landmark.
 *
 * @component
 * @module App
 * @returns {JSX.Element} The routed portfolio application shell.
 */
export default function App() {
    const {t} = useTranslation();
    const {pathname} = useLocation();
    const mainRef = useRef(null);
    const previousPathnameRef = useRef(pathname);

    useEffect(() => {
        if (previousPathnameRef.current === pathname) return;

        previousPathnameRef.current = pathname;
        window.scrollTo({top: 0, left: 0, behavior: "auto"});
        mainRef.current?.focus({preventScroll: true});
    }, [pathname]);

    return (
        <MotionConfig reducedMotion="user">
            <div className="flex flex-col min-h-screen">
                <a
                    href="#main-content"
                    className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-white focus:shadow-lg"
                >
                    {t("skip_to_content")}
                </a>
                <Header/>
                <main ref={mainRef} id="main-content" className="flex flex-grow flex-col overflow-auto" tabIndex={-1}>
                    <Suspense fallback={<Loading/>}>
                        <Routes>
                            <Route path="/" element={<Home/>}/>
                            <Route path="/experience/" element={<Experience/>}/>
                            <Route path="/projects/" element={<Projects/>}/>
                            <Route path="/github-projects/" element={<GithubProjects/>}/>
                            <Route path="/courses/" element={<Courses/>}/>
                            <Route path="/certifications/" element={<Certifications/>}/>
                            <Route path="/trading/" element={<Trading/>}/>
                            <Route path="/testimonials/" element={<Testimonials/>}/>
                            <Route path="/privacy/" element={<Privacy/>}/>
                            <Route path="/cookie-policy/" element={<CookiePolicy/>}/>
                            <Route path="*" element={<NotFound/>}/>
                        </Routes>
                    </Suspense>
                </main>
                <Footer/>
            </div>
        </MotionConfig>
    );
}
