const Tournament = require('../models/Tournament'); 

exports.getTournamentById = async (req, res) => {
    try {
        const tournament = await Tournament.findById(req.params.id);
        if (!tournament) {
            return res.status(404).json({ message: "Tournament not found" });
        }
        res.json(tournament);
    } catch (err) {
        console.error("Error fetching tournament:", err);
        res.status(500).json({ message: "Server error fetching tournament details" });
    }
};

exports.createTournament = async (req, res) => {
    try {
        const newTournament = new Tournament(req.body);
        const saved = await newTournament.save();
        res.status(201).json(saved);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

exports.getTournaments = async (req, res) => {
    try {
        const tournaments = await Tournament.find({ status: { $ne: 'Archived' } }).sort({ createdAt: -1 });
        res.json(tournaments);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.submitScore = async (req, res) => {
    try {
        const { tournamentId, scores, winner, transcript, judgeId } = req.body;
        
        const updated = await Tournament.findByIdAndUpdate(
            tournamentId,
            { 
                scores, 
                winner, 
                transcript, 
                judge: judgeId,
                status: 'Archived' 
            },
            { new: true }
        );
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getAllResults = async (req, res) => {
    try {
        const results = await Tournament.find({ status: 'Archived' })
            .populate('judge', 'fullName') 
            .sort({ updatedAt: -1 });
        res.json(results);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};