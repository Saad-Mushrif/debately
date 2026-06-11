const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
    topic: { type: String, required: true },
    governmentTeam: { type: String, required: true },
    oppositionTeam: { type: String, required: true },
    judge: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, 
    mode: { type: String, enum: ['Text', 'Video'], default: 'Text' },
    
    duration: { type: Number, default: 45 },
    
    status: { 
        type: String, 
        enum: ['Upcoming', 'Live', 'Completed', 'Archived'], 
        default: 'Upcoming' 
    },
    winner: { type: String, default: null }, 
    scores: {
        gov: { type: Number, default: 0 },
        opp: { type: Number, default: 0 },
        rubric: { type: Object } 
    },
    transcript: { type: Array, default: [] } 
}, { timestamps: true });

module.exports = mongoose.model('Tournament', tournamentSchema);