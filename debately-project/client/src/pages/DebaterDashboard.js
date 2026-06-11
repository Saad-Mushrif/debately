import React, { useEffect, useState } from 'react';
import api from '../api/api';
import { useNavigate } from 'react-router-dom';

const DebaterDashboard = () => {
    const [tournaments, setTournaments] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchTournaments = async () => {
            try {
                const res = await api.get('/tournaments/all');
                setTournaments(res.data.filter(t => t.status !== 'Archived'));
                setLoading(false);
            } catch (err) { setLoading(false); }
        };
        fetchTournaments();
    }, []);

    return (
        <div className="min-h-screen bg-paper font-sans text-ink pb-20">
            
            <div className="bg-mahogany pt-32 pb-32 px-8 text-center relative z-0">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 pointer-events-none"></div>
                <div className="relative z-10 max-w-4xl mx-auto">
                    <h1 className="text-4xl md:text-6xl font-serif font-black text-parchment tracking-tight mb-4 drop-shadow-lg">
                        Delegate Portal
                    </h1>
                    <p className="text-white/80 font-medium text-lg max-w-2xl mx-auto">
                        Review the official dockets below and claim your bench for the upcoming sessions.
                    </p>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 lg:px-8 -mt-16 relative z-10">
                {loading ? (
                    <div className="bg-white p-20 rounded-3xl shadow-xl text-center border border-gray-100">
                        <p className="text-gray-400 animate-pulse font-bold uppercase tracking-widest">Syncing Floor Motions...</p>
                    </div>
                ) : tournaments.length === 0 ? (
                    <div className="bg-white p-20 rounded-3xl shadow-xl text-center border-2 border-dashed border-gray-200">
                        <span className="text-6xl mb-4 block opacity-50">⚖️</span>
                        <h3 className="text-2xl font-serif font-bold text-mahogany mb-2">The Floor is Empty</h3>
                        <p className="text-gray-500 font-medium">No active motions have been convened by the Secretariat.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {tournaments.map(room => {
                            const isFull = room.status === 'Live';

                            return (
                                <div key={room._id} className={`bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden flex flex-col transition-all ${isFull ? 'opacity-80 scale-[0.98]' : 'hover:shadow-2xl hover:-translate-y-1'}`}>
                                    
                                    <div className="bg-gray-50 p-6 border-b border-gray-100 flex justify-between items-center relative">
                                        <div className="flex gap-2">
                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${isFull ? 'bg-red-500 text-white shadow-md' : 'bg-white border border-gray-200 text-gray-600'}`}>
                                                {isFull ? '🔒 Session Locked' : 'Chamber Open'}
                                            </span>
                                            <span className="px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-parchment/20 text-rust border border-parchment">
                                                {room.mode || "Text"} Modality
                                            </span>
                                        </div>
                                    </div>

                                    <div className="p-8 flex-1 flex flex-col">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Official Motion</p>
                                        <h3 className="text-3xl font-serif font-black text-mahogany mb-8 leading-tight">"{room.topic}"</h3>
                                        
                                        <div className="grid grid-cols-2 gap-6 mb-10 mt-auto">
                                            <div className="border-l-4 border-blue-500 pl-4">
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Government</p>
                                                <p className="font-bold text-ink text-lg">{room.governmentTeam}</p>
                                            </div>
                                            <div className="border-l-4 border-orange-500 pl-4">
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Opposition</p>
                                                <p className="font-bold text-ink text-lg">{room.oppositionTeam}</p>
                                            </div>
                                        </div>

                                        <button 
                                            onClick={() => !isFull && navigate(`/chamber/${room._id}`)}
                                            disabled={isFull}
                                            className={`w-full py-5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${isFull ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-mahogany text-parchment hover:bg-rust hover:text-white shadow-lg border border-mahogany/10'}`}
                                        >
                                            {isFull ? 'Chamber Occupied' : 'Enter Chamber'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DebaterDashboard;