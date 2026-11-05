const express = require('express');
const app = express();
const cookieParser = require("cookie-parser");
const cors = require('cors');
const authRouter = require("./routes/auth.routes");
const interviewrouter = require("./routes/interview.route");

app.use(express.json());
app.use(cookieParser());

const allowedOrigins = [
    process.env.FRONTEND_URL,
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:3000"
].filter(Boolean);

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps, curl, server-to-server)
        if (!origin) return callback(null, true);

        // Allow any localhost / 127.0.0.1 port in development
        if (/^http:\/\/localhost:\d+$/.test(origin) || /^http:\/\/127\.0\.0\.1:\d+$/.test(origin)) {
            return callback(null, true);
        }

        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error(`Blocked by CORS: ${origin}`));
    },
    credentials: true
}));

app.use('/api/auth', authRouter);
app.use('/api/interview', interviewrouter);

module.exports = app;
