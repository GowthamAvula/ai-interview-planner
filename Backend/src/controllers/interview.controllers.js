const { PDFParse } = require('pdf-parse');
const mammoth = require('mammoth');
const { genrateinterviewreport, generateResumePdf } = require('../services/ai.services');
const interviewmodel = require('../models/interviewReport.model');

async function generateInterviewReport(req, res) {
    try {
        const { selfDescription = "", jobDescription = "" } = req.body;
        let resumeText = "";

        if (req.file && req.file.buffer) {
            const originalName = req.file.originalname?.toLowerCase() || "";
            const mimeType = req.file.mimetype?.toLowerCase() || "";

            if (originalName.endsWith(".docx") || mimeType.includes("wordprocessingml") || mimeType.includes("officedocument")) {
                try {
                    const result = await mammoth.extractRawText({ buffer: req.file.buffer });
                    resumeText = result.value || "";
                } catch (docxErr) {
                    console.error("DOCX parsing error:", docxErr);
                    return res.status(400).json({
                        message: "Failed to parse Word document (.docx). Please ensure it is a valid document."
                    });
                }
            } else if (originalName.endsWith(".txt") || mimeType.includes("text/plain")) {
                resumeText = req.file.buffer.toString("utf-8");
            } else {
                try {
                    const parser = new PDFParse({ data: req.file.buffer });
                    const parsed = await parser.getText();
                    resumeText = parsed.text || "";
                } catch (parseError) {
                    console.error("Resume parsing error:", parseError);
                    return res.status(400).json({
                        message: "Failed to parse resume PDF. Please ensure the file is a valid PDF document."
                    });
                }
            }
        }

        if (!resumeText.trim() && !selfDescription.trim()) {
            return res.status(400).json({
                message: "Either a resume file (PDF/DOCX) or a self-description is required to generate the interview report."
            });
        }

        if (!jobDescription.trim()) {
            return res.status(400).json({
                message: "Target job description is required."
            });
        }

        const interviewreportbyai = await genrateinterviewreport({
            resume: resumeText,
            selfDescription,
            jobDescription
        });

        const reportTitle = interviewreportbyai.title || `Interview Report - ${new Date().toLocaleDateString()}`;

        const interviewreport = await interviewmodel.create({
            user: req.user.id,
            resumetext: resumeText,
            selfdescrption: selfDescription,
            jobdescrption: jobDescription,
            title: reportTitle,
            tittle: reportTitle,
            matchscore: interviewreportbyai.matchscore,
            technicalquestion: interviewreportbyai.techincalquestion || interviewreportbyai.technicalquestion,
            behaviouralquestion: interviewreportbyai.behaviouralquestions || interviewreportbyai.behaviouralquestion,
            skillgap: interviewreportbyai.skillgap,
            preparationplan: interviewreportbyai.preparationplan
        });

        return res.status(201).json({
            message: "Interview report generated successfully",
            interviewreport
        });
    } catch (error) {
        console.error("Error generating interview report:", error);
        return res.status(500).json({
            message: error.message || "Failed to generate interview report"
        });
    }
}

async function getInterviewReportById(req, res) {
    try {
        const { interviewId } = req.params;

        const interviewReport = await interviewmodel.findOne({ _id: interviewId, user: req.user.id });

        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found."
            });
        }

        return res.status(200).json({
            message: "Interview report fetched successfully.",
            interviewReport
        });
    } catch (error) {
        console.error("Error fetching report by ID:", error);
        return res.status(500).json({ message: "Server error" });
    }
}

async function getAllInterviewReports(req, res) {
    try {
        const interviewReports = await interviewmodel.find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .select("-resumetext -selfdescrption -jobdescrption -__v -technicalquestion -behaviouralquestion -skillgap -preparationplan");

        return res.status(200).json({
            message: "Interview reports fetched successfully.",
            interviewReports
        });
    } catch (error) {
        console.error("Error fetching interview reports:", error);
        return res.status(500).json({ message: "Server error" });
    }
}

async function generateresume(req, res) {
    try {
        const { interviewReportId } = req.params;

        const interviewReport = await interviewmodel.findOne({ _id: interviewReportId, user: req.user.id });

        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found."
            });
        }

        const resume = interviewReport.resumetext || "";
        const jobDescription = interviewReport.jobdescrption || "";
        const selfDescription = interviewReport.selfdescrption || "";

        const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription });

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`
        });

        return res.send(pdfBuffer);
    } catch (error) {
        console.error("Error generating resume PDF:", error);
        return res.status(500).json({
            message: "Failed to generate resume PDF."
        });
    }
}

module.exports = {
    generateInterviewReport,
    getInterviewReportById,
    getAllInterviewReports,
    generateresume
};
