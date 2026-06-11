import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Navbar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [authData, setAuthData] = useState({ token: null, role: null, name: null });
    const [activeHash, setActiveHash] = useState('');

    useEffect(() => {
        setAuthData({
            token: localStorage.getItem('token'),
            role: localStorage.getItem('role'),
            name: localStorage.getItem('fullName')
        });
    }, [location]);

    useEffect(() => {
        const handleScroll = () => {
            if (location.pathname !== '/') return;
            const sections = ['about', 'features', 'archives', 'guide'];
            let current = '';
            for (const section of sections) {
                const element = document.getElementById(section);
                if (element && window.scrollY >= (element.offsetTop - 150)) {
                    current = `#${section}`;
                }
            }
            setActiveHash(current);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [location]);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    const getDashboardLink = () => {
        if (authData.role === 'Admin') return '/admin-dashboard';
        if (authData.role === 'Judge') return '/judge-dashboard';
        return '/debater-dashboard';
    };

    const handleNavClick = (e, targetId) => {
        if (location.pathname === '/') {
            e.preventDefault();
            const target = document.getElementById(targetId);
            if (target) {
                const topPosition = target.getBoundingClientRect().top + window.scrollY - 100;
                
                window.scrollTo({ top: topPosition, behavior: 'smooth' });
                window.history.pushState(null, '', `/#${targetId}`);
                setActiveHash(`#${targetId}`);
            }
        } else {
            navigate(`/#${targetId}`);
        }
    };

    const isActive = (path, hash) => {
        if (path === '/' && hash) return location.pathname === '/' && activeHash === hash ? 'border-rust text-white' : 'border-transparent text-parchment/80';
        return location.pathname === path && !hash ? 'border-rust text-white' : 'border-transparent text-parchment/80';
    };

    return (
        <nav className="fixed top-0 w-full bg-mahogany text-parchment py-4 px-8 flex justify-between items-center z-50 shadow-xl border-b border-white/10">
            
            <div className="w-1/3 flex justify-start">
                <Link to="/" onClick={() => { window.scrollTo(0,0); setActiveHash(''); }} className="text-2xl font-serif font-black tracking-widest hover:text-white transition-colors">
                    DEBATELY.
                </Link>
            </div>

            <div className="w-1/3 hidden lg:flex justify-center items-center gap-8 font-semibold text-sm uppercase tracking-wider">
                <a href="/#about" onClick={(e) => handleNavClick(e, 'about')} className={`border-b-2 pb-1 transition-colors hover:text-white cursor-pointer ${isActive('/', '#about')}`}>About</a>
                <a href="/#features" onClick={(e) => handleNavClick(e, 'features')} className={`border-b-2 pb-1 transition-colors hover:text-white cursor-pointer ${isActive('/', '#features')}`}>Features</a>
                
                {!authData.token ? (
                    <a href="/#archives" onClick={(e) => handleNavClick(e, 'archives')} className={`border-b-2 pb-1 transition-colors hover:text-white cursor-pointer ${isActive('/', '#archives')}`}>Archives</a>
                ) : (
                    <Link to="/archives" className={`border-b-2 pb-1 transition-colors hover:text-white ${isActive('/archives')}`}>Archives</Link>
                )}

                <a href="/#guide" onClick={(e) => handleNavClick(e, 'guide')} className={`border-b-2 pb-1 transition-colors hover:text-white cursor-pointer ${isActive('/', '#guide')}`}>User Guide</a>
            </div>

            <div className="w-1/3 flex justify-end items-center gap-6">
                {!authData.token ? (
                    <>
                        <Link to="/login" className="px-5 py-2 text-sm font-bold border border-parchment rounded hover:bg-parchment hover:text-mahogany transition-all">LOG IN</Link>
                        <Link to="/register" className="px-5 py-2 text-sm font-bold bg-rust text-white rounded hover:bg-orange-700 transition-all shadow-md">REGISTER</Link>
                    </>
                ) : (
                    <div className="flex items-center gap-6">
                        <Link to={getDashboardLink()} className="text-xs font-bold text-parchment hover:text-white tracking-widest uppercase transition-colors border-b border-transparent hover:border-parchment">
                            Go to Portal →
                        </Link>
                        <button onClick={handleLogout} className="px-5 py-2 text-xs font-bold bg-white/10 text-white rounded hover:bg-red-600 hover:text-white transition-all uppercase tracking-widest border border-white/20">
                            Terminate
                        </button>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;