
const express = require("express");
const router = express.Router();

const {getAllProjects,getProjectById,createProject,updateProject,deleteProject} = require("../controllers/projectController");

const {applyToProject,getProjectApplications} = require("../controllers/applicationController");
router.get("/", getAllProjects);
router.post("/", createProject);
router.get("/:id", getProjectById);
router.put("/:id", updateProject);
router.delete("/:id", deleteProject);
router.post("/:id/applications", applyToProject);
router.get("/:id/applications", getProjectApplications);
module.exports = router;