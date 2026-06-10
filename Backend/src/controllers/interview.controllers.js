const pdfparse = require('pdf-parse');
const { genrateinterviewreport } = require('../services/ai.services');
const interviewmodel = require('../models/interviewReport.model');
const pdfParse = require("pdf-parse")
const { generateResumePdf } = require('../services/ai.services');

async function generateInterviewReport(req,res){
    /*const resume = req.file;*/
    /*const pdfData = new Uint8Array(req.file.buffer);*/
    console.log("FILE:", req.file);
    console.log("BODY:", req.body)
    const resumecontent = await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText()

    const {
  selfDescription,
  jobDescription
} = req.body;

    const interviewreportbyai = await genrateinterviewreport({
        resume:resumecontent.text,
        selfDescription,
        jobDescription

    })

    const interviewreport = await interviewmodel.create({
        user:req.user.id,  
        resumetext:resumecontent.text, 
        selfdescrption: selfDescription,
        jobdescrption: jobDescription,
        tittle: `Interview Report - ${new Date().toLocaleDateString()}`,
        matchscore: interviewreportbyai.matchscore,
        technicalquestion: interviewreportbyai.techincalquestion,
        behaviouralquestion: interviewreportbyai.behaviouralquestions,
        skillgap: interviewreportbyai.skillgap,
        preparationplan: interviewreportbyai.preparationplan
    })

    res.status(201).json({
        message:"Interview report generated successfully",
        interviewreport
    })



}


async function getInterviewReportById(req,res){
const {interviewId } = req.params;

 const interviewReport = await interviewmodel.findOne({ _id: interviewId, user: req.user.id })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    res.status(200).json({
        message: "Interview report fetched successfully.",
        interviewReport
    })
}



async function getAllInterviewReports(req, res) {
const interviewReports = await interviewmodel.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-resume -selfdescription -jobdescription -__v -technicalquestion -behavioralquestion -skillgap -preparationplan")

    res.status(200).json({
        message: "Interview reports fetched successfully.",
        interviewReports
    })
}

    
async function generateresume(req, res) {

const { interviewReportId } = req.params

    const interviewReport = await interviewmodel.findById(interviewReportId)

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    const { resume, jobDescription, selfDescription } = interviewReport

    const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription })

    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`
    })

    res.send(pdfBuffer)

}




module.exports={
    generateInterviewReport,
    getInterviewReportById,
    getAllInterviewReports,
    generateresume
}