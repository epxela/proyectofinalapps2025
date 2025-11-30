const express = require("express");
const router = express.Router();
const profileController = require("../controllers/profileController");

router.get("/:id", profileController.getProfile);
router.put("/photo/:id", profileController.updatePhoto);
router.get("/photo/:id", profileController.getPhoto);

module.exports = router;
