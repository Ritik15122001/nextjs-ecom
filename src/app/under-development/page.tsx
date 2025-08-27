"use client"; // Needed in Next.js App Router for onClick to work

import { Construction, Clock, Home } from "lucide-react";

export default function App() {
    const handleBackToHome = () => {
        window.location.href = "/";
    };

    return (
        <div className="under-development-container">
            <div className="under-development-card">
                <div className="under-development-header">
                    <div className="icon-container">
                        <Construction className="construction-icon" />
                    </div>
                    <h1 className="page-title">Under Development</h1>
                </div>
                <div className="under-development-content">
                    <p className="description">
                        This page is currently being built. Please check back soon for updates.
                    </p>

                    <div className="status-container">
                        <Clock className="clock-icon" />
                        <span className="coming-soon-badge">
                            Coming Soon
                        </span>
                    </div>

                    <div className="footer-message">
                        We're working hard to bring you something amazing!
                    </div>

                    <div className="button-container">
                        <button
                            onClick={handleBackToHome}
                            className="back-home-button"
                        >
                            <Home className="button-icon" />
                            Back to Home
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
