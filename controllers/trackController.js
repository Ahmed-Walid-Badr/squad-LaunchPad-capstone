
const { loadData, saveData } = require("../utils/filestorage");

async function getAllTracks(req, res) {
    try {
        const db = await loadData();

        res.status(200).json(db.career_tracks);

    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: "Internal server error"
            }
        });
    }
}


async function getTrackById(req, res) {
    try {
        const db = await loadData();
        const trackId = Number(req.params.id);

        const track = db.career_tracks.find(
            track => track.id === trackId
        );

        if (!track) {
            return res.status(404).json({
                error: {
                    status: 404,
                    message: "Track not found"
                }
            });
        }

        res.status(200).json(track);

    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: "Internal server error"
            }
        });
    }
}

async function getTrackSteps(req, res) {
    try {
        const db = await loadData();
        const trackId = Number(req.params.id);

        const track = db.career_tracks.find(
            track => track.id === trackId
        );

        if (!track) {
            return res.status(404).json({
                error: {
                    status: 404,
                    message: "Track not found"
                }
            });
        }

        const steps = db.roadmap_steps
            .filter(step => step.track_id === trackId)
            .sort((a, b) => a.step_order - b.step_order);

        res.status(200).json(steps);

    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: "Internal server error"
            }
        });
    }
}

async function createTrack(req, res) {
    try {
        const { title, description } = req.body;

        if (
            typeof title !== "string" ||
            !title.trim() ||
            typeof description !== "string" ||
            !description.trim()
        ) {
            return res.status(400).json({
                error: {
                    status: 400,
                    message: "Title and description are required"
                }
            });
        }

        const db = await loadData();

        // Check for duplicate title
        const existingTrack = db.career_tracks.find(
            track =>
                track.title.toLowerCase() === title.trim().toLowerCase()
        );

        if (existingTrack) {
            return res.status(409).json({
                error: {
                    status: 409,
                    message: "Track title already exists"
                }
            });
        }

        // Generate new ID
        const newId = db.career_tracks.length > 0
            ? Math.max(...db.career_tracks.map(track => track.id)) + 1
            : 1;

        const newTrack = {
            id: newId,
            title: title.trim(),
            description: description.trim()
        };

        db.career_tracks.push(newTrack);

        await saveData(db);

        res.status(201).json(newTrack);

    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: "Internal server error"
            }
        });
    }
}
module.exports = {
    getAllTracks,
    getTrackById,
    getTrackSteps,
    createTrack
};
