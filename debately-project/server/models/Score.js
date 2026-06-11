const mongoose = require('mongoose');

const scoreSchema = new mongoose.Schema({
    tournamentId: {type: mongoose.Schema.Types.ObjectId, ref: 'Tournament', required: true},

    judgeId: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},

    governmentScore: {type: Number, required: true},

    oppositionScore: {type: Number, required: true},

    winner: {type: String, required: true},

    feedback: {type: String}
}, { timestamps: true });

scoreSchema.index({ tournamentId: 1, judgeId: 1 }, { unique: true });

module.exports = mongoose.model('Score', scoreSchema);