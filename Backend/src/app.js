const express = require ('express');
const app = express();
const cookieParser = require("cookie-parser")
 const cors = require('cors')
const authRouter = require("./routes/auth.routes")
const interviewrouter = require("./routes/interview.route")


app.use (express.json());
app.use(cookieParser())

app.use(cors({
    origin:"http://localhost:5173",
    credentials:true
}))


app.use ('/api/auth', authRouter)
app.use('/api/interview',interviewrouter)



module.exports = app;


