import type { SnapshotExportPayload } from "./types";

function escapeCsv(value: unknown) {
  const text = value == null ? "" : String(value);
  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function row(values: unknown[]) {
  return values.map(escapeCsv).join(",");
}

export function buildSnapshotCsv(snapshot: SnapshotExportPayload) {
  const rows: string[] = [row(["Section", "Name", "Description", "Amount", "Points", "Stories"]), row(["Project", snapshot.project.name, snapshot.project.description ?? "", "", "", snapshot.stories.length])];

  for (const scenario of snapshot.scenarios) {
    rows.push(row([
      "Scenario",
      `Scenario ${scenario.key} - ${scenario.label}`,
      `${scenario.estimate.totalPoints} points; base ${scenario.estimate.baseAmount}; cost lines ${scenario.estimate.costLinesTotal}; contingency ${scenario.estimate.contingencyAmount}`,
      scenario.estimate.totalAmount,
      scenario.estimate.totalPoints,
      scenario.storyCount,
    ]));
  }

  for (const line of snapshot.costLines) {
    rows.push(row(["Cost Line", line.label, line.notes ?? line.type, line.amount, "", ""]));
  }

  for (const story of snapshot.stories) {
    rows.push(row([
      "Story",
      story.title,
      `${story.userStory} | ${story.businessValue} | ${story.category} | ${story.risk}`,
      "",
      story.points,
      "",
    ]));
  }

  const csv = rows.join("\n");
  const forbidden = ["hourly rate", "rate,", "hours,", "internal", "overhead"];
  const found = forbidden.filter((token) => csv.toLowerCase().includes(token));
  if (found.length > 0) {
    throw new Error(`Client-safe CSV contained forbidden export tokens: ${found.join(", ")}`);
  }
  return csv;
}

export function downloadCsv(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
