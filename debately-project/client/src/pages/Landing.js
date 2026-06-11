import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';

const Landing = () => {
    const [highlightDebates, setHighlightDebates] = useState({ upcoming: null, completed: null });
    const [guideTab, setGuideTab] = useState('debater');
    const getHeroLink = () => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');
        if (!token) return '/login'; // Not logged in
        if (role === 'Admin') return '/admin-dashboard';
        if (role === 'Judge') return '/judge-dashboard';
        return '/debater-dashboard';
    };

useEffect(() => {
        const fetchDebates = async () => {
            try {
                const [activeRes, archiveRes] = await Promise.all([
                    api.get('/tournaments/all'),
                    api.get('/tournaments/results')
                ]);

                setHighlightDebates({
                    upcoming: activeRes.data.length > 0 ? activeRes.data[0] : null,
                    completed: archiveRes.data.length > 0 ? archiveRes.data[0] : null
                });
            } catch (error) {
                console.log("Could not fetch debates for landing page.");
            }
        };
        fetchDebates();
    }, []);

    const scrollToSection = (id) => {
        const element = document.getElementById(id);
        if (element) element.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="min-h-screen bg-paper text-ink font-sans selection:bg-rust selection:text-white">

            <header className="relative pt-32 pb-20 px-8 lg:pt-48 lg:pb-32 overflow-hidden flex flex-col items-center text-center">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-mahogany/10 to-transparent -z-10"></div>
                
                <h1 className="text-5xl lg:text-7xl font-serif font-black text-mahogany mb-6 leading-tight max-w-4xl">
                    Structured Debating, <br/>
                    <span className="text-rust">Without the Chaos.</span>
                </h1>
                
                <p className="text-lg lg:text-xl text-ink/80 max-w-2xl mb-10 font-medium">
                    The official digital chamber for the Sri Lanka Model United Nations. 
                    Lock the floor, enforce turn-taking, and secure transparent judging in a professional environment.
                </p>
                
                <div className="flex gap-4">
                    <Link to={getHeroLink()} className="px-8 py-4 bg-mahogany text-parchment font-bold rounded shadow-lg hover:bg-ink transition-transform hover:-translate-y-1">
                        {localStorage.getItem('token') ? 'Go to Portal →' : 'Enter the Chamber'}
                    </Link>
                    <button onClick={() => scrollToSection('about')} className="px-8 py-4 bg-white text-mahogany font-bold rounded shadow border border-mahogany/20 hover:bg-gray-50 transition-all">
                        Learn More
                    </button>
                </div>
            </header>

            <section id="about" className="py-24 px-8 bg-white border-y border-gray-200 scroll-mt-20">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-16">
                    <div className="flex-1 text-left">
                        <h2 className="text-4xl lg:text-5xl font-serif font-black text-mahogany mb-6 leading-tight">
                            Restoring Order <br/>to the Floor.
                        </h2>
                        <p className="text-lg text-ink/80 mb-6 leading-relaxed">
                            For years, competitive debating online meant chaotic message threads, "fastest-typist" advantages, and scattered documents across unspecialized platforms.
                        </p>
                        <p className="text-lg text-ink/80 leading-relaxed border-l-4 border-rust pl-4 italic">
                            Debately brings the discipline of a physical chamber into the digital space. With programmatic speaker locks and dedicated adjudication dashboards, we ensure that logic wins, not typing speed or volume.
                        </p>
                    </div>
                    <div className="flex-1 flex justify-center w-full">
                        <div className="bg-paper border-2 border-mahogany/10 p-8 rounded-2xl shadow-2xl relative w-full max-w-md">
                            <div className="absolute -top-6 -left-6 w-14 h-14 bg-rust rounded-full flex items-center justify-center text-white text-2xl shadow-lg border-4 border-white">
                                ⚖️
                            </div>
                            <h3 className="text-xl font-bold font-serif text-mahogany mb-6 border-b border-gray-200 pb-2">The Flaws of Unstructured Platforms</h3>
                            <ul className="space-y-4 text-ink/80 font-medium">
                                <li className="flex items-center gap-3"><span className="text-red-500 bg-red-100 p-1 rounded">❌</span> No programmatic turn enforcement</li>
                                <li className="flex items-center gap-3"><span className="text-red-500 bg-red-100 p-1 rounded">❌</span> Disconnected judging and scoring</li>
                                <li className="flex items-center gap-3"><span className="text-red-500 bg-red-100 p-1 rounded">❌</span> Cross-talk and chaotic interruptions</li>
                                <li className="flex items-center gap-3 mt-6 pt-4 border-t border-gray-200 text-lg">
                                    <span className="text-emerald-600 bg-emerald-100 p-1 rounded">✅</span> <b className="text-mahogany">Debately solves this.</b>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            <section id="features" className="py-24 px-8 bg-paper scroll-mt-20">
                <div className="max-w-6xl mx-auto text-center">
                    <h2 className="text-4xl font-serif font-black text-mahogany mb-16">Core Functionality</h2>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="bg-white p-8 rounded-xl shadow-md border border-mahogany/5 hover:shadow-xl transition-shadow text-left border-t-4 border-t-rust">
                            <div className="text-4xl mb-6 bg-paper inline-block p-4 rounded-full border border-gray-100">🎤</div>
                            <h3 className="text-xl font-bold text-mahogany mb-3">Speaker Lock</h3>
                            <p className="text-ink/70 leading-relaxed">Only the recognized speaker can input text or use their microphone. No more cross-talk or out-of-turn interruptions.</p>
                        </div>
                        <div className="bg-white p-8 rounded-xl shadow-md border border-mahogany/5 hover:shadow-xl transition-shadow text-left border-t-4 border-t-parchment">
                            <div className="text-4xl mb-6 bg-paper inline-block p-4 rounded-full border border-gray-100">📋</div>
                            <h3 className="text-xl font-bold text-mahogany mb-3">Live Adjudication</h3>
                            <p className="text-ink/70 leading-relaxed">Judges have a dedicated split-screen dashboard to score Logic, Evidence, and Presentation dynamically as the debate unfolds.</p>
                        </div>
                        <div className="bg-white p-8 rounded-xl shadow-md border border-mahogany/5 hover:shadow-xl transition-shadow text-left border-t-4 border-t-mahogany">
                            <div className="text-4xl mb-6 bg-paper inline-block p-4 rounded-full border border-gray-100">🏛️</div>
                            <h3 className="text-xl font-bold text-mahogany mb-3">Digital Archive</h3>
                            <p className="text-ink/70 leading-relaxed">Every argument, score, and verdict is automatically saved. Future delegates can study past debates to improve their strategy.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section id="archives" className="py-24 px-8 bg-mahogany text-paper relative overflow-hidden scroll-mt-20">
                <div className="absolute inset-0 bg-black/20 mix-blend-overlay pointer-events-none"></div>
                
                <div className="max-w-6xl mx-auto text-center relative z-10">
                    <h2 className="text-4xl font-serif font-black text-parchment mb-4">The Chamber Archive</h2>
                    <p className="text-paper/80 max-w-2xl mx-auto mb-16 text-lg">
                        Explore previously adjudicated debates, review winning strategies, and read detailed feedback from our expert panel of judges.
                    </p>
                    
                    <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-16 text-left">
                        {highlightDebates.completed ? (
                            <div className="bg-ink/40 p-8 rounded-xl border border-white/10 backdrop-blur-sm shadow-xl">
                                <div className="text-xs font-bold tracking-widest text-parchment uppercase mb-3">Recently Completed</div>
                                <h3 className="text-xl font-serif font-bold mb-6 leading-snug">{highlightDebates.completed.topic}</h3>
                                <div className="flex justify-between items-center text-sm text-paper/70 pt-4 border-t border-white/10">
                                    <span>Winner: <b className="text-white">{highlightDebates.completed.winner}</b></span>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-ink/40 p-8 rounded-xl border border-white/10 backdrop-blur-sm shadow-xl flex items-center justify-center">
                                <p className="text-white/50 italic">No completed debates available yet.</p>
                            </div>
                        )}

                        {highlightDebates.upcoming ? (
                            <div className="bg-ink/40 p-8 rounded-xl border border-white/10 backdrop-blur-sm shadow-xl">
                                <div className="text-xs font-bold tracking-widest text-rust uppercase mb-3">Upcoming Debate</div>
                                <h3 className="text-xl font-serif font-bold mb-6 leading-snug">{highlightDebates.upcoming.topic}</h3>
                                <div className="flex justify-between items-center text-sm text-paper/70 pt-4 border-t border-white/10">
                                    <span>Status: <b className="text-white">{highlightDebates.upcoming.status}</b></span>
                                    <span>Format: <span className="text-white">{highlightDebates.upcoming.mode}</span></span>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-ink/40 p-8 rounded-xl border border-white/10 backdrop-blur-sm shadow-xl flex items-center justify-center">
                                <p className="text-white/50 italic">No upcoming debates scheduled.</p>
                            </div>
                        )}
                    </div>

                    <Link to="/archives" className="inline-block px-10 py-4 bg-rust text-white font-bold rounded shadow-lg hover:bg-orange-700 transition-all border border-rust/50 uppercase tracking-wider text-sm">
                        Go to the Full Archive Page →
                    </Link>
                </div>
            </section>

            <section id="guide" className="px-8 bg-white border-t border-gray-200 min-h-screen flex flex-col justify-center items-center pt-10">
                <div className="max-w-6xl mx-auto w-full">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-serif font-black text-mahogany mb-4">Platform User Guide</h2>
                        <p className="text-ink/70 max-w-2xl mx-auto text-lg">
                            Master the Virtual Chamber. Select your role below to understand your workflow, the rules of engagement, and platform mechanics.
                        </p>
                    </div>

                    <div className="flex flex-col md:flex-row gap-8">
                        <div className="flex flex-col md:w-1/4 gap-3">
                            <button 
                                onClick={() => setGuideTab('debater')} 
                                className={`p-4 text-left font-bold rounded-xl border-2 transition-all ${guideTab === 'debater' ? 'bg-blue-50 border-blue-500 text-blue-800 shadow-md' : 'border-gray-100 bg-gray-50 text-gray-500 hover:border-gray-300 hover:bg-white'}`}>
                                <span className="text-xl mr-2">🎤</span> For Delegates
                            </button>
                            <button 
                                onClick={() => setGuideTab('judge')} 
                                className={`p-4 text-left font-bold rounded-xl border-2 transition-all ${guideTab === 'judge' ? 'bg-orange-50 border-rust text-rust shadow-md' : 'border-gray-100 bg-gray-50 text-gray-500 hover:border-gray-300 hover:bg-white'}`}>
                                <span className="text-xl mr-2">⚖️</span> For Adjudicators
                            </button>
                            <button 
                                onClick={() => setGuideTab('admin')} 
                                className={`p-4 text-left font-bold rounded-xl border-2 transition-all ${guideTab === 'admin' ? 'bg-red-50 border-mahogany text-mahogany shadow-md' : 'border-gray-100 bg-gray-50 text-gray-500 hover:border-gray-300 hover:bg-white'}`}>
                                <span className="text-xl mr-2">⚙️</span> For Coordinators
                            </button>
                        </div>

                        <div className="md:w-3/4 bg-paper p-8 lg:p-12 rounded-2xl border border-gray-200 shadow-lg min-h-[400px]">

                            {guideTab === 'debater' && (
                                <div className="animate-fade-in text-left">
                                    <h3 className="text-2xl font-serif font-bold text-blue-900 mb-6 border-b border-blue-200 pb-4">Delegate Workflow</h3>
                                    <ul className="space-y-6">
                                        <li className="flex gap-4">
                                            <div className="w-8 h-8 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center font-bold shrink-0">1</div>
                                            <div>
                                                <h4 className="font-bold text-ink">Enter the Chamber & Claim a Bench</h4>
                                                <p className="text-ink/70 text-sm mt-1">Navigate to a "Live" or "Upcoming" debate. Before the session begins, click to join either the Government or Opposition bench.</p>
                                            </div>
                                        </li>
                                        <li className="flex gap-4">
                                            <div className="w-8 h-8 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center font-bold shrink-0">2</div>
                                            <div>
                                                <h4 className="font-bold text-ink">Wait for Initialization</h4>
                                                <p className="text-ink/70 text-sm mt-1">You cannot speak or type immediately. The Presiding Adjudicator must officially "Initialize the Engine" to start the 10-minute Preparation Phase.</p>
                                            </div>
                                        </li>
                                        <li className="flex gap-4">
                                            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold shrink-0 shadow-md">3</div>
                                            <div>
                                                <h4 className="font-bold text-ink">Automated Speaker Lock</h4>
                                                <p className="text-ink/70 text-sm mt-1">Debately runs on an automated Phase Engine. When the timer transitions to your Constructive or Rebuttal phase, your input will automatically unlock. When your time expires, the floor is revoked instantly.</p>
                                            </div>
                                        </li>
                                    </ul>
                                </div>
                            )}

                            {guideTab === 'judge' && (
                                <div className="animate-fade-in text-left">
                                    <h3 className="text-2xl font-serif font-bold text-rust mb-6 border-b border-orange-200 pb-4">Adjudicator Workflow</h3>
                                    <ul className="space-y-6">
                                        <li className="flex gap-4">
                                            <div className="w-8 h-8 rounded-full bg-orange-200 text-orange-800 flex items-center justify-center font-bold shrink-0">1</div>
                                            <div>
                                                <h4 className="font-bold text-ink">Claim Bench Authority</h4>
                                                <p className="text-ink/70 text-sm mt-1">Enter an unassigned chamber and click "Claim Presiding Authority". This locks you as the sole adjudicator for the session.</p>
                                            </div>
                                        </li>
                                        <li className="flex gap-4">
                                            <div className="w-8 h-8 rounded-full bg-orange-200 text-orange-800 flex items-center justify-center font-bold shrink-0">2</div>
                                            <div>
                                                <h4 className="font-bold text-ink">Manage the Phase Engine</h4>
                                                <p className="text-ink/70 text-sm mt-1">Click "Initialize Engine" to begin. The server will automatically transition between Constructive and Rebuttal phases based on the timer. If a delegate yields their time early, you can manually click "Advance Phase".</p>
                                            </div>
                                        </li>
                                        <li className="flex gap-4">
                                            <div className="w-8 h-8 rounded-full bg-rust text-white flex items-center justify-center font-bold shrink-0 shadow-md">3</div>
                                            <div>
                                                <h4 className="font-bold text-ink">Automated Adjudication</h4>
                                                <p className="text-ink/70 text-sm mt-1">When the final Rebuttal ends, the system will automatically lock the floor and open your Official Ballot. Score the delegates, provide written justification, and submit the final verdict.</p>
                                            </div>
                                        </li>
                                    </ul>
                                </div>
                            )}

                            {guideTab === 'admin' && (
                                <div className="animate-fade-in text-left">
                                    <h3 className="text-2xl font-serif font-bold text-mahogany mb-6 border-b border-gray-300 pb-4">Coordinator Workflow</h3>
                                    <ul className="space-y-6">
                                        <li className="flex gap-4">
                                            <div className="w-8 h-8 rounded-full bg-gray-200 text-mahogany flex items-center justify-center font-bold shrink-0">1</div>
                                            <div>
                                                <h4 className="font-bold text-ink">Authorize Adjudicators</h4>
                                                <p className="text-ink/70 text-sm mt-1">When users register as Judges, their accounts are locked by default to prevent abuse. Navigate to your Secretariat Portal to verify their credentials and approve their accounts.</p>
                                            </div>
                                        </li>
                                        <li className="flex gap-4">
                                            <div className="w-8 h-8 rounded-full bg-gray-200 text-mahogany flex items-center justify-center font-bold shrink-0">2</div>
                                            <div>
                                                <h4 className="font-bold text-ink">Convene Motions & Durations</h4>
                                                <p className="text-ink/70 text-sm mt-1">Deploy new chambers, set the official motions, and define the session duration (45m, 60m, or 90m). The Phase Engine will automatically scale the timers based on your selection.</p>
                                            </div>
                                        </li>
                                        <li className="flex gap-4">
                                            <div className="w-8 h-8 rounded-full bg-mahogany text-white flex items-center justify-center font-bold shrink-0 shadow-md">3</div>
                                            <div>
                                                <h4 className="font-bold text-ink">Maintain the Registry</h4>
                                                <p className="text-ink/70 text-sm mt-1">Monitor user registrations, revoke access for malicious accounts, and ensure the system remains resilient for SLMUN events.</p>
                                            </div>
                                        </li>
                                    </ul>
                                </div>
                            )}

                        </div>
                    </div>
                </div>
            </section>

            <footer className="bg-ink text-white/50 pt-12 pb-[15vh] px-8 text-center text-sm border-t-4 border-rust">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="text-xl font-serif font-black tracking-widest text-parchment">
                        DEBATELY.
                    </div>
                    <div className="flex gap-6">
                        <Link to="/login" className="hover:text-white transition-colors">Login</Link>
                        <Link to="/register" className="hover:text-white transition-colors">Register</Link>
                    </div>
                    <div>
                        &copy; 2026 Debately | Built for SLMUN
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Landing;