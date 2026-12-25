
const express = require("express");
const router = express.Router();

const { getUserProgress, updateUserProgress} = require("../controllers/progressController");

router.get("/:id/progress", getUserProgress);

router.put("/:id/progress/:stepId", updateUserProgress);

module.exports = router;
