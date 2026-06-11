import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/api';

const Register = () => {
    const [formData, setFormData] = useState({ fullName: '', email: '', password: '', role: 'Debater' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            await api.post('/auth/register', formData);
            setSuccess("Registration successful! Redirecting to login...");
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed.');
        }
    };

    return (
        <div className="min-h-screen pt-28 pb-12 flex items-center justify-center bg-paper px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
                
                <div className="bg-mahogany py-8 px-6 text-center border-b-4 border-rust">
                    <Link to="/" className="text-3xl font-serif font-black tracking-widest text-parchment hover:text-white transition-colors">
                        DEBATELY.
                    </Link>
                    <p className="text-white/70 mt-2 text-sm">Official SLMUN Registration</p>
                </div>

                <div className="p-8">
                    <h2 className="text-2xl font-serif font-bold text-mahogany mb-6 text-center">Create Account</h2>
                    
                    {error && (
                        <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-4 rounded-r">
                            <p className="text-sm text-red-700 font-medium">{error}</p>
                        </div>
                    )}
                    {success && (
                        <div className="mb-4 bg-green-50 border-l-4 border-green-500 p-4 rounded-r">
                            <p className="text-sm text-green-700 font-medium">{success}</p>
                        </div>
                    )}

                    <form onSubmit={handleRegister} className="space-y-5">
                        <div>
                            <label className="block text-sm font-bold text-ink mb-1 uppercase tracking-wider">Full Name</label>
                            <input 
                                type="text" required
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rust focus:border-rust outline-none transition-all text-ink"
                                value={formData.fullName} 
                                onChange={(e) => setFormData({...formData, fullName: e.target.value})} 
                                placeholder="John Doe"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-ink mb-1 uppercase tracking-wider">Email Address</label>
                            <input 
                                type="email" required
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rust focus:border-rust outline-none transition-all text-ink"
                                value={formData.email} 
                                onChange={(e) => setFormData({...formData, email: e.target.value})} 
                                placeholder="delegate@slmun.org"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-ink mb-1 uppercase tracking-wider">Password</label>
                            <input 
                                type="password" required minLength="6"
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rust focus:border-rust outline-none transition-all text-ink"
                                value={formData.password} 
                                onChange={(e) => setFormData({...formData, password: e.target.value})} 
                                placeholder="••••••••"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-ink mb-2 uppercase tracking-wider">Requested Role</label>
                            <div className="grid grid-cols-2 gap-4">
                                <label className={`border-2 rounded-lg p-3 text-center cursor-pointer transition-all font-bold text-sm ${formData.role === 'Debater' ? 'border-rust bg-orange-50 text-rust' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
                                    <input type="radio" name="role" value="Debater" className="hidden" onChange={(e) => setFormData({...formData, role: e.target.value})} checked={formData.role === 'Debater'} />
                                    🎤 Debater
                                </label>
                                <label className={`border-2 rounded-lg p-3 text-center cursor-pointer transition-all font-bold text-sm ${formData.role === 'Judge' ? 'border-rust bg-orange-50 text-rust' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
                                    <input type="radio" name="role" value="Judge" className="hidden" onChange={(e) => setFormData({...formData, role: e.target.value})} checked={formData.role === 'Judge'} />
                                    ⚖️ Judge
                                </label>
                            </div>
                            {formData.role === 'Judge' && (
                                <p className="text-xs text-orange-600 mt-2 font-medium italic">* Judge accounts require manual approval from a Coordinator before you can log in.</p>
                            )}
                        </div>
                        
                        <button type="submit" className="w-full bg-mahogany text-parchment font-bold py-3 px-4 rounded-lg shadow-md hover:bg-rust hover:text-white transition-colors uppercase tracking-widest mt-6">
                            Submit Application
                        </button>
                    </form>
                </div>
                
                <div className="bg-gray-50 px-8 py-4 border-t border-gray-100 text-center">
                    <p className="text-sm text-ink/70">
                        Already have an account? <Link to="/login" className="font-bold text-mahogany hover:underline">Sign in here</Link>.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;