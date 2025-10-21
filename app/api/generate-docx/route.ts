import { NextRequest, NextResponse } from "next/server";
import {
  Document, Packer, Paragraph, TextRun,
  HeadingLevel, AlignmentType
} from "docx";
import type { ResumeData } from "@/types/resume";

export const runtime = "nodejs"; // ensures Node runtime for Buffer

export async function POST(request: NextRequest) {
  try {
    const resume: ResumeData = await request.json();

    const divider = () => new Paragraph({ text: "" });

    const header: Paragraph[] = [
      new Paragraph({
        text: resume.personalInfo?.name || "Unnamed",
        heading: HeadingLevel.TITLE,
        alignment: AlignmentType.CENTER,
      }),
      ...(resume.personalInfo?.title
        ? [new Paragraph({
            text: resume.personalInfo.title,
            heading: HeadingLevel.HEADING_3,
            alignment: AlignmentType.CENTER,
          })]
        : []),
      new Paragraph({
        text: [resume.personalInfo?.email, resume.personalInfo?.phone, resume.personalInfo?.location]
          .filter(Boolean).join(" | "),
        alignment: AlignmentType.CENTER,
      }),
      divider(),
    ];

    const summary: Paragraph[] = resume.summary
      ? [
          new Paragraph({ text: "Summary", heading: HeadingLevel.HEADING_1 }),
          new Paragraph({ text: resume.summary }),
          divider(),
        ]
      : [];

    const experience: Paragraph[] = (resume.experience || []).length
      ? [
          new Paragraph({ text: "Experience", heading: HeadingLevel.HEADING_1 }),
          ...resume.experience!.flatMap(exp => [
            new Paragraph({
              children: [
                new TextRun({ text: exp.role || "", bold: true }),
                new TextRun({ text: exp.company ? ` | ${exp.company}` : "", italics: true }),
              ],
            }),
            ...(exp.startDate || exp.endDate
              ? [new Paragraph({
                  text: `${exp.startDate || ""}${exp.startDate && exp.endDate ? " - " : ""}${exp.endDate || ""}`,
                })]
              : []),
            ...((exp.description || "").split("\n")
                .filter(Boolean)
                .map(line => new Paragraph({ text: line, bullet: { level: 0 } }))),
            divider(),
          ]),
        ]
      : [];

    const education: Paragraph[] = (resume.education || []).length
      ? [
          new Paragraph({ text: "Education", heading: HeadingLevel.HEADING_1 }),
          ...resume.education!.flatMap(e => [
            new Paragraph({
              children: [
                new TextRun({ text: e.school, bold: true }),
                new TextRun({ text: e.degree ? ` | ${e.degree}` : "", italics: true }),
              ],
            }),
            ...(e.dates ? [new Paragraph({ text: e.dates })] : []),
            ...(e.details
              ? e.details.split("\n").map(d => new Paragraph({ text: d, bullet: { level: 0 } }))
              : []),
            divider(),
          ]),
        ]
      : [];

    const skills: Paragraph[] = (resume.skills || []).length
      ? [
          new Paragraph({ text: "Skills", heading: HeadingLevel.HEADING_1 }),
          new Paragraph({ text: resume.skills!.join(" • ") }),
          divider(),
        ]
      : [];

    const projects: Paragraph[] = (resume.projects || []).length
      ? [
          new Paragraph({ text: "Projects", heading: HeadingLevel.HEADING_1 }),
          ...resume.projects!.flatMap(p => [
            new Paragraph({ children: [new TextRun({ text: p.name, bold: true })] }),
            ...(p.details
              ? p.details.split("\n").map(d => new Paragraph({ text: d, bullet: { level: 0 } }))
              : []),
            divider(),
          ]),
        ]
      : [];

    const doc = new Document({
      sections: [{ children: [
        ...header,
        ...summary,
        ...experience,
        ...education,
        ...skills,
        ...projects,
      ]}],
    });

    const buffer = await Packer.toBuffer(doc);

    return new NextResponse(buffer as any, {

      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition":
          `attachment; filename="Resume_${(resume.personalInfo?.name || "MyResume").replace(/\s+/g,"_")}.docx"`,
      },
    });
  } catch (e) {
    console.error("DOCX generation failed:", e);
    return new NextResponse("Failed to generate document", { status: 500 });
  }
}
