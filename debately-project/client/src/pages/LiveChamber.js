import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import api from '../api/api';
import Peer from 'peerjs';

const socketUrl = window.location.hostname === 'localhost' 
    ? 'http://localhost:5000' 
    : `http://${window.location.hostname}:5000`;
const socket = io(socketUrl);

const LiveChamber = () => {
    const { roomId } = useParams();
    const navigate = useNavigate();

    const [showScoring, setShowScoring] = useState(false);
    const [seconds, setSeconds] = useState(0);
    const [currentSpeaker, setCurrentSpeaker] = useState("Floor Locked");
    const [activeSide, setActiveSide] = useState(null); 
    const [activeSpeakerId, setActiveSpeakerId] = useState(null);
    const [currentPhase, setCurrentPhase] = useState("Awaiting Initialization");
    const [message, setMessage] = useState("");
    const [feed, setFeed] = useState([]);
    const [mySide, setMySide] = useState(null);
    
    const [participants, setParticipants] = useState({ gov: 'Vacant', govId: null, opp: 'Vacant', oppId: null, govPeer: null, oppPeer: null, judgePeer: null });
    const [isMuted, setIsMuted] = useState(true); 
    const [topic, setTopic] = useState("Loading Motion...");
    const [govTeamName, setGovTeamName] = useState("");
    const [oppTeamName, setOppTeamName] = useState("");
    const [debateStatus, setDebateStatus] = useState("Upcoming");
    const [judgeName, setJudgeName] = useState("Unassigned");
    const [assignedJudgeId, setAssignedJudgeId] = useState(null);
    const [debateMode, setDebateMode] = useState("Text");

    const [rubric, setRubric] = useState({
        gov: { logic: 0, evidence: 0, presentation: 0, justification: '' },
        opp: { logic: 0, evidence: 0, presentation: 0, justification: '' }
    });

    const scrollRef = useRef(null);

    const peerInstance = useRef(null);
    const localStream = useRef(null);
    const judgeVideoRef = useRef(null);
    const govVideoRef = useRef(null);
    const oppVideoRef = useRef(null);

    const token = localStorage.getItem('token');
    const userData = token ? JSON.parse(atob(token.split('.')[1])) : null;
    const userRole = localStorage.getItem('role'); 
    const currentUserId = userData?.id;
    const realFullName = localStorage.getItem('fullName') || "Delegate";
    const isVideoLive = debateMode === 'Video';

    const assignStreamToVideo = (role, stream, isLocal = false) => {
        const vidNode = role === 'Judge' ? judgeVideoRef.current : role === 'Government' ? govVideoRef.current : oppVideoRef.current;
        if (vidNode) {
            vidNode.srcObject = stream;
            vidNode.muted = isLocal; 
        }
    };

    const connectToNewPeer = (peerId, remoteRole, myEffectiveRole) => {
        if (!peerInstance.current || !localStream.current) return;
        const call = peerInstance.current.call(peerId, localStream.current, { metadata: { role: myEffectiveRole } });
        call.on('stream', (remoteStream) => assignStreamToVideo(remoteRole, remoteStream, false));
    };

    const setupPeerAndMedia = async (roleToClaim) => {
        return new Promise((resolve) => {
            if (peerInstance.current) return resolve(peerInstance.current.id);
            
            const peer = new Peer();
            peer.on('open', async (id) => {
                let stream;
                try {
                    stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                } catch (err1) {
                    try {
                        stream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
                    } catch (err2) {
                        stream = new MediaStream();
                    }
                }

                localStream.current = stream;
                peerInstance.current = peer;
                assignStreamToVideo(roleToClaim, stream, true); 
                
                peer.on('call', (call) => {
                    call.answer(stream);
                    call.on('stream', (remoteStream) => assignStreamToVideo(call.metadata.role, remoteStream, false));
                });
                resolve(id);
            });
        });
    };

    useEffect(() => {
        const fetchRoom = async () => {
            try {
                const res = await api.get(`/tournaments/${roomId}`);
                setTopic(res.data.topic || "Untitled Motion");
                setDebateMode(res.data.mode || "Text"); 
                setGovTeamName(res.data.governmentTeam || "Government");
                setOppTeamName(res.data.oppositionTeam || "Opposition");
            } catch (err) {}
        };
        fetchRoom();
        socket.emit('join_chamber', roomId);

        socket.on('sync_state', (state) => {
            if (state.participants) {
                setParticipants(state.participants);
                setJudgeName(state.participants.judge || "Unassigned");
                setAssignedJudgeId(state.judgeId || null);

                if (state.participants.govId === currentUserId) setMySide('Government');
                if (state.participants.oppId === currentUserId) setMySide('Opposition');
            }
            setIsMuted(state.isMuted);
            setFeed(state.feed || []);
            setActiveSide(state.activeSide);
            setActiveSpeakerId(state.activeSpeakerId);
            setCurrentSpeaker(state.currentSpeaker || "Floor Locked");
            setDebateStatus(state.status || "Upcoming");
            setCurrentPhase(state.currentPhaseName || "Awaiting Initialization");
            if (state.currentPhaseName === "Adjudication Phase") setShowScoring(true);
        });

        socket.on('timer_tick', (time) => setSeconds(time));
        socket.on('status_changed', (status) => setDebateStatus(status));
        socket.on('phase_updated', (data) => {
            setCurrentPhase(data.phaseName);
            if (data.phaseName && data.phaseName.includes("Adjudication")) {
                setShowScoring(true);
            }
        });
        socket.on('open_adjudication', () => setShowScoring(true));

        socket.on('update_speaker', (data) => {
            setCurrentSpeaker(data.name);
            setActiveSide(data.side); 
            setActiveSpeakerId(data.userId);
        });

        socket.on('receive_message', (msg) => setFeed(prev => [...prev, msg]));
        socket.on('toggle_mute', (mutedStatus) => setIsMuted(mutedStatus));
        socket.on('debate_finalized', () => {
            if (peerInstance.current) peerInstance.current.destroy();
            navigate('/archives');
        });

        return () => {
            socket.off();
            if (peerInstance.current) peerInstance.current.destroy();
            if (localStream.current) localStream.current.getTracks().forEach(track => track.stop());
        };
    }, [roomId, navigate, currentUserId]);

    useEffect(() => {
        if (currentPhase && currentPhase.toLowerCase().includes("judication")) {
            setShowScoring(true);
        }
    }, [currentPhase]);

    useEffect(() => {
        if (isVideoLive && !peerInstance.current) {
            const role = currentUserId === assignedJudgeId ? 'Judge' : mySide;
            if (role) {
                setupPeerAndMedia(role).then(peerId => {
                    if (role === 'Judge') {
                        socket.emit('claim_judge_bench', { roomId, judgeName: realFullName, judgeId: currentUserId, peerId });
                    } else {
                        socket.emit('claim_side', { roomId, team: role, userName: realFullName, userId: currentUserId, peerId });
                    }
                }).catch(console.error);
            }
        }
    }, [isVideoLive, mySide, assignedJudgeId, currentUserId, roomId, realFullName, participants]); 

    useEffect(() => {
        const handleJudgeClaimed = ({ name, id, peerId }) => {
            setJudgeName(name); setAssignedJudgeId(id);
            setParticipants(prev => ({ ...prev, judgePeer: peerId }));
            if (isVideoLive && peerId && id !== currentUserId) connectToNewPeer(peerId, 'Judge', mySide || 'Observer');
        };

        const handleSideClaimed = ({ team, userName, userId, peerId }) => {
            setParticipants(prev => ({ ...prev, [team === 'Government' ? 'gov' : 'opp']: userName, [team === 'Government' ? 'govPeer' : 'oppPeer']: peerId }));
            if (isVideoLive && peerId && userId !== currentUserId) connectToNewPeer(peerId, team, userRole === 'Judge' ? 'Judge' : mySide);
        };

        socket.on('judge_claimed', handleJudgeClaimed);
        socket.on('side_claimed', handleSideClaimed);

        return () => {
            socket.off('judge_claimed', handleJudgeClaimed);
            socket.off('side_claimed', handleSideClaimed);
        }
    }, [isVideoLive, currentUserId, userRole, mySide]);

    // WEBRTC SPEAKER LOCK
    useEffect(() => {
        if (localStream.current && isVideoLive) {
            const isJudge = currentUserId === assignedJudgeId;
            const isMyTurn = currentUserId === activeSpeakerId;

            localStream.current.getAudioTracks().forEach(track => {
                track.enabled = isJudge ? true : (isMyTurn && !isMuted);
            });
        }
    }, [activeSpeakerId, isMuted, assignedJudgeId, currentUserId, isVideoLive]);

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [feed]);

    const handleClaimBench = async () => {
        if (isVideoLive) {
            const peerId = await setupPeerAndMedia('Judge');
            socket.emit('claim_judge_bench', { roomId, judgeName: realFullName, judgeId: currentUserId, peerId });
        } else {
            socket.emit('claim_judge_bench', { roomId, judgeName: realFullName, judgeId: currentUserId });
        }
    };
    
    const handleJoinSide = async (side) => {
        if (isVideoLive) {
            const peerId = await setupPeerAndMedia(side);
            setMySide(side);
            socket.emit('claim_side', { roomId, team: side, userName: realFullName, userId: currentUserId, peerId });
            
        } else {
            setMySide(side);
            socket.emit('claim_side', { roomId, team: side, userName: realFullName, userId: currentUserId });
        }
    };

    const handleStartDebate = () => socket.emit('start_debate', { roomId });
    const handleSkipPhase = () => socket.emit('skip_phase', { roomId });
    
    const sendMessage = (e) => {
        e.preventDefault();
        if (currentUserId !== activeSpeakerId || isMuted || debateStatus !== 'Live' || !message.trim()) return;
        socket.emit('send_message', { roomId, sender: realFullName, side: mySide, text: message });
        setMessage("");
    };

    const handleScoreChange = (side, criterion, value) => {
        const finalValue = criterion === 'justification' ? value : Math.max(0, Math.min(30, parseInt(value) || 0));
        setRubric(prev => ({ ...prev, [side]: { ...prev[side], [criterion]: finalValue } }));
    };

    const finalizeArchive = async () => {
        if (rubric.gov.justification.length < 20 || rubric.opp.justification.length < 20) return alert("Official justification requires more detail before archiving.");
        const govTotal = parseInt(rubric.gov.logic) + parseInt(rubric.gov.evidence) + parseInt(rubric.gov.presentation);
        const oppTotal = parseInt(rubric.opp.logic) + parseInt(rubric.opp.evidence) + parseInt(rubric.opp.presentation);
        try {
            await api.post(`/tournaments/score`, {
                tournamentId: roomId, scores: { gov: govTotal, opp: oppTotal, rubric },
                winner: govTotal > oppTotal ? "Government Bench" : "Opposition Bench", transcript: feed, judgeId: currentUserId 
            });
            socket.emit('finish_debate', { roomId });
            navigate('/archives');
        } catch (err) { alert("Archive Failed."); }
    };

    const renderVideoCell = (ref, title, isActive, isJudge = false) => (
        <div className={`relative w-full aspect-video bg-ink rounded-xl overflow-hidden shadow-md border-4 transition-all duration-300 shrink-0 ${isActive ? (isJudge ? 'border-mahogany shadow-mahogany/30 shadow-lg scale-[1.02]' : title.includes('Gov') ? 'border-blue-500 shadow-blue-500/30 shadow-lg scale-[1.02]' : 'border-orange-500 shadow-orange-500/30 shadow-lg scale-[1.02]') : 'border-gray-800'}`}>
            <video ref={ref} autoPlay playsInline className="w-full h-full object-cover bg-black" />
            <div className="absolute bottom-2 left-2 right-2 flex justify-between items-end">
                <span className="bg-black/70 backdrop-blur-sm text-white text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded border border-white/10 shadow-sm">
                    {title}
                </span>
                {isActive && !isJudge && (
                    <span className="bg-red-600 text-white text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded animate-pulse shadow-sm flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 bg-white rounded-full"></span> Mic Active
                    </span>
                )}
            </div>
        </div>
    );

    return (
        <div className="h-screen w-full bg-paper text-ink flex flex-col pt-[72px] overflow-hidden font-sans">
            
            {userRole === 'Debater' && !mySide && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-mahogany/95 backdrop-blur-md px-4">
                    <div className="text-center p-10 bg-paper border-4 border-rust rounded-2xl shadow-2xl max-w-xl w-full relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-2 bg-mahogany"></div>
                        {isVideoLive && <div className="inline-block px-4 py-1.5 mb-6 text-[10px] font-black uppercase tracking-widest bg-yellow-100 text-yellow-800 border border-yellow-200 rounded">🎤 Mic Recommended (Camera Optional)</div>}
                        <h2 className="text-4xl font-serif font-black mb-10 text-mahogany leading-tight">"{topic}"</h2>
                        <div className="grid grid-cols-2 gap-8">
                            <button onClick={() => handleJoinSide('Government')} disabled={participants.gov !== 'Vacant'} className={`px-4 py-8 rounded-xl font-bold uppercase transition-all flex flex-col items-center justify-center gap-2 border-2 ${participants.gov === 'Vacant' ? 'bg-blue-50 border-blue-200 text-blue-900 hover:bg-blue-100' : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'}`}>
                                <span className="text-[10px] opacity-70 tracking-widest">Government Bench</span>
                                <span className="text-xl font-serif font-black">{govTeamName}</span>
                            </button>
                            <button onClick={() => handleJoinSide('Opposition')} disabled={participants.opp !== 'Vacant'} className={`px-4 py-8 rounded-xl font-bold uppercase transition-all flex flex-col items-center justify-center gap-2 border-2 ${participants.opp === 'Vacant' ? 'bg-orange-50 border-orange-200 text-orange-900 hover:bg-orange-100' : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'}`}>
                                <span className="text-[10px] opacity-70 tracking-widest">Opposition Bench</span>
                                <span className="text-xl font-serif font-black">{oppTeamName}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <header className="h-20 border-b border-gray-200 flex items-center justify-between px-6 bg-white shrink-0 z-40 shadow-sm relative">
                <div className="flex-1 truncate"><h1 className="text-xl font-serif font-black text-mahogany truncate">"{topic}"</h1></div>
                <div className="text-center flex-1 shrink-0 px-4">
                    <span className="text-[9px] font-bold text-rust uppercase tracking-widest mb-1">{currentPhase}</span>
                    <div className="text-3xl font-serif font-black text-ink tracking-tighter leading-none">{Math.floor(seconds / 60)}:{(seconds % 60).toString().padStart(2, '0')}</div>
                </div>
                <div className="flex-1 flex justify-end gap-3">
                    {userRole === 'Judge' && assignedJudgeId === currentUserId && debateStatus === 'Live' && (
                        <button onClick={handleSkipPhase} className="px-5 py-2 bg-mahogany text-parchment rounded-lg shadow-md text-[10px] font-bold uppercase tracking-widest hover:bg-rust transition-all whitespace-nowrap">Advance Phase ⏭️</button>
                    )}
                </div>
            </header>

            <main className="flex-1 grid grid-cols-12 p-6 gap-6 overflow-hidden min-h-0 bg-paper">

                <aside className="col-span-3 flex flex-col gap-4 overflow-y-auto overflow-x-hidden pr-2 custom-scrollbar min-h-0">
                    <div className={`p-6 rounded-2xl border-2 transition-all shrink-0 ${activeSide === 'Government' ? 'border-blue-400 bg-blue-50/50 shadow-md' : 'border-gray-200 bg-white'}`}>
                        <h2 className="text-[10px] font-black uppercase tracking-widest text-blue-700 mb-2">Government Bench</h2>
                        <p className="text-xl font-serif font-black leading-tight mb-1">{govTeamName}</p>
                        <p className="text-xs text-gray-500 font-bold uppercase">Del: {participants.gov}</p>
                    </div>
                    
                    {isVideoLive && (
                        <div className="w-full shrink-0">
                            {renderVideoCell(govVideoRef, `Gov: ${participants.gov}`, activeSide === 'Government')}
                        </div>
                    )}

                    {userRole === 'Judge' && assignedJudgeId === currentUserId && showScoring && (
                        <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm space-y-5 animate-fade-in shrink-0">
                            <h3 className="text-[10px] font-bold uppercase tracking-widest text-blue-800 border-b border-gray-100 pb-2">Gov Official Ballot</h3>
                            {['logic', 'evidence', 'presentation'].map(crit => (
                                <div key={crit}>
                                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">
                                        <span>{crit}</span><span className="text-blue-700 font-black">{rubric.gov[crit]}/30</span>
                                    </div>
                                    <input type="range" min="0" max="30" value={rubric.gov[crit]} onChange={(e) => handleScoreChange('gov', crit, e.target.value)} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                                </div>
                            ))}
                            <textarea placeholder="Official justification..." className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 h-28 resize-none text-ink font-medium" value={rubric.gov.justification} onChange={(e) => handleScoreChange('gov', 'justification', e.target.value)} />
                        </div>
                    )}
                </aside>

                <section className="col-span-6 flex flex-col bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-md min-h-0 relative">
                    
                    {isVideoLive && (
                        <div className="p-4 bg-gray-900 border-b-4 border-mahogany shrink-0 flex flex-col items-center justify-center relative">
                            <div className="absolute top-4 left-4">
                                <span className="bg-mahogany/80 text-parchment text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-sm border border-mahogany shadow-md">
                                    Presiding Tribunal
                                </span>
                            </div>
                            <div className="w-full max-w-sm rounded-xl overflow-hidden shadow-2xl ring-4 ring-black/50">
                                {renderVideoCell(judgeVideoRef, `Presiding Officer: ${judgeName}`, assignedJudgeId === activeSpeakerId || !isMuted, true)}
                            </div>
                        </div>
                    )}

                    <div className="flex-1 flex flex-col min-h-0 bg-gray-50/50">
                        <div className="flex-1 p-6 overflow-y-auto space-y-4 custom-scrollbar" ref={scrollRef}>
                            {feed.length === 0 && debateStatus === 'Live' && (
                                <p className="text-center text-gray-400 text-sm font-bold uppercase tracking-widest italic mt-10">The transcript is empty.</p>
                            )}
                            {feed.map((msg, i) => (
                                <div key={i} className={`flex flex-col w-full ${msg.side === 'System' ? 'items-center my-4' : 'items-start'}`}>
                                    {msg.side === 'System' ? (
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 bg-white px-4 py-1 rounded-full border border-gray-200 shadow-sm">{msg.text}</span>
                                    ) : (
                                        <div className={`w-full bg-white rounded-r-xl border-l-4 p-3 shadow-sm ${msg.side === 'Government' ? 'border-blue-500' : 'border-orange-500'}`}>
                                            <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${msg.side === 'Government' ? 'text-blue-700' : 'text-orange-700'}`}>{msg.side.toUpperCase()} <span className="text-gray-400">({msg.sender})</span></p>
                                            <p className="text-sm text-ink font-medium">{msg.text}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="p-4 bg-white border-t border-gray-200 shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-10">
                        {userRole === 'Debater' ? (
                            <form onSubmit={sendMessage} className="flex gap-4">
                                <input className={`flex-1 bg-gray-50 border-2 p-3 rounded-xl text-sm outline-none transition-all text-ink font-medium ${currentUserId === activeSpeakerId && debateStatus === 'Live' ? 'border-rust shadow-inner focus:border-mahogany bg-white' : 'border-gray-200 placeholder:text-gray-400 cursor-not-allowed'}`} placeholder={debateStatus !== 'Live' ? "Waiting for initialization..." : (currentUserId === activeSpeakerId ? `[${currentPhase}] Dictate...` : "Floor locked. Awaiting turn...")} value={message} onChange={(e) => setMessage(e.target.value)} disabled={currentUserId !== activeSpeakerId || isMuted || debateStatus !== 'Live'} />
                                <button type="submit" disabled={currentUserId !== activeSpeakerId || isMuted || debateStatus !== 'Live'} className="bg-mahogany text-parchment px-6 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-rust transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed">Send</button>
                            </form>
                        ) : (
                            <div className="flex gap-4 h-full">
                                {judgeName === "Unassigned" ? (
                                    <button onClick={handleClaimBench} className="flex-1 bg-mahogany text-parchment py-3 rounded-xl font-bold text-xs uppercase tracking-widest shadow-md hover:bg-rust transition-colors">⚖️ Claim Authority</button>
                                ) : assignedJudgeId === currentUserId ? (
                                    debateStatus === "Upcoming" ? <button onClick={handleStartDebate} className="flex-1 bg-rust text-white py-3 rounded-xl font-bold text-xs uppercase tracking-widest shadow-md hover:bg-orange-700 transition-colors">🚀 Initialize Engine</button> : (
                                        <>
                                            <div className="flex-1 p-3 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-center"><p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Phase Engine Engaged</p></div>
                                            {showScoring && <button onClick={finalizeArchive} className="flex-1 bg-mahogany text-parchment py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest shadow-md hover:bg-rust transition-colors">Submit Final Verdict</button>}
                                        </>
                                    )
                                ) : ( <div className="flex-1 p-3 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-center"><p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Presided by {judgeName}</p></div> )}
                            </div>
                        )}
                    </div>
                </section>

                <aside className="col-span-3 flex flex-col gap-4 overflow-y-auto overflow-x-hidden pl-2 custom-scrollbar min-h-0">
                    <div className={`p-6 rounded-2xl border-2 transition-all shrink-0 ${activeSide === 'Opposition' ? 'border-orange-400 bg-orange-50/50 shadow-md' : 'border-gray-200 bg-white'}`}>
                        <h2 className="text-[10px] font-black uppercase tracking-widest text-orange-700 mb-2">Opposition Bench</h2>
                        <p className="text-xl font-serif font-black leading-tight mb-1">{oppTeamName}</p>
                        <p className="text-xs text-gray-500 font-bold uppercase">Del: {participants.opp}</p>
                    </div>

                    {isVideoLive && (
                        <div className="w-full shrink-0">
                            {renderVideoCell(oppVideoRef, `Opp: ${participants.opp}`, activeSide === 'Opposition')}
                        </div>
                    )}

                    {userRole === 'Judge' && assignedJudgeId === currentUserId && showScoring && (
                        <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm space-y-5 animate-fade-in shrink-0">
                            <h3 className="text-[10px] font-bold uppercase tracking-widest text-orange-800 border-b border-gray-100 pb-2">Opp Official Ballot</h3>
                            {['logic', 'evidence', 'presentation'].map(crit => (
                                <div key={crit}>
                                    <div className="flex justify-between text-[10px] font-bold uppercase text-gray-500 mb-2"><span>{crit}</span><span className="text-orange-700 font-black">{rubric.opp[crit]}/30</span></div>
                                    <input type="range" min="0" max="30" value={rubric.opp[crit]} onChange={(e) => handleScoreChange('opp', crit, e.target.value)} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500" />
                                </div>
                            ))}
                            <textarea placeholder="Official justification..." className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400 h-28 resize-none text-ink font-medium" value={rubric.opp.justification} onChange={(e) => handleScoreChange('opp', 'justification', e.target.value)} />
                        </div>
                    )}
                </aside>
            </main>
        </div>
    );
};

export default LiveChamber;