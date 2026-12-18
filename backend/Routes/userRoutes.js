
const express = require("express");
const router = express.Router();

const {createUser,getUserById} = require("../controllers/userController");

const {getUserProgress,updateUserProgress} = require("../controllers/progressController");

const {getUserApplications} = require("../controllers/applicationController");
router.post("/", createUser);
router.get("/:id", getUserById);
router.get("/:id/progress", getUserProgress);
router.put("/:id/progress/:stepId", updateUserProgress);
router.get("/:id/applications", getUserApplications);
module.exports = router;
