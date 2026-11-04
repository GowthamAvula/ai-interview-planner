import { getAllInterviewReports, generateInterviewReport, getInterviewReportById, generateResumePdf } from "../services/interview.api";
import { useContext, useEffect } from "react";
import { InterviewContext } from "../interview.context";
import { useParams } from "react-router-dom";

export const useInterview = () => {
    const context = useContext(InterviewContext);
    const { interviewId } = useParams();

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider");
    }

    const { loading, setLoading, report, setReport, reports, setReports } = context;

    const generateReport = async ({ jobDescription, selfDescription, resumeFile }) => {
        setLoading(true);
        try {
            const response = await generateInterviewReport({ jobDescription, selfDescription, resumeFile });
            if (response?.interviewreport) {
                setReport(response.interviewreport);
                return response.interviewreport;
            }
            return null;
        } finally {
            setLoading(false);
        }
    };

    const getReportById = async (id) => {
        const targetId = id || interviewId;
        if (!targetId) return null;

        setLoading(true);
        try {
            const response = await getInterviewReportById(targetId);
            if (response?.interviewReport) {
                setReport(response.interviewReport);
                return response.interviewReport;
            }
            return null;
        } finally {
            setLoading(false);
        }
    };

    const getReports = async () => {
        setLoading(true);
        try {
            const response = await getAllInterviewReports();
            if (response?.interviewReports) {
                setReports(response.interviewReports);
                return response.interviewReports;
            }
            return [];
        } finally {
            setLoading(false);
        }
    };

    const getResumePdf = async (reportId) => {
        const targetId = reportId || interviewId;
        if (!targetId) return;

        setLoading(true);
        try {
            const blobData = await generateResumePdf({ interviewReportId: targetId });
            const url = window.URL.createObjectURL(new Blob([blobData], { type: "application/pdf" }));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `resume_${targetId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Failed to download resume PDF:", error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (interviewId) {
            getReportById(interviewId);
        } else {
            getReports();
        }
    }, [interviewId]);

    return {
        loading,
        report,
        reports,
        generateReport,
        getReportById,
        getReports,
        getResumePdf
    };
};
