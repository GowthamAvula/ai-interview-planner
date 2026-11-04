const { GoogleGenAI } = require("@google/genai");
require('dotenv').config();

const { z } = require("zod");
const puppeteer = require("puppeteer");

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
});

const CANDIDATE_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3-flash-preview",
    "gemini-3.8-flash"
];

async function callGeminiWithRetry(contents, schema, retries = 2) {
    let lastError = null;

    for (const model of CANDIDATE_MODELS) {
        for (let attempt = 1; attempt <= retries; attempt++) {
            try {
                const response = await ai.models.generateContent({
                    model: model,
                    contents: contents,
                    config: {
                        responseMimeType: "application/json",
                        responseJsonSchema: schema
                    }
                });
                if (response && response.text) {
                    return response;
                }
            } catch (err) {
                lastError = err;
                const isRetryable = err.status === 503 || err.status === 429;
                console.warn(`[AI] Attempt ${attempt} on model ${model} failed: ${err.message || err}`);
                if (isRetryable && attempt < retries) {
                    await new Promise(r => setTimeout(r, 1200 * attempt));
                } else {
                    break;
                }
            }
        }
    }

    throw lastError || new Error("All AI models failed to respond.");
}

const interviewReportSchema = z.object({
    matchscore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job description"),
    techincalquestion: z.array(z.object({
        question: z.string().describe("The technical question asked by the interviewer"),
        intention: z.string().describe("The intention of interviewer behind the questions"),
        answer: z.string().describe("How to answer this questions, what points to cover, what approach to take")
    })).describe("Technical Questions asked by the interviewer along with their intention and how to answer them"),
    behaviouralquestions: z.array(z.object({
        question: z.string().describe("The behavioural question asked by the interviewer"),
        intention: z.string().describe("The intention of interviewer behind the questions"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Behavioural Questions asked by the interviewer along with their intention and how to answer them"),
    skillgap: z.array(z.object({
        skill: z.string().describe("The skills which the candidate is lacking"),
        severity: z.enum(["low", "medium", "high"]).describe("The Severity of the skill gap, i.e. how important is this skill for the job and how much it can impact the candidate's chances")
    })).describe("List of skill gaps in the candidate's profile along with their severity"),
    preparationplan: z.array(z.object({
        day: z.number().describe("The day number in the preparation plan, starting from 1"),
        focus: z.string().describe("The main focus of this day in the preparation plan, e.g. data structures, system design, mock interviews etc."),
        tasks: z.array(z.string()).describe("List of tasks to be done on this day to follow the preparation plan, e.g. read a specific book or article, solve a set of problems, watch a video etc.")
    })).describe("A day-wise preparation plan for the candidate to follow in order to prepare for the interview effectively"),
    title: z.string().describe("The title of the job for which the interview report is generated")
});

async function genrateinterviewreport({ resume = "", selfDescription = "", jobDescription = "", selfdescription, jobdescription }) {
    const finalSelfDesc = selfDescription || selfdescription || "";
    const finalJobDesc = jobDescription || jobdescription || "";

    const prompt = `Generate an interview report for a candidate with the following details:
Resume Content: ${resume || "Not provided (refer to self description)"}
Self Description: ${finalSelfDesc || "Not provided (refer to resume)"}
Job Description: ${finalJobDesc}`;

    const schema = z.toJSONSchema(interviewReportSchema);
    const response = await callGeminiWithRetry(prompt, schema);

    return JSON.parse(response.text);
}

async function generatePdfFromHtml(htmlContent) {
    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    try {
        const page = await browser.newPage();
        await page.setContent(htmlContent, { waitUntil: "networkidle0" });

        const pdfBuffer = await page.pdf({
            format: "A4",
            margin: {
                top: "20mm",
                bottom: "20mm",
                left: "15mm",
                right: "15mm"
            }
        });

        return pdfBuffer;
    } finally {
        await browser.close();
    }
}

async function generateResumePdf({ resume = "", selfDescription = "", jobDescription = "", selfdescription, jobdescription }) {
    const finalSelfDesc = selfDescription || selfdescription || "";
    const finalJobDesc = jobDescription || jobdescription || "";

    const resumePdfSchema = z.object({
        html: z.string().describe("The HTML content of the resume which can be converted to PDF using puppeteer")
    });

    const prompt = `Generate resume for a candidate with the following details:
Resume: ${resume || "Not provided"}
Self Description: ${finalSelfDesc || "Not provided"}
Job Description: ${finalJobDesc}

The response should be a JSON object with a single field "html" which contains the HTML content of the resume which can be converted to PDF using any library like puppeteer.
The resume should be tailored for the given job description and should highlight the candidate's strengths and relevant experience. The HTML content should be well-formatted and structured, making it easy to read and visually appealing.
The content of resume should not sound like it's generated by AI and should be as close as possible to a real human-written resume.
You can highlight the content using subtle colors or different font styles but the overall design should be clean, modern and professional.
The content should be ATS friendly, i.e. it should be easily parsable by ATS systems without losing important information.
The resume should not be so lengthy, it should ideally be 1-2 pages long when converted to PDF. Focus on quality rather than quantity.`;

    const schema = z.toJSONSchema(resumePdfSchema);
    const response = await callGeminiWithRetry(prompt, schema);

    const jsonContent = JSON.parse(response.text);
    const pdfBuffer = await generatePdfFromHtml(jsonContent.html);

    return pdfBuffer;
}

module.exports = {
    genrateinterviewreport,
    generateResumePdf
};
