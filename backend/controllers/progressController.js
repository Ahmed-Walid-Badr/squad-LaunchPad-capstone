
const { loadData, saveData } = require("../utils/filestorage");

async function getUserProgress(req, res) {
    try {
        const db = await loadData();

        const userId = Number(req.params.id);

        const user = db.users.find(
            user => user.id === userId
        );

        if (!user) {
            return res.status(404).json({
                error: {
                    status: 404,
                    message: "User not found"
                }
            });
        }

        // Get user's progress
        const progress = db.user_track_progress
            .filter(item => item.user_id === userId)
            .map(item => {
                const step = db.roadmap_steps.find(
                    step => step.id === item.step_id
                );

                if (!step) return null;

                return {
                    step_id: item.step_id,
                    title: step.title,
                    status: item.status
                };
            })
            .filter(item => item !== null);

        res.status(200).json(progress);

    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: "Internal server error"
            }
        });
    }
}


// PUT create or update user progress
async function updateUserProgress(req, res) {
    try {
        const userId = Number(req.params.id);
        const stepId = Number(req.params.stepId);
        const { status } = req.body;

        // Validate status
        const allowedStatuses = [
            "not_started",
            "in_progress",
            "completed"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                error: {
                    status: 400,
                    message: "Invalid or missing status"
                }
            });
        }

        const db = await loadData();

        const user = db.users.find( user => user.id === userId );
        if (!user) {
            return res.status(404).json({
                error: {
                    status: 404,
                    message: "User not found"
                }
            });
        }

        // Check if step exists
        const step = db.roadmap_steps.find(
            step => step.id === stepId
        );

        if (!step) {
            return res.status(404).json({
                error: {
                    status: 404,
                    message: "Step not found"
                }
            });
        }
        const existingProgress = db.user_track_progress.find( item => item.user_id === userId && item.step_id === stepId);

        if (existingProgress) {
            // Update existing record
            existingProgress.status = status;
            await saveData(db);
            return res.status(200).json(existingProgress);
        }

        const newId = db.user_track_progress.length > 0 ? Math.max(...db.user_track_progress.map(item => item.id) ) + 1 : 1;
        const newProgress = {
            id: newId,
            user_id: userId,
            step_id: stepId,
            status: status
        };

        db.user_track_progress.push(newProgress);
        await saveData(db);
        res.status(201).json(newProgress);

    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: "Internal server error"
            }
        });
    }
}

module.exports = { getUserProgress,updateUserProgress};
