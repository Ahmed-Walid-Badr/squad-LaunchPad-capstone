
const { loadData, saveData } = require("../utils/filestorage");

// POST /api/projects/:id/applications
async function applyToProject(req, res) {
    try {
        const projectId = Number(req.params.id);
        const { applicant_id } = req.body;

        if (!Number.isInteger(applicant_id)) {
            return res.status(400).json({
                error: {
                    status: 400,
                    message: "applicant_id is required"
                }
            });
        }

        const db = await loadData();

        const project = db.projects.find(
            project => project.id === projectId
        );

        if (!project) {
            return res.status(404).json({
                error: {
                    status: 404,
                    message: "Project not found"
                }
            });
        }

        const applicant = db.users.find(
            user => user.id === applicant_id
        );

        if (!applicant) {
            return res.status(404).json({
                error: {
                    status: 404,
                    message: "User not found"
                }
            });
        }

        const existingApplication = db.applications.find(application =>application.project_id === projectId &&application.applicant_id === applicant_id);

        if (existingApplication) {
            return res.status(409).json({
                error: {
                    status: 409,
                    message: "User already applied to this project"
                }
            });
        }

        const newId = db.applications.length > 0? Math.max(...db.applications.map(item => item.id)) + 1 : 1;

        const newApplication = {
            id: newId,
            project_id: projectId,
            applicant_id,
            status: "pending"
        };

        db.applications.push(newApplication);
        await saveData(db);

        res.status(201).json(newApplication);

    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: "Internal server error"
            }
        });
    }
}


// GET /api/projects/:id/applications
async function getProjectApplications(req, res) {
    try {
        const db = await loadData();
        const projectId = Number(req.params.id);

        const project = db.projects.find(
            project => project.id === projectId
        );

        if (!project) {
            return res.status(404).json({
                error: {
                    status: 404,
                    message: "Project not found"
                }
            });
        }

        const applications = db.applications
            .filter(item => item.project_id === projectId)
            .map(item => {
                const applicant = db.users.find(
                    user => user.id === item.applicant_id
                );

                return {
                    id: item.id,
                    applicant_name: applicant
                        ? applicant.full_name
                        : null,
                    status: item.status
                };
            });

        res.status(200).json(applications);

    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: "Internal server error"
            }
        });
    }
}


// GET /api/users/:id/applications
async function getUserApplications(req, res) {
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

        const applications = db.applications.filter(item => item.applicant_id === userId).map(item => {
                const project = db.projects.find(project => project.id === item.project_id);

                if (!project) return null;

                return {
                    id: item.id,
                    project_id: item.project_id,
                    title: project.title,
                    status: item.status
                };
            }).filter(item => item !== null);

        res.status(200).json(applications);

    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: "Internal server error"
            }
        });
    }
}


// PUT /api/applications/:id
async function updateApplicationStatus(req, res) {
    try {
        const applicationId = Number(req.params.id);
        const { status } = req.body;

        const allowedStatuses = [
            "pending",
            "accepted",
            "rejected"
        ];

        if (
            typeof status !== "string" ||
            !allowedStatuses.includes(status)
        ) {
            return res.status(400).json({
                error: {
                    status: 400,
                    message: "Invalid application status"
                }
            });
        }

        const db = await loadData();

        const application = db.applications.find(
            item => item.id === applicationId
        );

        if (!application) {
            return res.status(404).json({
                error: {
                    status: 404,
                    message: "Application not found"
                }
            });
        }

        application.status = status;

        await saveData(db);

        res.status(200).json(application);

    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: "Internal server error"
            }
        });
    }
}

module.exports = {applyToProject,getProjectApplications,getUserApplications,updateApplicationStatus};
