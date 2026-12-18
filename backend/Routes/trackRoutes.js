const express = require("express");
const router = express.Router();

const {
    getAllTracks,
    createTrack,
    getTrackById,
    getTrackSteps
} = require("../controllers/trackController");

router.get("/", getAllTracks);
router.post("/", createTrack);
router.get("/:id/steps", getTrackSteps);
router.get("/:id", getTrackById);

module.exports = router;