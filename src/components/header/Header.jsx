import React, {useEffect, useRef, useState} from 'react';
import {Link, useLocation} from 'react-router';
import {LanguageSwitcher} from '../ui/languageSwitcher/LanguageSwitcher';
import {DarkModeToggle} from '../ui/darkModeToggle/DarkModeToggle';
import {useTranslation} from 'react-i18next';
import {ChevronDown, Menu, X} from 'lucide-react';
import {Disclosure} from '@headlessui/react';
import clsx from "clsx";
import {interactiveClasses} from "@/styles/commonClasses";
import {siteIdentity} from "@/config/siteIdentity";
import {useDisclosureDismiss} from "@/hooks/useDisclosureDismiss";

/**
 * Normalizes route paths for active-state comparisons while links keep their
 * GitHub Pages canonical trailing slash.
 *
 * @param {string} path - Route path from React Router or navigation config.
 * @returns {string} Comparable path without trailing slashes, except for `/`.
 */
const getComparablePath = (path) => (path === "/" ? "/" : path.replace(/\/+$/g, ""));

/**
 * Portfolio header with primary navigation, language switcher, and theme toggle.
 *
 * Supports desktop navigation, a mobile menu, active route states, and a
 * portfolio dropdown that closes when the route changes, the user clicks
 * outside, moves focus elsewhere, presses Escape, or crosses the desktop
 * breakpoint. Escape returns focus to the disclosure that handled it. On a
 * breakpoint change, focus moves to the visible navigation trigger when the
 * previously focused control becomes hidden. The mobile panel scrolls within
 * the available viewport height.
 *
 * @component
 * @module components/header/Header
 * @returns {JSX.Element} Responsive portfolio header with navigation controls.
 */
