const {Router} = require('express');

const interviewrouter = Router();
 const authMiddleware = require("../middleware/auth.middleware")
const interviewController = require("../controllers/interview.controllers")
const upload = require('../middleware/file.middleware')

/***
 * @route /api/interview
 * @description it generates new interview report
 * @access private
 */
interviewrouter.post("/",authMiddleware.authUser,upload.single("resume"),interviewController.generateInterviewReport) 





interviewrouter.get("/report/:interviewId",authMiddleware.authUser,interviewController.getInterviewReportById)

/**
 * @route GET /api/interview/
 * @description get all interview reports of logged in user.
 * @access private
 */
interviewrouter.get("/", authMiddleware.authUser, interviewController.getAllInterviewReports)



/**
 * @route GET /api/interview/resume/pdf
 * @description generate resume pdf on the basis of user self description, resume content and job description.
 * @access private
 */
interviewrouter.post("/resume/pdf/:interviewReportId", authMiddleware.authUser, interviewController.generateresume)



module.exports = interviewrouter;   