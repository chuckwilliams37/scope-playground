import { spawn } from "node:child_process";
import lighthouse from "lighthouse";
import { chromium } from "@playwright/test";
import * as chromeLauncher from "chrome-launcher";

const targetUrl = process.env.LIGHTHOUSE_URL ?? "http://127.0.0.1:3102/projects";
const startCommand = process.env.LIGHTHOUSE_START_COMMAND;
const thresholds = {
  performance: Number(process.env.LH_PERFORMANCE ?? 0.65),
  accessibility: Number(process.env.LH_ACCESSIBILITY ?? 0.9),
  bestPractices: Number(process.env.LH_BEST_PRACTICES ?? 0.85),
  seo: Number(process.env.LH_SEO ?? 0.8),
  fcpMs: Number(process.env.LH_FCP_MS ?? 2500),
  ttiMs: Number(process.env.LH_TTI_MS ?? 3000),
};

async function isUrlAlive(url) {
  try {
    const response = await fetch(url, { redirect: "manual" });
    return response.status < 500;
  } catch {
    return false;
  }
}

async function waitForUrl(url, timeoutMs = 30000) {
  const started = Date.now();
  let lastError;
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(url, { redirect: "manual" });
      if (response.status < 500) return;
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Timed out waiting for ${url}: ${lastError instanceof Error ? lastError.message : "unknown"}`);
}

let server;
if (startCommand && !(await isUrlAlive(targetUrl))) {
  server = spawn(startCommand, { shell: true, stdio: "inherit", env: process.env });
  await waitForUrl(targetUrl);
}

const chrome = await chromeLauncher.launch({ chromePath: chromium.executablePath(), chromeFlags: ["--headless=new", "--no-sandbox"] });
try {
  const result = await lighthouse(targetUrl, {
    port: chrome.port,
    output: "json",
    logLevel: "error",
    onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
  });

  if (!result?.lhr) throw new Error("Lighthouse did not return a report");
  const { categories, audits } = result.lhr;
  const scores = {
    performance: categories.performance.score ?? 0,
    accessibility: categories.accessibility.score ?? 0,
    bestPractices: categories["best-practices"].score ?? 0,
    seo: categories.seo.score ?? 0,
    fcpMs: audits["first-contentful-paint"].numericValue ?? Number.POSITIVE_INFINITY,
    ttiMs: audits.interactive?.numericValue ?? Number.POSITIVE_INFINITY,
  };

  console.log(JSON.stringify({ url: targetUrl, scores, thresholds }, null, 2));

  const failures = [];
  if (scores.performance < thresholds.performance) failures.push(`performance ${scores.performance} < ${thresholds.performance}`);
  if (scores.accessibility < thresholds.accessibility) failures.push(`accessibility ${scores.accessibility} < ${thresholds.accessibility}`);
  if (scores.bestPractices < thresholds.bestPractices) failures.push(`best-practices ${scores.bestPractices} < ${thresholds.bestPractices}`);
  if (scores.seo < thresholds.seo) failures.push(`seo ${scores.seo} < ${thresholds.seo}`);
  if (scores.fcpMs > thresholds.fcpMs) failures.push(`FCP ${Math.round(scores.fcpMs)}ms > ${thresholds.fcpMs}ms`);
  if (scores.ttiMs > thresholds.ttiMs) failures.push(`TTI ${Math.round(scores.ttiMs)}ms > ${thresholds.ttiMs}ms`);

  if (failures.length) {
    console.error(`Lighthouse budget failed: ${failures.join("; ")}`);
    process.exitCode = 1;
  }
} finally {
  await chrome.kill();
  if (server) server.kill("SIGTERM");
}
