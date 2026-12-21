import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutDashboard, ShieldCheck, LogOut } from 'lucide-react';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../../context/AuthContext';

const SCROLL_THRESHOLD = 12;

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();

  // Track scroll position (passive + rAF-throttled for smoothness)
  useEffect(() => {
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(y > SCROLL_THRESHOLD);
      setProgress(max > 0 ? Math.min(100, (y / max) * 100) : 0);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    };

    update(); // set correct state on mount / reload mid-page
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Lock body scroll while mobile menu is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  const linkBase =
    'relative text-sm transition-colors after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-electric after:transition-transform after:duration-300 hover:after:scale-x-100';

  const anchorClass = `${linkBase} text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white`;

  const navLinkClass = ({ isActive }) =>
    `${linkBase} ${
      isActive
        ? 'text-slate-900 dark:text-white font-medium after:scale-x-100'
        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
    }`;

  // Glass effect: low opacity + strong blur so content scrolling behind looks blurred.
  // When the mobile menu is open it gets more opaque for readability.
  const headerStyle = open
    ? 'border-hairline/80 bg-obsidian/95 backdrop-blur-2xl'
    : scrolled
    ? 'border-slate-900/5 dark:border-white/5 bg-white/30 dark:bg-obsidian/20 backdrop-blur-2xl backdrop-saturate-150 shadow-sm shadow-slate-900/5 dark:shadow-black/10'
    : 'border-transparent bg-transparent backdrop-blur-none';

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 ease-out ${headerStyle}`}
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 transition-all duration-300 ease-out ${
          scrolled ? 'h-14' : 'h-16 md:h-[72px]'
        }`}
      >
        <Link to="/" onClick={() => setOpen(false)} className="transition-transform hover:scale-[1.02]">
          <Logo />
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <a href="/#product" className={anchorClass}>
            Product
          </a>
          <a href="/#technology" className={anchorClass}>
            Technology
          </a>
          <a href="/#architecture" className={anchorClass}>
            Architecture
          </a>
          <NavLink to="/activate" className={navLinkClass}>
            Activate
          </NavLink>
          <a href="/#faq" className={anchorClass}>
            FAQ
          </a>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              {isAdmin && (
                <Link to="/admin" className="btn-secondary !py-2 !px-3.5 text-xs">
                  <ShieldCheck className="h-3.5 w-3.5 text-electric" />
                  Admin
                </Link>
              )}
              <Link to="/dashboard" className="btn-primary !py-2 !px-4 text-xs">
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </Link>
              <ThemeToggle />
              <button
                onClick={handleLogout}
                title={`Sign out (${user?.email})`}
                aria-label="Sign out"
                className="p-2 rounded-lg text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-elevated transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary !py-2 !px-4 text-xs">
                Sign In
              </Link>
              <Link to="/checkout" className="btn-primary !py-2 !px-4 text-xs">
                Buy Smart Helmet
              </Link>
              <ThemeToggle />
            </>
          )}
        </div>

        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <button
            className="p-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-elevated transition-colors"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation"
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu (animated height) */}
      <div
        className={`md:hidden grid transition-all duration-300 ease-out ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-hairline bg-surface/95 px-4 py-4 space-y-1">
            <a
              href="/#product"
              onClick={() => setOpen(false)}
              className="block text-sm text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white py-2"
            >
              Product
            </a>
            <a
              href="/#technology"
              onClick={() => setOpen(false)}
              className="block text-sm text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white py-2"
            >
              Technology
            </a>
            <a
              href="/#architecture"
              onClick={() => setOpen(false)}
              className="block text-sm text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white py-2"
            >
              Architecture
            </a>
            <Link
              to="/activate"
              onClick={() => setOpen(false)}
              className="block text-sm text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white py-2"
            >
              Activate Helmet
            </Link>
            <a
              href="/#faq"
              onClick={() => setOpen(false)}
              className="block text-sm text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white py-2"
            >
              FAQ
            </a>
            <div className="pt-4 mt-2 border-t border-hairline flex flex-col gap-2">
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" onClick={() => setOpen(false)} className="btn-primary w-full">
                    Dashboard
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" onClick={() => setOpen(false)} className="btn-secondary w-full">
                      Admin Panel
                    </Link>
                  )}
                  <button onClick={handleLogout} className="btn-secondary w-full">
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/checkout" onClick={() => setOpen(false)} className="btn-primary w-full">
                    Buy Smart Helmet
                  </Link>
                  <Link to="/login" onClick={() => setOpen(false)} className="btn-secondary w-full">
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Scroll progress line */}
      <div
        aria-hidden="true"
        className={`absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-electric/0 to-electric/70 transition-opacity duration-300 ${
          scrolled ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ width: `${progress}%` }}
      />
    </header>
  );
}
