import { eq, desc } from "drizzle-orm";
import { analyses, images, results, InsertAnalysis, InsertImage, InsertResult } from "../drizzle/schema";
import { getDb } from "./db";

/**
 * Create a new analysis record
 */
export async function createAnalysis(data: InsertAnalysis) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const [analysis] = await db.insert(analyses).values(data).$returningId();
  return analysis.id;
}

/**
 * Update analysis status
 */
export async function updateAnalysisStatus(
  analysisId: number,
  status: "processing" | "completed" | "failed",
  completedAt?: Date
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(analyses)
    .set({ status, completedAt })
    .where(eq(analyses.id, analysisId));
}

/**
 * Create image record
 */
export async function createImage(data: InsertImage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const [image] = await db.insert(images).values(data).$returningId();
  return image.id;
}

/**
 * Create result record
 */
export async function createResult(data: InsertResult) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const [result] = await db.insert(results).values(data).$returningId();
  return result.id;
}

/**
 * Get user's analyses with pagination
 */
export async function getUserAnalyses(userId: number, limit: number = 20, offset: number = 0) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(analyses)
    .where(eq(analyses.userId, userId))
    .orderBy(desc(analyses.createdAt))
    .limit(limit)
    .offset(offset);
}

/**
 * Get analysis details with images and results
 */
export async function getAnalysisDetails(analysisId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Get analysis
  const [analysis] = await db
    .select()
    .from(analyses)
    .where(eq(analyses.id, analysisId))
    .limit(1);

  if (!analysis || analysis.userId !== userId) {
    return null;
  }

  // Get images
  const analysisImages = await db
    .select()
    .from(images)
    .where(eq(images.analysisId, analysisId));

  // Get results
  const analysisResults = await db
    .select()
    .from(results)
    .where(eq(results.analysisId, analysisId));

  return {
    analysis,
    images: analysisImages,
    results: analysisResults,
  };
}
