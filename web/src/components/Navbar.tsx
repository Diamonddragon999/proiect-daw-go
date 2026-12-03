import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import FMICodexLogo from "./logo";
import { Menu, Moon, Sun, User, X } from 'lucide-react';
import type { Dictionary } from '@/i18n';


interface NavbarProps {
    text: Dictionary;
    hasScrollAnimation?: boolean;
}

export default function Navbar({ text, hasScrollAnimation = true }: NavbarProps) {
    const pathname = useLocation().pathname;
    const navigate = useNavigate();
    const currentLang = pathname.split('/')[1] || 'en';
    const shouldAnimateOnScroll = hasScrollAnimation && pathname === `/${currentLang}`;
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const isNavbarScrolled = !shouldAnimateOnScroll || isScrolled;

    useEffect(() => {
        if (!shouldAnimateOnScroll) return;

        const handleScroll = () => setIsScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener('scroll', handleScroll);
    }, [shouldAnimateOnScroll]);

    useEffect(() => {
        setIsMenuOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!isMenuOpen) return;

        const previousOverflow = document.body.style.overflow;
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setIsMenuOpen(false);
        };
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', closeOnEscape);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', closeOnEscape);
        };
    }, [isMenuOpen]);

    const navItems = [
        { name: text.nav.home, path: `/${currentLang}` },
        { name: text.nav.about, path: `/${currentLang}/about` },
        { name: text.nav.courses, path: `/${currentLang}/courses` },
        { name: text.nav.contribute, path: `/${currentLang}/contribute` },
    ];

    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        const savedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

        if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
            setIsDark(true);
            document.documentElement.classList.add('dark');
        }
    }, []);

    const toggleTheme = () => {
        if (isDark) {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
            setIsDark(false);
        } else {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
            setIsDark(true);
        }
    };

    const toggleLanguage = () => {
        const nextLang = currentLang === 'en' ? 'ro' : 'en';
        const newPath = pathname.replace(`/${currentLang}`, `/${nextLang}`);
        navigate(newPath);
    };

    return (
        <header className={`fixed z-50 transition-all duration-300 ease-out ${
            isMenuOpen
                ? 'inset-0 p-0 md:inset-auto md:top-0 md:left-0 md:w-full md:p-4'
                : 'top-0 left-0 w-full px-3 pt-3 md:p-4'
        }`}>
            <div className={`relative grid h-16 grid-cols-[1fr_auto] items-center overflow-hidden rounded-[1.5rem] bg-(--fmi-accent) px-4 shadow-md transition-[height,border-radius,box-shadow] duration-300 ease-out md:h-20 md:grid-cols-3 md:grid-rows-[80px] md:rounded-4xl ${
                isMenuOpen
                    ? 'h-dvh grid-rows-[4rem_1fr] content-start rounded-none px-5 pt-3 pb-8 shadow-none md:h-20 md:grid-rows-[80px] md:rounded-4xl md:px-5 md:pt-0 md:pb-0 md:shadow-md'
                    : ''
            } ${
                isNavbarScrolled
                    ? 'md:bg-(--fmi-accent) md:px-5 md:shadow-md md:backdrop-blur-md'
                    : 'md:bg-transparent md:px-3 md:shadow-none'
            }`}>
                <Link
                    to={`/${currentLang}`}
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-self-start"
                >
                    <span className="md:hidden">
                        <FMICodexLogo size={52} />
                    </span>
                    <span className="hidden md:block">
                        <FMICodexLogo inverse={shouldAnimateOnScroll && !isNavbarScrolled} />
                    </span>
                </Link>

                <nav className={`hidden bg-(--navbar-gray) p-1 rounded-4xl justify-self-center transition-all duration-300 md:flex ${
                    !isNavbarScrolled ? 'shadow-sm' : ''
                }`}>
                    {navItems.map((item) => {
                        const isActive = pathname === item.path;

                        return (
                            <Link
                                key={item.name}
                                to={item.path}
                                className={`menu-item cursor-pointer ${isActive ? 'menu-item-selected' : ''}`}
                            >
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                <div className="hidden p-1 gap-3 justify-self-end text-(--text-800) md:flex">
                    <button
                        onClick={toggleTheme}
                        className={`w-12 cursor-pointer rounded-3xl bg-(--navbar-gray) p-3 transition-all duration-300 hover:bg-(--navbar-gray-highlight) ${
                            !isNavbarScrolled ? 'shadow-sm' : ''
                        }`}
                        aria-label="Toggle theme"
                    >
                        {!isDark ? <Sun /> : <Moon />}
                    </button>
                    <button
                        onClick={toggleLanguage}
                        className={`w-12 cursor-pointer rounded-3xl bg-(--navbar-gray) p-3 font-bold uppercase transition-all duration-300 hover:bg-(--navbar-gray-highlight) ${
                            !isNavbarScrolled ? 'shadow-sm' : ''
                        }`}
                        aria-label="Change language"
                    >
                        <span className="relative">{currentLang}</span>
                    </button>
                    <Link
                        to={`/${currentLang}/login`}
                        aria-label="Account"
                        className={`flex w-12 cursor-pointer items-center justify-center rounded-3xl bg-(--navbar-gray) p-3 transition-all duration-300 hover:bg-(--navbar-gray-highlight) ${
                            !isNavbarScrolled ? 'shadow-sm' : ''
                        }`}
                    >
                        <User />
                    </Link>
                </div>

                <button
                    type="button"
                    onClick={() => setIsMenuOpen((open) => !open)}
                    className="relative z-20 flex size-11 items-center justify-center justify-self-end rounded-full text-(--text-800) transition-colors hover:bg-(--navbar-gray) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--fmi-blue) md:hidden"
                    aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
                    aria-expanded={isMenuOpen}
                    aria-controls="mobile-navigation"
                >
                    {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
                <div
                    id="mobile-navigation"
                    aria-hidden={!isMenuOpen}
                    className={`absolute inset-x-0 bottom-0 top-16 z-10 flex flex-col bg-(--fmi-accent) px-7 pb-8 text-(--text-900) transition-[transform,opacity] duration-300 ease-out md:hidden ${
                        isMenuOpen ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0 pointer-events-none'
                    }`}
                >
                    <nav className="flex flex-1 flex-col justify-center gap-5">
                    {navItems.map((item) => {
                        const isActive = pathname === item.path;
                        return (
                            <Link
                                key={item.name}
                                to={item.path}
                                onClick={() => setIsMenuOpen(false)}
                                tabIndex={isMenuOpen ? 0 : -1}
                                aria-current={isActive ? 'page' : undefined}
                                className={`w-fit px-4 py-3 text-3xl tracking-tight transition-colors sm:text-4xl ${
                                    isActive                                     ? 'rounded-2xl bg-(--navbar-gray-highlight) font-semibold text-(--text-900)' : 'rounded-2xl font-normal text-(--text-800) hover:bg-(--navbar-gray) hover:text-(--text-900)'
                                }`}
                            >
                                {item.name}
                            </Link>
                        );
                    })}
                    </nav>

                    <div className="flex items-center justify-between border-t border-(--border) pt-6">
                        <div className="flex items-center gap-4">
                        <button
                            type="button"
                            onClick={toggleTheme}
                            tabIndex={isMenuOpen ? 0 : -1}
                            aria-label="Toggle theme"
                            className="flex size-14 items-center justify-center rounded-full bg-(--navbar-gray) transition-colors hover:bg-(--navbar-gray-highlight)"
                        >
                            {!isDark ? <Sun size={24} /> : <Moon size={24} />}
                        </button>
                        <button
                            type="button"
                            onClick={toggleLanguage}
                            tabIndex={isMenuOpen ? 0 : -1}
                            aria-label="Change language"
                            className="h-14 min-w-14 rounded-full bg-(--navbar-gray) px-4 text-base font-bold uppercase transition-colors hover:bg-(--navbar-gray-highlight)"
                        >
                            {currentLang}
                        </button>
                        </div>
                        <Link
                        to={`/${currentLang}/login`}
                        onClick={() => setIsMenuOpen(false)}
                        tabIndex={isMenuOpen ? 0 : -1}
                        aria-label="Account"
                        className="flex size-14 items-center justify-center rounded-full bg-(--navbar-gray) transition-colors hover:bg-(--navbar-gray-highlight)"
                    >
                        <User size={24} />
                        </Link>
                    </div>
                </div>
            </div>
        </header>
    );
}
