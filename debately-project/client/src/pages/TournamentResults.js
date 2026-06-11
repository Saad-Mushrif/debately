import React, { useEffect, useState } from 'react';
import api from '../api/api';
import { useNavigate } from 'react-router-dom';

const TournamentResults = () => {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState(null); 
    const navigate = useNavigate();
    const userRole = localStorage.getItem('role');

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const res = await api.get('/tournaments/results');
                setResults(res.data);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching results");
                setLoading(false);
            }
        };
        fetchResults();
    }, []);

    const handleReturnHome = () => {
        if (userRole === 'Admin') navigate('/admin-dashboard');
        else if (userRole === 'Judge') navigate('/judge-dashboard');
        else navigate('/debater-dashboard');
    };

    return (
        <div className="min-h-screen bg-paper px-8 pb-8 pt-32 font-sans text-ink">
            <div className="max-w-6xl mx-auto">
                <header className="flex justify-between items-center mb-10 border-b-2 border-mahogany/10 pb-6">
                    <div>
                        <h1 className="text-4xl font-serif font-black text-mahogany tracking-tighter uppercase">The Archives</h1>
                        <p className="text-ink/60 font-medium font-serif italic mt-1">Official SLMUN Historical Records & Feedback</p>
                    </div>
                    <button 
                        onClick={handleReturnHome} 
                        className="bg-mahogany text-parchment px-8 py-3 rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-rust hover:text-white transition-colors shadow-md"
                    >
                        Return to Dashboard
                    </button>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 border-t-4 border-t-mahogany">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Sessions</p>
                        <p className="text-4xl font-serif font-black text-mahogany mt-2">{results.length}</p>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 border-t-4 border-t-blue-500">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Avg. Gov Performance</p>
                        <p className="text-4xl font-serif font-black text-blue-700 mt-2">
                            {(results.reduce((acc, curr) => acc + (curr.scores?.gov || 0), 0) / (results.length || 1)).toFixed(1)}
                        </p>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 border-t-4 border-t-orange-500">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Avg. Opp Performance</p>
                        <p className="text-4xl font-serif font-black text-orange-700 mt-2">
                            {(results.reduce((acc, curr) => acc + (curr.scores?.opp || 0), 0) / (results.length || 1)).toFixed(1)}
                        </p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-mahogany text-parchment border-b-4 border-rust">
                                <th className="p-6 text-[10px] font-bold uppercase tracking-widest">Motion & Teams</th>
                                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-center">Final Verdict</th>
                                <th className="p-6 text-[10px] font-bold uppercase tracking-widest text-center">Score Breakdown</th>
                                <th className="p-6 text-[10px] font-bold uppercase tracking-widest">Adjudicator</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan="4" className="p-20 text-center text-gray-400 font-bold uppercase tracking-widest animate-pulse">Syncing Archive...</td></tr>
                            ) : results.length === 0 ? (
                                <tr><td colSpan="4" className="p-20 text-center text-gray-400 font-bold italic">No official records found.</td></tr>
                            ) : results.map((res) => (
                                <React.Fragment key={res._id}>
                                    <tr 
                                        className="hover:bg-gray-50 transition-colors cursor-pointer group"
                                        onClick={() => setExpandedId(expandedId === res._id ? null : res._id)}
                                    >
                                        <td className="p-6 w-1/3">
                                            <p className="font-serif font-black text-mahogany text-lg leading-tight group-hover:text-rust transition-colors">"{res.topic}"</p>
                                            <p className="text-[10px] text-gray-500 mt-2 font-bold uppercase tracking-widest">
                                                {res.governmentTeam} <span className="text-gray-300 mx-2">VS</span> {res.oppositionTeam}
                                            </p>
                                        </td>
                                        <td className="p-6 text-center">
                                            <div className="flex justify-center items-center min-w-[140px]">
                                                {res.winner ? (
                                                    <span className={`px-4 py-2 rounded text-[10px] font-bold uppercase shadow-sm whitespace-nowrap ${res.winner === 'Government' ? 'bg-blue-100 text-blue-800 border border-blue-200' : 'bg-orange-100 text-orange-800 border border-orange-200'}`}>
                                                        🏆 {res.winner}
                                                    </span>
                                                ) : (
                                                    <span className="px-4 py-2 rounded text-[10px] font-bold uppercase bg-gray-100 text-gray-400 border border-gray-200">
                                                        Pending
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-6 text-center font-serif font-black text-xl text-ink">
                                            <div className="flex justify-center items-center gap-3">
                                                <span className="text-blue-700">{res.scores?.gov || 0}</span>
                                                <span className="text-gray-300 text-sm">|</span>
                                                <span className="text-orange-700">{res.scores?.opp || 0}</span>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex flex-col min-w-[120px]">
                                                <span className="text-gray-400 text-[9px] font-bold uppercase tracking-widest mb-1">Presided By</span>
                                                <span className="text-ink font-bold whitespace-nowrap">
                                                    {res.judge?.fullName || "Justice Ad-hoc"}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>

                                    {expandedId === res._id && (
                                        <tr className="bg-gray-50 border-b-2 border-gray-200">
                                            <td colSpan="4" className="p-8 border-t border-gray-100 animate-in slide-in-from-top-2 duration-300">
                                                <div className="grid grid-cols-2 gap-8">
                                                    <div className="p-6 bg-white rounded-xl border-l-4 border-blue-500 shadow-sm">
                                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-blue-700 mb-3">Gov Feedback</h4>
                                                        <p className="text-sm text-ink/80 italic leading-relaxed font-medium">
                                                            {res.scores?.rubric?.gov?.justification || "No written justification provided."}
                                                        </p>
                                                    </div>
                                                    <div className="p-6 bg-white rounded-xl border-l-4 border-orange-500 shadow-sm">
                                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-orange-700 mb-3">Opp Feedback</h4>
                                                        <p className="text-sm text-ink/80 italic leading-relaxed font-medium">
                                                            {res.scores?.rubric?.opp?.justification || "No written justification provided."}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default TournamentResults;