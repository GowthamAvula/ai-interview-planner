import React, { useState, useRef } from 'react';
import "../styles/home.scss";
import { useInterview } from '../hooks/useInterview.js';
import { useAuth } from '../../auth/hooks/use.Auth.js';
import { useNavigate } from 'react-router-dom';

const Home = () => {
    const { loading, generateReport, reports } = useInterview();
    const { user, handlelogout } = useAuth();
    const [jobDescription, setJobDescription] = useState("");
    const [selfDescription, setSelfDescription] = useState("");
    const [resumeFile, setResumeFile] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState("");
    const resumeInputRef = useRef(null);

    const navigate = useNavigate();

    const formatFileSize = (bytes) => {
        if (!bytes || bytes === 0) return "0 B";
        const k = 1024;
        const sizes = ["B", "KB", "MB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
    };

    const processSelectedFile = (file) => {
        if (!file) return;

        // 5MB limit
        if (file.size > 5 * 1024 * 1024) {
            setError(`File is too large (${formatFileSize(file.size)}). Maximum allowed size is 5MB.`);
            return;
        }

        const validExtensions = [".pdf", ".docx", ".doc", ".txt"];
        const lowerName = file.name.toLowerCase();
        const hasValidExt = validExtensions.some(ext => lowerName.endsWith(ext));

        if (!hasValidExt) {
            setError("Please upload a PDF (.pdf) or Word document (.docx).");
            return;
        }

        setError("");
        setResumeFile(file);
    };

    const handleFileInputChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            processSelectedFile(file);
        }
        // Reset input value so re-selecting the same file triggers onChange
        e.target.value = "";
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const file = e.dataTransfer.files?.[0];
        if (file) {
            processSelectedFile(file);
        }
    };

    const handleRemoveFile = (e) => {
        e.stopPropagation();
        setResumeFile(null);
        if (resumeInputRef.current) {
            resumeInputRef.current.value = "";
        }
    };

    const handleLogoutClick = async () => {
        try {
            await handlelogout();
            navigate('/login');
        } catch (err) {
            console.error("Logout error:", err);
            navigate('/login');
        }
    };

    const handleGenerateReport = async () => {
        setError("");

        if (!jobDescription.trim()) {
            setError("Please provide the target job description.");
            return;
        }

        if (!resumeFile && !selfDescription.trim()) {
            setError("Please upload your resume (PDF or DOCX) or provide a self-description.");
            return;
        }

        try {
            const data = await generateReport({ jobDescription, selfDescription, resumeFile });
            if (data?._id) {
                navigate(`/interview/${data._id}`);
            } else {
                setError("Could not generate interview report. Please try again.");
            }
        } catch (err) {
            console.error("Generate report error:", err);
            const msg = err.response?.data?.message || err.message || "Failed to generate report. Please try again.";
            setError(msg);
        }
    };

    if (loading) {
        return (
            <main className='loading-screen'>
                <h1>Analyzing profile & generating interview strategy...</h1>
            </main>
        );
    }

    return (
        <div className='home-page'>

            {/* Top Navigation Bar */}
            <div className='top-bar'>
                <div className='brand'>
                    <span>InterviewAI</span><span className='brand-dot'>.</span>
                </div>
                <div className='user-info'>
                    <span className='username'>Signed in as <strong>{user?.username || user?.email || 'User'}</strong></span>
                    <button onClick={handleLogoutClick} className='logout-btn'>Logout</button>
                </div>
            </div>

            {/* Page Header */}
            <header className='page-header'>
                <h1>Create Your Custom <span className='highlight'>Interview Plan</span></h1>
                <p>Let our AI analyze the job requirements and your unique profile to build a winning strategy.</p>
            </header>

            {/* Error Banner */}
            {error && (
                <div className='error-banner'>
                    {error}
                </div>
            )}

            {/* Main Card */}
            <div className='interview-card'>
                <div className='interview-card__body'>

                    {/* Left Panel - Job Description */}
                    <div className='panel panel--left'>
                        <div className='panel__header'>
                            <span className='panel__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>
                            </span>
                            <h2>Target Job Description</h2>
                            <span className='badge badge--required'>Required</span>
                        </div>
                        <textarea
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                            className='panel__textarea'
                            placeholder={`Paste the full job description here...\ne.g. 'Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design...'`}
                            maxLength={5000}
                        />
                        <div className='char-counter'>{jobDescription.length} / 5000 chars</div>
                    </div>

                    {/* Vertical Divider */}
                    <div className='panel-divider' />

                    {/* Right Panel - Profile */}
                    <div className='panel panel--right'>
                        <div className='panel__header'>
                            <span className='panel__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" r="4" /></svg>
                            </span>
                            <h2>Your Profile</h2>
                        </div>

                        {/* Upload Resume */}
                        <div className='upload-section'>
                            <label className='section-label'>
                                Upload Resume
                                <span className='badge badge--best'>Best Results</span>
                            </label>

                            {/* Hidden actual file input */}
                            <input
                                ref={resumeInputRef}
                                onChange={handleFileInputChange}
                                type='file'
                                id='resume-upload-input'
                                name='resume'
                                accept='.pdf,.docx,.doc,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
                                style={{ display: 'none' }}
                            />

                            {/* Interactive Dropzone */}
                            <div
                                className={`dropzone ${isDragging ? 'dropzone--dragging' : ''} ${resumeFile ? 'dropzone--selected' : ''}`}
                                onClick={() => resumeInputRef.current?.click()}
                                onDragOver={handleDragOver}
                                onDragEnter={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') resumeInputRef.current?.click(); }}
                            >
                                <span className='dropzone__icon'>
                                    {resumeFile ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><polyline points="9 15 11 17 15 13"></polyline></svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" /></svg>
                                    )}
                                </span>

                                <p className='dropzone__title'>
                                    {resumeFile ? resumeFile.name : (isDragging ? "Drop your resume here" : "Click to upload or drag & drop")}
                                </p>

                                <p className='dropzone__subtitle'>
                                    {resumeFile
                                        ? `${formatFileSize(resumeFile.size)} • Click to change file`
                                        : "PDF or DOCX (Max 5MB)"}
                                </p>

                                {resumeFile && (
                                    <button
                                        type="button"
                                        className="dropzone__remove-btn"
                                        onClick={handleRemoveFile}
                                    >
                                        Remove file
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* OR Divider */}
                        <div className='or-divider'><span>OR</span></div>

                        {/* Quick Self-Description */}
                        <div className='self-description'>
                            <label className='section-label' htmlFor='selfDescription'>Quick Self-Description</label>
                            <textarea
                                value={selfDescription}
                                onChange={(e) => setSelfDescription(e.target.value)}
                                id='selfDescription'
                                name='selfDescription'
                                className='panel__textarea panel__textarea--short'
                                placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
                            />
                        </div>

                        {/* Info Box */}
                        <div className='info-box'>
                            <span className='info-box__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" stroke="#1a1f27" strokeWidth="2" /><line x1="12" y1="16" x2="12.01" y2="16" stroke="#1a1f27" strokeWidth="2" /></svg>
                            </span>
                            <p>Either a <strong>Resume</strong> or a <strong>Self Description</strong> is required to generate a personalized plan.</p>
                        </div>
                    </div>
                </div>

                {/* Card Footer */}
                <div className='interview-card__footer'>
                    <span className='footer-info'>AI-Powered Strategy Generation &bull; Approx 30s</span>
                    <button
                        onClick={handleGenerateReport}
                        className='generate-btn'>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" /></svg>
                        Generate My Interview Strategy
                    </button>
                </div>
            </div>

            {/* Recent Reports List */}
            {reports && reports.length > 0 && (
                <section className='recent-reports'>
                    <h2>My Recent Interview Plans</h2>
                    <ul className='reports-list'>
                        {reports.map(rep => {
                            const score = rep.matchscore ?? rep.matchScore ?? 0;
                            const title = rep.title || rep.tittle || 'Untitled Position';
                            return (
                                <li key={rep._id} className='report-item' onClick={() => navigate(`/interview/${rep._id}`)}>
                                    <h3>{title}</h3>
                                    <p className='report-meta'>Generated on {new Date(rep.createdAt).toLocaleDateString()}</p>
                                    <p className={`match-score ${score >= 80 ? 'score--high' : score >= 60 ? 'score--mid' : 'score--low'}`}>
                                        Match Score: {score}%
                                    </p>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            )}

            {/* Page Footer */}
            <footer className='page-footer'>
                <a href='#'>Privacy Policy</a>
                <a href='#'>Terms of Service</a>
                <a href='#'>Help Center</a>
            </footer>
        </div>
    );
};

export default Home;
