"use client";
import { useState } from "react";
import type { ResumeData } from "@/types/resume";

export default function Page() {
  const [resume] = useState<ResumeData>({
    personalInfo: { name: "John Doe", email: "john@example.com", location: "Toronto, ON" },
    summary: "Motivated professional ready to contribute and grow.",
    experience: [
      {
        role: "UI/UX Designer",
        company: "HRXConnect",
        startDate: "Jan 2025",
        endDate: "Apr 2025",
        description: "Improved task flows\nRan usability tests\nBuilt design systems",
      },
    ],
    skills: ["React", "Next.js", "Tailwind", "Figma"],
  });

  const downloadDocx = async () => {
    const res = await fetch("/api/generate-docx", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(resume),
    });

    if (!res.ok) {
      alert("Error generating DOCX");
      return;
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Resume_${resume.personalInfo.name}.docx`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main style={{ padding: 40, fontFamily: "sans-serif" }}>
      <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 20 }}>Resume Builder</h1>
      <p style={{ marginBottom: 20 }}>
        Click below to generate your resume and download it as a DOCX file.
      </p>
      <button
        onClick={downloadDocx}
        style={{
          backgroundColor: "black",
          color: "white",
          padding: "10px 20px",
          borderRadius: 6,
          cursor: "pointer",
          border: "none",
          fontSize: 16,
        }}
      >
        Download DOCX
      </button>
    </main>
  );
}
