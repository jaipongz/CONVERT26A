const express = require("express");
const multer = require("multer");
const ffmpeg = require("fluent-ffmpeg");
const path = require("path");
const fs = require("fs");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.static(path.join(__dirname)));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

const upload = multer({ dest: "uploads/" });

// API: upload + convert
app.post("/convert", upload.single("video"), (req, res) => {
    const inputPath = req.file.path;
    const outputPath = `outputs/${Date.now()}.mp4`;

    ffmpeg(inputPath)
        .toFormat("mp4")
        .on("end", () => {
            res.download(outputPath, "converted.mp4", () => {
                // ลบไฟล์หลังโหลด
                fs.unlinkSync(inputPath);
                fs.unlinkSync(outputPath);
            });
        })
        .on("error", (err) => {
            console.error(err);
            res.status(500).send("Conversion error");
        })
        .save(outputPath);
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});