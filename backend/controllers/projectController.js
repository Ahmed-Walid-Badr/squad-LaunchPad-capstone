const { loadData, saveData } = require("../utils/filestorage");

// GET /api/projects
async function getAllProjects(req, res) {
    try {
        const db = await loadData();
        const { status } = req.query;

        if (
            status !== undefined &&
            !["open", "closed"].includes(status)
        ) {
            return res.status(400).json({
                error: {
                    status: 400,
                    message: "Invalid project status"
                }
            });
        }

        let projects = db.projects;

        if (status) {
            projects = projects.filter(
                project => project.status === status
            );
        }

        const result = projects.map(project => {
            const creator = db.users.find(
                user => user.id === project.creator_id
            );

            const totalApplications = db.applications.filter(
                application => application.project_id === project.id
            ).length;

            return {
                id: project.id,
                title: project.title,
                status: project.status,
                creator_name: creator ? creator.full_name : null,
                total_applications: totalApplications
            };
        });

        res.status(200).json(result);

    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: "Internal server error"
            }
        });
    }
}


// GET /api/projects/:id
async function getProjectById(req, res) {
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

        const creator = db.users.find(user => user.id === project.creator_id);

        const totalApplications = db.applications.filter(application => application.project_id === projectId).length;

        res.status(200).json({
            id: project.id,
            title: project.title,
            status: project.status,
            creator_name: creator ? creator.full_name : null,
            total_applications: totalApplications
        });

    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: "Internal server error"
            }
        });
    }
}


// POST /api/projects
async function createProject(req, res) {
    try {
        const { creator_id, title, status = "open" } = req.body;

        if (
            !Number.isInteger(creator_id) ||
            typeof title !== "string" ||
            !title.trim() ||
            !["open", "closed"].includes(status)
        ) {
            return res.status(400).json({
                error: {
                    status: 400,
                    message: "Invalid project data"
                }
            });
        }

        const db = await loadData();

        const creator = db.users.find(
            user => user.id === creator_id
        );

        if (!creator) {
            return res.status(404).json({
                error: {
                    status: 404,
                    message: "Creator not found"
                }
            });
        }

        const newId = db.projects.length > 0
            ? Math.max(...db.projects.map(project => project.id)) + 1
            : 1;

        const newProject = {
            id: newId,
            creator_id,
            title: title.trim(),
            status
        };

        db.projects.push(newProject);
        await saveData(db);

        res.status(201).json(newProject);

    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: "Internal server error"
            }
        });
    }
}


// PUT /api/projects/:id
async function updateProject(req, res) {
    try {
        const projectId = Number(req.params.id);
        const { title, status } = req.body;

        if (
            Object.keys(req.body).length === 0 ||
            (
                title === undefined &&
                status === undefined
            ) ||
            (
                title !== undefined &&
                (typeof title !== "string" || !title.trim())
            ) ||
            (
                status !== undefined && !["open", "closed"].includes(status)
            )
        ) {
            return res.status(400).json({
                error: {
                    status: 400,
                    message: "Invalid or empty update data"
                }
            });
        }

        const db = await loadData();

        const project = db.projects.find(project => project.id === projectId);

        if (!project) {
            return res.status(404).json({
                error: {
                    status: 404,
                    message: "Project not found"
                }
            });
        }

        if (title !== undefined) {project.title = title.trim();}
        if (status !== undefined) {project.status = status;}
        await saveData(db);
        res.status(200).json(project);

    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: "Internal server error"
            }
        });
    }
}

async function deleteProject(req, res) {
    try {
        const db = await loadData();
        const projectId = Number(req.params.id);

        const projectIndex = db.projects.findIndex(project => project.id === projectId);

        if (projectIndex === -1) {
            return res.status(404).json({
                error: {
                    status: 404,
                    message: "Project not found"
                }
            });
        }

        const hasApplications = db.applications.some(application => application.project_id === projectId);

        if (hasApplications) {
            return res.status(409).json({
                error: {
                    status: 409,
                    message: "Cannot delete a project that has applications"
                }
            });
        }

        db.projects.splice(projectIndex, 1);
        await saveData(db);

        res.status(200).json({
            message: "Project deleted successfully",
            id: projectId
        });

    } catch (error) {
        res.status(500).json({
            error: {
                status: 500,
                message: "Internal server error"
            }
        });
    }
}

module.exports = {getAllProjects,getProjectById,createProject,updateProject,deleteProject};
