import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { SnapshotExportPayload } from "./types";
import { money } from "./types";

export function buildSnapshotPdf(snapshot: SnapshotExportPayload) {
  const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "letter", compress: true });
  pdf.setProperties({
    title: `${snapshot.project.name} Proposal Snapshot`,
    subject: "Client-safe scope proposal",
    author: "Scope Playground",
    creator: "Scope Playground",
  });

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(20);
  pdf.text(snapshot.project.name, 40, 48);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.text(snapshot.project.description ?? "Client-safe proposal snapshot", 40, 68, { maxWidth: 520 });
  pdf.text(`Generated ${new Date(snapshot.createdAt).toLocaleDateString()} · ${snapshot.profile.name} (${snapshot.profile.model})`, 40, 86);

  autoTable(pdf, {
    startY: 110,
    head: [["Scenario", "Stories", "Points", "Base", "Costs", "Total"]],
    body: snapshot.scenarios.map((scenario) => [
      `${scenario.key} - ${scenario.label}`,
      String(scenario.storyCount),
      String(scenario.estimate.totalPoints),
      money(scenario.estimate.baseAmount),
      money(scenario.estimate.costLinesTotal),
      money(scenario.estimate.totalAmount),
    ]),
    styles: { font: "helvetica", fontSize: 8, cellPadding: 4 },
    headStyles: { fillColor: [30, 64, 175], textColor: [255, 255, 255] },
    margin: { left: 40, right: 40 },
  });

  const finalY = (pdf as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 190;
  autoTable(pdf, {
    startY: finalY + 20,
    head: [["Cost Line", "Type", "Amount", "Notes"]],
    body: snapshot.costLines.map((line) => [line.label, line.type, money(line.amount), line.notes ?? ""]),
    styles: { font: "helvetica", fontSize: 8, cellPadding: 4 },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] },
    margin: { left: 40, right: 40 },
  });

  const costY = (pdf as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? finalY + 100;
  autoTable(pdf, {
    startY: costY + 20,
    head: [["Story", "Business Value", "Risk", "Points", "Acceptance Criteria"]],
    body: snapshot.stories.map((story) => [
      story.title,
      story.businessValue,
      story.risk,
      String(story.points),
      (story.acceptanceCriteria ?? []).join("; "),
    ]),
    styles: { font: "helvetica", fontSize: 7, cellPadding: 3, overflow: "linebreak" },
    columnStyles: { 0: { cellWidth: 150 }, 4: { cellWidth: 190 } },
    headStyles: { fillColor: [30, 64, 175], textColor: [255, 255, 255] },
    margin: { left: 40, right: 40 },
    pageBreak: "auto",
  });

  return new Uint8Array(pdf.output("arraybuffer"));
}
