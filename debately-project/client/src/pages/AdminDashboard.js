import React, { useEffect, useState } from 'react';
import api from '../api/api';

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [tournaments, setTournaments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tournamentData, setTournamentData] = useState({ topic: '', governmentTeam: '', oppositionTeam: '', mode: 'Text', duration: 45 });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [userRes, tourneyRes] = await Promise.all([api.get('/auth/users'), api.get('/tournaments/all')]);
                setUsers(userRes.data);
                setTournaments(tourneyRes.data);
                setLoading(false);
            } catch (err) { setLoading(false); }
        };
        fetchData();
    }, []);

    const handleApprove = async (userId) => {
        try {
            await api.put(`/auth/approve/${userId}`);
            setUsers(users.map(u => u._id === userId ? { ...u, isApproved: true } : u));
        } catch (err) { alert("Approval failed."); }
    };

    const handleDelete = async (userId) => {
        if (!window.confirm("Revoke this member's platform access?")) return;
        try {
            await api.delete(`/auth/user/${userId}`);
            setUsers(users.filter(u => u._id !== userId));
        } catch (err) { alert("Revocation failed."); }
    };

    const handleCreateTournament = async (e) => {
        e.preventDefault();
        try {
            await api.post('/tournaments/create', { ...tournamentData, judge: null, status: 'Upcoming' });
            alert("Chamber Convened Successfully!");
            setTournamentData({ topic: '', governmentTeam: '', oppositionTeam: '' });
            const tourneyRes = await api.get('/tournaments/all');
            setTournaments(tourneyRes.data);
        } catch (err) { alert("Failed to convene chamber."); }
    };

    return (
        <div className="min-h-screen bg-paper font-sans text-ink pb-20">
            
            <div className="bg-mahogany pt-32 pb-32 px-8 text-center relative z-0">
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-transparent pointer-events-none"></div>
                <div className="relative z-10 max-w-4xl mx-auto">
                    <h1 className="text-4xl md:text-6xl font-serif font-black text-parchment tracking-tight mb-4 drop-shadow-lg">
                        Secretariat Portal
                    </h1>
                    <p className="text-white/80 font-medium text-lg max-w-2xl mx-auto">
                        Total System Oversight & Infrastructure Management for the SLMUN Digital Chamber.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 lg:px-8 -mt-16 relative z-10">
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 flex flex-col items-center text-center">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-xl mb-4">👥</div>
                        <p className="text-4xl font-serif font-black text-mahogany">{users.length}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">Registered Members</p>
                    </div>
                    <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 flex flex-col items-center text-center ring-2 ring-rust ring-offset-2">
                        <div className="w-12 h-12 bg-orange-50 rounded-full flex items-center justify-center text-xl mb-4">⚖️</div>
                        <p className="text-4xl font-serif font-black text-rust">{users.filter(u => u.role === 'Judge' && !u.isApproved).length}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">Pending Adjudicators</p>
                    </div>
                    <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 flex flex-col items-center text-center">
                        <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-xl mb-4">🏛️</div>
                        <p className="text-4xl font-serif font-black text-ink">{tournaments.filter(t => t.status === 'Live').length}</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">Active Chambers</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    
                    <section className="lg:col-span-4 h-fit sticky top-28">
                        <div className="bg-white p-8 rounded-3xl shadow-2xl border border-gray-100 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-2 bg-rust"></div>
                            <h2 className="text-2xl font-serif font-black text-mahogany mb-8">Convene Chamber</h2>
                            <form onSubmit={handleCreateTournament} className="space-y-6">
                                <div>
                                    <input type="text" placeholder="Official Motion (e.g. AI Regulation)" required className="w-full p-4 bg-paper border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-rust focus:bg-white transition-all text-ink placeholder:text-gray-400 font-medium" value={tournamentData.topic} onChange={(e) => setTournamentData({...tournamentData, topic: e.target.value})} />
                                </div>
                                <div>
                                    <input type="text" placeholder="Government Bench (e.g. USA)" required className="w-full p-4 bg-paper border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-rust focus:bg-white transition-all text-ink placeholder:text-gray-400 font-medium" value={tournamentData.governmentTeam} onChange={(e) => setTournamentData({...tournamentData, governmentTeam: e.target.value})} />
                                </div>
                                <div>
                                    <input type="text" placeholder="Opposition Bench (e.g. China)" required className="w-full p-4 bg-paper border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-rust focus:bg-white transition-all text-ink placeholder:text-gray-400 font-medium" value={tournamentData.oppositionTeam} onChange={(e) => setTournamentData({...tournamentData, oppositionTeam: e.target.value})} />
                                </div>
                                <div>
                                    <select className="w-full p-4 bg-paper border border-gray-200 rounded-xl text-sm font-bold text-ink outline-none focus:ring-2 focus:ring-rust transition-all" value={tournamentData.duration} onChange={(e) => setTournamentData({...tournamentData, duration: Number(e.target.value)})}>
                                        <option value={45}>Duration: 45 Minutes (Rapid)</option>
                                        <option value={60}>Duration: 1 Hour (Standard)</option>
                                        <option value={90}>Duration: 1.5 Hours (Extended)</option>
                                    </select>
                                </div>
                                <button type="submit" className="w-full bg-mahogany text-parchment py-5 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-rust hover:text-white transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 mt-4">
                                    Initialize Motion
                                </button>
                            </form>
                        </div>
                    </section>

                    <section className="lg:col-span-8 bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
                        <div className="flex justify-between items-end mb-8 border-b border-gray-100 pb-4">
                            <h2 className="text-2xl font-serif font-black text-mahogany">Member Directory</h2>
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Global Roster</span>
                        </div>
                        
                        <div className="space-y-4">
                            {loading ? (
                                <p className="p-20 text-center text-gray-400 animate-pulse font-bold uppercase tracking-widest">Synchronizing Registry...</p>
                            ) : users.map(user => (
                                <div key={user._id} className="flex flex-col sm:flex-row justify-between items-center p-5 rounded-2xl hover:bg-paper transition-colors border border-transparent hover:border-gray-200 gap-4">
                                    <div className="flex-1">
                                        <p className="font-bold text-ink text-lg">{user.fullName}</p>
                                        <p className="text-xs text-gray-500 font-medium">{user.email}</p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="flex gap-2">
                                            <span className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider ${user.role === 'Admin' ? 'bg-mahogany text-parchment' : user.role === 'Judge' ? 'bg-orange-50 text-rust border border-orange-100' : 'bg-gray-100 text-gray-600'}`}>
                                                {user.role === 'Admin' ? 'SECRETARIAT' : user.role === 'Judge' ? 'ADJUDICATOR' : 'DELEGATE'}
                                            </span>
                                            {user.role === 'Judge' && (
                                                <span className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider ${user.isApproved ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-200 animate-pulse'}`}>
                                                    {user.isApproved ? 'Verified' : 'Pending'}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-3 w-24 justify-end">
                                            {user.role === 'Judge' && !user.isApproved && (
                                                <button onClick={() => handleApprove(user._id)} className="bg-rust text-white w-full py-2 rounded-md text-[10px] font-bold uppercase hover:bg-orange-700 transition-colors shadow-sm">Allow</button>
                                            )}
                                            {user.role !== 'Admin' && (
                                                <button onClick={() => handleDelete(user._id)} className="text-red-400 hover:text-red-700 transition-colors bg-red-50 w-8 h-8 rounded flex items-center justify-center font-bold">X</button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;