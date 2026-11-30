const express = require("express");
const router = express.Router();

router.post("/otp/request", (req, res) => {
    res.status(200).json({
        success: true,
        message: "OTP request endpoint working"
    });
});

module.exports = router;