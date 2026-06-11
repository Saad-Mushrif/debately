import React, { useEffect, useState } from 'react';
import api from '../api/api';
import { useNavigate } from 'react-router-dom';

const JudgeDashboard = () => {
    const [allTournaments, setAllTournaments] = useState([]);
    const [tournamentData, setTournamentData] = useState({ topic: '', governmentTeam: '', oppositionTeam: '', mode: 'Text', duration: 45 });
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const fetchChambers = async () => {
        try {
            const res = await api.get('/tournaments/all');
            setAllTournaments(res.data.filter(t => t.status !== 'Archived' && t.status !== 'Completed'));
            setLoading(false);
        } catch (err) { setLoading(false); }
    };

    useEffect(() => { fetchChambers(); }, []);

    const handleCreateTournament = async (e) => {
        e.preventDefault();
        try {
            await api.post('/tournaments/create', { ...tournamentData, judge: null, status: 'Upcoming' });
            alert("Chamber Convened! It is now open for you or another Adjudicator to preside.");
            setTournamentData({ topic: '', governmentTeam: '', oppositionTeam: '', mode: 'Text' });
            fetchChambers();
        } catch (err) { alert("Failed to convene chamber."); }
    };

    return (
        <div className="min-h-screen bg-paper font-sans text-ink pb-20">
            
            <div className="bg-mahogany pt-32 pb-32 px-8 text-center relative z-0">
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-transparent pointer-events-none"></div>
                <div className="relative z-10 max-w-4xl mx-auto">
                    <h1 className="text-4xl md:text-6xl font-serif font-black text-parchment tracking-tight mb-4 drop-shadow-lg">
                        Adjudicator Portal
                    </h1>
                    <p className="text-white/80 font-medium text-lg max-w-2xl mx-auto">
                        Preside over official SLMUN sessions, control the floor, and adjudicate active motions.
                    </p>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 lg:px-8 -mt-16 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

                    <section className="lg:col-span-5 h-fit sticky top-28">
                        <div className="bg-white p-8 rounded-3xl shadow-2xl border border-gray-100 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-2 bg-rust"></div>
                            <h2 className="text-2xl font-serif font-black text-mahogany mb-8">Convene Open Chamber</h2>
                            <form onSubmit={handleCreateTournament} className="space-y-6">
                                <div>
                                    <input type="text" placeholder="Official Motion (e.g. Universal Basic Income)" required className="w-full p-4 bg-paper border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-rust focus:bg-white transition-all text-ink placeholder:text-gray-400 font-medium" value={tournamentData.topic} onChange={(e) => setTournamentData({...tournamentData, topic: e.target.value})} />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <input type="text" placeholder="Gov Bench" required className="w-full p-4 bg-paper border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-rust focus:bg-white transition-all text-ink placeholder:text-gray-400 font-medium" value={tournamentData.governmentTeam} onChange={(e) => setTournamentData({...tournamentData, governmentTeam: e.target.value})} />
                                    <input type="text" placeholder="Opp Bench" required className="w-full p-4 bg-paper border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-rust focus:bg-white transition-all text-ink placeholder:text-gray-400 font-medium" value={tournamentData.oppositionTeam} onChange={(e) => setTournamentData({...tournamentData, oppositionTeam: e.target.value})} />
                                </div>
                                <div>
                                    <select className="w-full p-4 bg-orange-50 border border-orange-200 rounded-xl text-sm font-bold text-rust cursor-pointer outline-none focus:ring-2 focus:ring-rust transition-all" value={tournamentData.mode} onChange={(e) => setTournamentData({...tournamentData, mode: e.target.value})}>
                                        <option value="Text">Modality: Structured Text Chamber</option>
                                        <option value="Video">Modality: Live Video Chamber</option>
                                    </select>
                                </div>
                                <div>
                                    <select className="w-full p-4 bg-paper border border-gray-200 rounded-xl text-sm font-bold text-ink outline-none focus:ring-2 focus:ring-rust transition-all" value={tournamentData.duration} onChange={(e) => setTournamentData({...tournamentData, duration: Number(e.target.value)})}>
                                        <option value={45}>Duration: 45 Minutes (Rapid)</option>
                                        <option value={60}>Duration: 1 Hour (Standard)</option>
                                        <option value={90}>Duration: 1.5 Hours (Extended)</option>
                                    </select>
                                </div>
                                <button type="submit" className="w-full bg-mahogany text-parchment py-5 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-rust hover:text-white transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 mt-2">
                                    Deploy Chamber
                                </button>
                            </form>
                        </div>
                    </section>

                    <section className="lg:col-span-7 bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
                        <div className="flex justify-between items-end mb-8 border-b border-gray-100 pb-4">
                            <h2 className="text-2xl font-serif font-black text-mahogany">Sessions Requiring Adjudication</h2>
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Active Docket</span>
                        </div>
                        
                        <div className="space-y-6">
                            {loading ? (
                                <p className="text-center py-16 font-bold text-gray-400 animate-pulse uppercase tracking-widest">Syncing Active Chambers...</p>
                            ) : allTournaments.length === 0 ? (
                                <div className="text-center py-16 bg-paper rounded-2xl border-2 border-dashed border-gray-200">
                                    <p className="text-gray-400 font-medium italic text-sm">No chambers currently awaiting a presiding judge.</p>
                                </div>
                            ) : allTournaments.map(room => (
                                <div key={room._id} className="bg-white p-6 rounded-2xl border border-gray-200 border-l-8 border-l-rust flex flex-col md:flex-row justify-between items-center transition-all hover:shadow-lg hover:border-r-gray-300 gap-6">
                                    <div className="flex-1 w-full">
                                        <div className="flex items-center gap-3 mb-3">
                                            <span className={`text-[9px] font-bold px-3 py-1 rounded uppercase tracking-wider ${room.status === 'Live' ? 'bg-red-50 text-red-700 border border-red-200 animate-pulse' : 'bg-gray-100 text-gray-600 border border-gray-200'}`}>
                                                {room.status === 'Upcoming' ? 'Awaiting Adjudicator' : 'Session Live'}
                                            </span>
                                            <span className="text-[9px] font-bold px-3 py-1 rounded uppercase tracking-wider bg-orange-50 text-rust border border-orange-200">
                                                Modality: {room.mode}
                                            </span>
                                        </div>
                                        <h3 className="text-xl font-serif font-black text-mahogany mb-3 leading-snug">"{room.topic}"</h3>
                                        <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest">
                                            <span className="text-ink/70">{room.governmentTeam}</span> 
                                            <span className="text-gray-300 px-2 text-[10px]">VS</span> 
                                            <span className="text-ink/70">{room.oppositionTeam}</span>
                                        </div>
                                    </div>
                                    <button onClick={() => navigate(`/chamber/${room._id}`)} className="w-full md:w-auto bg-rust text-white px-6 py-4 rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-orange-700 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 shrink-0 whitespace-nowrap">
                                        Claim Authority
                                    </button>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default JudgeDashboard;