export function Header() {
    const {t} = useTranslation();
    const {pathname} = useLocation();
    const currentPath = getComparablePath(pathname);
    const [menuOpen, setMenuOpen] = useState(false);
    const [portfolioOpen, setPortfolioOpen] = useState(false);
    const [desktopLayout, setDesktopLayout] = useState(null);
    const headerRef = useRef(null);
    const headerFocusRef = useRef(null);
    const desktopNavigationRef = useRef(null);
    const portfolioRef = useRef(null);
    const portfolioButtonRef = useRef(null);
    const mobileMenuButtonRef = useRef(null);
    const desktopToolbarRef = useRef(null);
    const mobileNavigationRef = useRef(null);
    const mobileDismiss = useDisclosureDismiss(menuOpen, setMenuOpen, headerRef, mobileMenuButtonRef);
    const portfolioDismiss = useDisclosureDismiss(portfolioOpen, setPortfolioOpen, portfolioRef, portfolioButtonRef);

    const navPortfolio = [
        {to: '/experience/', label: t('experience')},
        {to: '/projects/', label: t('projects')},
        {to: '/github-projects/', label: t('github_projects')},
        {to: '/certifications/', label: t('certifications')},
        {to: '/courses/', label: t('courses')},
        {to: '/testimonials/', label: t('testimonials')},
        {to: '/trading/', label: t('trading')}
    ];
    const isPortfolioRoute = navPortfolio.some((item) => getComparablePath(item.to) === currentPath);
    const mobileMenuLabel = menuOpen ? t("header.close_mobile_menu") : t("header.open_mobile_menu");

    useEffect(() => {
        setMenuOpen(false);
        setPortfolioOpen(false);
    }, [pathname]);

    useEffect(() => {
        const desktopMedia = window.matchMedia?.("(min-width: 768px)");
        if (!desktopMedia?.addEventListener) return undefined;

        let pendingFocusFrame;
        const handleBreakpointChange = ({matches}) => {
            // The browser can blur a display:none control before notifying matchMedia.
            const activeElement = document.activeElement;
            const focusedElement = activeElement === document.body ? headerFocusRef.current : activeElement;
            const focusWillBeHidden = matches
                ? mobileMenuButtonRef.current === focusedElement || mobileNavigationRef.current?.contains(focusedElement)
                : desktopNavigationRef.current?.contains(focusedElement) || desktopToolbarRef.current?.contains(focusedElement);

            setDesktopLayout(matches);
            setMenuOpen(false);
            setPortfolioOpen(false);

            if (pendingFocusFrame !== undefined) window.cancelAnimationFrame(pendingFocusFrame);
            if (focusWillBeHidden) {
                pendingFocusFrame = window.requestAnimationFrame(() => {
                    if (document.activeElement === document.body || document.activeElement === focusedElement) {
                        (matches ? portfolioButtonRef : mobileMenuButtonRef).current?.focus();
                    }
                });
            }
        };

        desktopMedia.addEventListener("change", handleBreakpointChange);

        return () => {
            desktopMedia.removeEventListener("change", handleBreakpointChange);
            if (pendingFocusFrame !== undefined) window.cancelAnimationFrame(pendingFocusFrame);
        };
    }, []);

    const closeOnLink = (event, path, setOpen, triggerRef) => {
        setOpen(false);
        if (getComparablePath(path) === currentPath && document.activeElement === event.currentTarget) {
            triggerRef.current?.focus();
        }
    };

    const getLinkClasses = (path) => {
        const comparablePath = getComparablePath(path);

        return `transition font-medium hover:text-blue-600 dark:hover:text-blue-400 ${
            currentPath === comparablePath ? "text-blue-600 dark:text-blue-400 font-semibold" : "text-gray-900 dark:text-white"
        }`;
    };
    const getAriaCurrent = (path) => (currentPath === getComparablePath(path) ? "page" : undefined);

    return (
        <header
            ref={headerRef}
            {...mobileDismiss}
            onFocus={(event) => {
                headerFocusRef.current = event.target;
            }}
            onBlur={(event) => {
                mobileDismiss.onBlur(event);
                if (!event.currentTarget.contains(event.relatedTarget)
                    && (event.relatedTarget || event.target.getClientRects().length)) {
                    headerFocusRef.current = null;
                }
            }}
            className="flex max-md:max-h-[85dvh] flex-col bg-white/80 dark:bg-gray-950/80 backdrop-blur-sm sticky top-0 z-50 border-b border-gray-200/80 dark:border-gray-800 transition-shadow duration-300">
            <div className="mx-auto flex w-full max-w-7xl shrink-0 items-center justify-between gap-3 px-4 py-2.5 sm:px-6 md:py-3 lg:px-12">
                <Link
                    to="/"
                    className={clsx(
                        "inline-flex min-h-11 min-w-0 items-center rounded text-gray-950 transition hover:text-blue-700 dark:text-white dark:hover:text-blue-300",
                        interactiveClasses.focusRing
                    )}
                    aria-label={t("header.home_aria", {name: siteIdentity.name})}
                >
                    <span className="truncate text-base font-extrabold leading-tight">{siteIdentity.name}</span>
                </Link>

                {/* Desktop Nav */}
                <nav ref={desktopNavigationRef} className="hidden items-center gap-3 md:flex lg:gap-6" aria-label={t("header.main_navigation")}>
                    <Link
                        to="/"
                        className={clsx(getLinkClasses("/"), "rounded", interactiveClasses.focusRing)}
                        aria-current={getAriaCurrent("/")}
                    >
                        {t("home")}
                    </Link>

                    {/* Portfolio Dropdown */}
                    <div className="relative" ref={portfolioRef} {...portfolioDismiss}>
                        <button
                            ref={portfolioButtonRef}
                            onClick={() => setPortfolioOpen(!portfolioOpen)}
                            className={clsx(`flex items-center space-x-1 rounded font-medium transition hover:text-blue-600 dark:hover:text-blue-400 ${
                                portfolioOpen || isPortfolioRoute ? "text-blue-600 dark:text-blue-400 font-semibold" : "text-gray-900 dark:text-white"
                            }`, interactiveClasses.focusRing)}
                            aria-expanded={portfolioOpen}
                            aria-controls="desktop-portfolio-menu"
                            type="button"
                        >
                            <span>{t("portfolio")}</span>
                            <ChevronDown
                                aria-hidden="true"
                                className={`w-4 h-4 transition-transform ${portfolioOpen ? "rotate-180" : ""}`}/>
                        </button>

                        {portfolioOpen && (
                            <div
                                className="absolute left-0 mt-2 max-h-[max(4rem,calc(100dvh-6rem))] w-52 overflow-y-auto bg-white dark:bg-gray-800 shadow-lg rounded-lg border dark:border-gray-700 z-50"
                                id="desktop-portfolio-menu"
                                role="group"
                                aria-label={t("header.portfolio_navigation")}
                            >
                                {navPortfolio.map((item) => (
                                    <Link
                                        key={item.to}
                                        to={item.to}
                                        onClick={(event) => closeOnLink(event, item.to, setPortfolioOpen, portfolioButtonRef)}
                                        className={clsx(`block rounded px-4 py-2 text-sm transition hover:bg-gray-100 dark:hover:bg-gray-700 ${
                                            currentPath === getComparablePath(item.to) ? "text-blue-600 dark:text-blue-400 font-semibold" : "text-gray-900 dark:text-white"
                                        }`, interactiveClasses.focusRingInset)}
                                        aria-current={getAriaCurrent(item.to)}
                                    >
                                        {item.label}
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </nav>

                {/* Desktop Lang + Theme */}
                <div ref={desktopToolbarRef} className="hidden shrink-0 items-center gap-2 md:flex lg:gap-4">
                    <LanguageSwitcher key={`${pathname}-${desktopLayout}`}/>
                    <DarkModeToggle/>
                </div>

                {/* Mobile menu toggle */}
                <button
                    ref={mobileMenuButtonRef}
                    className={clsx("inline-flex h-11 w-11 shrink-0 items-center justify-center rounded transition hover:bg-gray-200 dark:hover:bg-gray-800 md:hidden", interactiveClasses.focusRing)}
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label={mobileMenuLabel}
                    aria-expanded={menuOpen}
                    aria-controls="mobile-navigation"
                    type="button"
                >
                    {menuOpen ? <X className="w-6 h-6" aria-hidden="true"/> :
                        <Menu className="w-6 h-6" aria-hidden="true"/>}
                </button>
            </div>

            {/* Mobile menu */}
            <nav
                ref={mobileNavigationRef}
                data-testid="mobile-menu"
                hidden={!menuOpen}
                className="min-h-0 overflow-y-auto overscroll-contain [scroll-padding-block:0.5rem] md:hidden px-4 pt-4 pb-6 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 space-y-4"
                id="mobile-navigation"
                aria-label={t("header.mobile_navigation")}
            >
                <div className="flex flex-wrap items-start justify-between gap-2">
                    <Link
                        to="/"
                        onClick={(event) => closeOnLink(event, "/", setMenuOpen, mobileMenuButtonRef)}
                        className={clsx(`rounded text-base font-medium transition ${
                            currentPath === "/" ? "text-blue-600 dark:text-blue-400 font-semibold" : "text-gray-900 dark:text-white"
                        } hover:text-blue-600 dark:hover:text-blue-400`, interactiveClasses.focusRing)}
                        aria-current={getAriaCurrent("/")}
                    >
                        {t("home")}
                    </Link>

                    <div className="flex max-w-full flex-wrap items-start gap-2">
                        <LanguageSwitcher key={String(menuOpen)}/>
                        <DarkModeToggle/>
                    </div>
                </div>

                {/* Portfolio mobile dropdown */}
                <div className="pt-4">
                    {menuOpen && <Disclosure>
                        {({open}) => (
                            <>
                                <Disclosure.Button
                                    className={clsx(
                                        `flex w-full items-center justify-between rounded py-2 text-base font-medium transition hover:text-blue-600 dark:hover:text-blue-400 ${
                                            isPortfolioRoute ? "text-blue-600 dark:text-blue-400 font-semibold" : "text-gray-900 dark:text-white"
                                        }`,
                                        interactiveClasses.focusRing
                                    )}
                                >
                                    <span>{t("portfolio")}</span>
                                    <ChevronDown
                                        aria-hidden="true"
                                        className={`w-5 h-5 transition-transform ${open ? "rotate-180" : ""}`}/>
                                </Disclosure.Button>
                                <Disclosure.Panel
                                    className="pl-4 space-y-1"
                                    role="group"
                                    aria-label={t("header.portfolio_navigation")}
                                >
                                    {navPortfolio.map((item) => (
                                        <Link
                                            key={item.to}
                                            to={item.to}
                                            onClick={(event) => closeOnLink(event, item.to, setMenuOpen, mobileMenuButtonRef)}
                                            className={clsx(`block rounded py-1.5 text-sm font-normal transition ${
                                                currentPath === getComparablePath(item.to) ? "text-blue-600 dark:text-blue-400 font-semibold" : "text-gray-900 dark:text-white"
                                            } hover:text-blue-600 dark:hover:text-blue-400`, interactiveClasses.focusRing)}
                                            aria-current={getAriaCurrent(item.to)}
                                        >
                                            {item.label}
                                        </Link>
                                    ))}
                                </Disclosure.Panel>
                            </>
                        )}
                    </Disclosure>}
                </div>
            </nav>
        </header>
    );
}
