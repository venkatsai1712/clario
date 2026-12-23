const express = require("express")
const app = express();
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "success",
        message: "Clario API is running"
    })
});
module.exports = app;