const express = require('express');
const router = express.Router();

const { 
    createTournament, 
    getTournaments, 
    getTournamentById,
    submitScore, 
    getAllResults 
} = require('../controllers/tournamentController');

router.post('/create', createTournament);
router.get('/all', getTournaments);
router.post('/score', submitScore);
router.get('/results', getAllResults);


router.get('/:id', getTournamentById); 

module.exports = router;