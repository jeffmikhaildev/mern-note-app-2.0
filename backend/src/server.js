import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";

import { connectDB } from "./config/db.js";
import notesRoute from "./routes/notesRoutes.js";
import rateLimiter from "./middleware/rateLimiter.js";
import job from "./config/cron.js";

dotenv.config();

const app = express();

// start cron job
job.start();

const PORT = process.env.PORT || 5001;
const __dirname = path.resolve();

// for deployment
if (process.env.NODE_ENV !== "production") {
	app.use(
		cors({
			origin: "http://localhost:5173",
		})
	);
}

// middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(rateLimiter);

app.get("/api/health", (req, res) => {
	res.status(200).json({
		message: "API is running",
	});
});

app.use("/api/notes", notesRoute);

// for deployment
if (process.env.NODE_ENV === "production") {
	app.use(express.static(path.join(__dirname, "../frontend/dist")));

	app.get("*", (req, res) => {
		res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"));
	});
}

connectDB();

app.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
});
