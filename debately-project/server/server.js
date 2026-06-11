const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const User = require('./models/User');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const tournamentRoutes = require('./routes/tournamentRoutes');
const Tournament = require('./models/Tournament'); 
const { errorHandler } = require('./middleware/errorMiddleware');

const app = express();
const server = http.createServer(app);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/tournaments', tournamentRoutes);

const io = new Server(server, { cors: { origin: "*", methods: ["GET", "POST"] }});

const activeTimers = {};
const chamberStates = {}; 

const generatePhases = (totalMinutes) => {
    const prep = 10; 
    const remaining = totalMinutes > prep ? totalMinutes - prep : 30;
    const constructive = Math.floor(remaining * 0.6 / 2); 
    const rebuttal = Math.floor(remaining * 0.4 / 2);     
    
    return [
        { name: "Preparation Phase", duration: prep * 60, side: null, isMuted: true },
        { name: "Government Constructive", duration: constructive * 60, side: "Government", isMuted: false },
        { name: "Opposition Constructive", duration: constructive * 60, side: "Opposition", isMuted: false },
        { name: "Government Rebuttal", duration: rebuttal * 60, side: "Government", isMuted: false },
        { name: "Opposition Rebuttal", duration: rebuttal * 60, side: "Opposition", isMuted: false },
        { name: "judication Phase", duration: 0, side: null, isMuted: true }
    ];
};

const advancePhase = (roomId) => {
    if (!chamberStates[roomId]) return;
    const state = chamberStates[roomId];
    
    state.phaseIndex = state.phaseIndex !== undefined ? state.phaseIndex + 1 : 0;
    if (state.phaseIndex >= state.phases.length) return; 

    const phase = state.phases[state.phaseIndex];
    if (activeTimers[roomId]) clearInterval(activeTimers[roomId]);

    state.isMuted = phase.isMuted;
    state.activeSide = phase.side;
    state.currentPhaseName = phase.name; 
    
    if (phase.side === 'Government') {
        state.activeSpeakerId = state.participants.govId;
        state.currentSpeaker = state.participants.gov;
    } else if (phase.side === 'Opposition') {
        state.activeSpeakerId = state.participants.oppId;
        state.currentSpeaker = state.participants.opp;
    } else {
        state.activeSpeakerId = null;
        state.currentSpeaker = "Floor Locked";
    }

    io.to(roomId).emit('phase_updated', { phaseName: phase.name });
    io.to(roomId).emit('toggle_mute', state.isMuted);
    io.to(roomId).emit('update_speaker', { name: state.currentSpeaker, side: state.activeSide, userId: state.activeSpeakerId });

    const sysMsg = { side: 'System', text: `=== COMMENCING: ${phase.name.toUpperCase()} ===` };
    state.feed.push(sysMsg);
    io.to(roomId).emit('receive_message', sysMsg);

    if (phase.duration > 0) {
        let timeLeft = phase.duration;
        io.to(roomId).emit('timer_tick', timeLeft);
        
        activeTimers[roomId] = setInterval(() => {
            timeLeft -= 1;
            io.to(roomId).emit('timer_tick', timeLeft);
            if (timeLeft <= 0) {
                clearInterval(activeTimers[roomId]);
                advancePhase(roomId);
            }
        }, 1000);
    } else {
        io.to(roomId).emit('timer_tick', 0);
        if(phase.name === "Adjudication Phase") io.to(roomId).emit('open_adjudication'); 
    }
};

io.on('connection', (socket) => {
    socket.on('join_chamber', (roomId) => {
        socket.join(roomId);
        if (!chamberStates[roomId]) {
            chamberStates[roomId] = {
                participants: { gov: 'Vacant', govId: null, govPeer: null, opp: 'Vacant', oppId: null, oppPeer: null, judge: 'Unassigned', judgePeer: null },
                isMuted: false, feed: [], activeSide: null, activeSpeakerId: null,
                currentSpeaker: "Awaiting Initialization", status: 'Upcoming',
                phaseIndex: -1, currentPhaseName: "Pending", phases: []
            };
        }
        socket.emit('sync_state', chamberStates[roomId]);
    });

    socket.on('claim_judge_bench', ({ roomId, judgeName, judgeId, peerId }) => {
        if (chamberStates[roomId]) {
            chamberStates[roomId].participants.judge = judgeName;
            chamberStates[roomId].judgeId = judgeId; 
            chamberStates[roomId].participants.judgePeer = peerId; 
            
            io.to(roomId).emit('judge_claimed', { name: judgeName, id: judgeId, peerId });
            const sysMsg = { side: 'System', text: `Justice ${judgeName} has taken the Bench.` };
            chamberStates[roomId].feed.push(sysMsg);
            io.to(roomId).emit('receive_message', sysMsg);
        }
    });

    socket.on('claim_side', ({ roomId, team, userName, userId, peerId }) => {
        if (chamberStates[roomId]) {
            const sideKey = team === 'Government' ? 'gov' : 'opp';
            const idKey = team === 'Government' ? 'govId' : 'oppId';
            const peerKey = team === 'Government' ? 'govPeer' : 'oppPeer';
            
            chamberStates[roomId].participants[sideKey] = userName;
            chamberStates[roomId].participants[idKey] = userId; 
            chamberStates[roomId].participants[peerKey] = peerId; 
            
            io.to(roomId).emit('side_claimed', { team, userName, userId, peerId });
            const sysMsg = { side: 'System', text: `${userName} has taken the ${team} bench.` };
            chamberStates[roomId].feed.push(sysMsg);
            io.to(roomId).emit('receive_message', sysMsg);
        }
    });

    socket.on('start_debate', async ({ roomId }) => {
        if (chamberStates[roomId]) {
            chamberStates[roomId].status = 'Live';
            chamberStates[roomId].phaseIndex = -1;
            try {
                const tourney = await Tournament.findById(roomId);
                chamberStates[roomId].phases = generatePhases(tourney.duration || 45);
            } catch (e) {
                chamberStates[roomId].phases = generatePhases(45);
            }
            io.to(roomId).emit('status_changed', 'Live');
            advancePhase(roomId);
        }
    });

    socket.on('skip_phase', ({ roomId }) => advancePhase(roomId));

    socket.on('send_message', ({ roomId, sender, side, text }) => {
        if (chamberStates[roomId] && !chamberStates[roomId].isMuted) {
            const messageData = { sender, side, text, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
            chamberStates[roomId].feed.push(messageData);
            if (chamberStates[roomId].feed.length > 100) chamberStates[roomId].feed.shift();
            io.to(roomId).emit('receive_message', messageData);
        }
    });

    socket.on('finish_debate', ({ roomId }) => {
        io.to(roomId).emit('debate_finalized');
        if (activeTimers[roomId]) clearInterval(activeTimers[roomId]);
        delete activeTimers[roomId];
        delete chamberStates[roomId];
    });

    socket.on('disconnect', () => {});
});

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log("✅ MongoDB Connected");
    
    try {
        const adminExists = await User.findOne({ email: 'admin@gmail.com' });
        if (!adminExists) {
            const adminUser = new User({
                fullName: 'System Admin',
                email: 'admin@gmail.com',
                password: 'admin123',
                role: 'Admin',
                isApproved: true
            });
            await adminUser.save();
            console.log("✅ Default Admin account created (admin@gmail.com / admin123)");
        }
    } catch (err) {
        console.error("Error creating default admin:", err);
    }
});
app.use(errorHandler);
server.listen(process.env.PORT || 5000, () => console.log(`🚀 Server active`));