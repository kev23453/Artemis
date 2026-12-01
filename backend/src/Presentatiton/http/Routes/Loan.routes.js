const { Router } = require("express");
const router = Router();
const { loanController } = require("../../../container");
const asyncHandler = require("../Middlewares/asyncHandler");

router.post("/", asyncHandler((req,res) => loanController.save(req, res)));
router.get("/", asyncHandler((req,res) => loanController.search(req, res)));
router.get("/:identifierNumber", asyncHandler((req,res) => loanController.findByIdentifierNumber(req, res)));

module.exports = router;