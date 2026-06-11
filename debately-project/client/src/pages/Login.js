import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/api';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/auth/login', { email, password });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('role', res.data.user.role);
            localStorage.setItem('fullName', res.data.user.fullName);
            
            if (res.data.user.role === 'Admin') navigate('/admin-dashboard');
            else if (res.data.user.role === 'Judge') navigate('/judge-dashboard');
            else navigate('/debater-dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed.');
        }
    };

    return (
        <div className="min-h-screen pt-28 pb-12 flex items-center justify-center bg-paper px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
                <div className="bg-mahogany py-8 px-6 text-center border-b-4 border-rust">
                    <Link to="/" className="text-3xl font-serif font-black tracking-widest text-parchment hover:text-white transition-colors">
                        DEBATELY.
                    </Link>
                    <p className="text-white/70 mt-2 text-sm">Enter the Virtual Chamber</p>
                </div>

                <div className="p-8">
                    <h2 className="text-2xl font-serif font-bold text-mahogany mb-6 text-center">Sign In</h2>
                    
                    {error && (
                        <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-4 rounded-r">
                            <p className="text-sm text-red-700 font-medium">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-ink mb-1 uppercase tracking-wider">Email Address</label>
                            <input 
                                type="email" 
                                required
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rust focus:border-rust outline-none transition-all text-ink"
                                value={email} 
                                onChange={(e) => setEmail(e.target.value)} 
                                placeholder="delegate@slmun.org"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-ink mb-1 uppercase tracking-wider">Password</label>
                            <input 
                                type="password" 
                                required
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rust focus:border-rust outline-none transition-all text-ink"
                                value={password} 
                                onChange={(e) => setPassword(e.target.value)} 
                                placeholder="••••••••"
                            />
                        </div>
                        <button 
                            type="submit" 
                            className="w-full bg-rust text-white font-bold py-3 px-4 rounded-lg shadow-md hover:bg-orange-700 transition-colors uppercase tracking-widest mt-4">
                            Access Dashboard
                        </button>
                    </form>
                </div>

                <div className="bg-gray-50 px-8 py-4 border-t border-gray-100 text-center">
                    <p className="text-sm text-ink/70">
                        Don't have an account? <Link to="/register" className="font-bold text-rust hover:underline">Register here</Link>.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;