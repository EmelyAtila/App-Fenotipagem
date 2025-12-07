import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { storagePut } from "./storage";
import { processSingleImage } from "./python";
import {
  createAnalysis,
  createImage,
  createResult,
  updateAnalysisStatus,
  getUserAnalyses,
  getAnalysisDetails,
} from "./phenotyping-db";
import { nanoid } from "nanoid";
import path from "path";
import fs from "fs/promises";
import os from "os";

export const phenotypingRouter = router({
  /**
   * Upload and process a single image
   */
  processImage: protectedProcedure
    .input(
      z.object({
        filename: z.string(),
        fileData: z.string(), // Base64 encoded image data
        generateReport: z.boolean().default(true),
        features: z.object({
          morphological: z.boolean().default(true),
          color: z.boolean().default(true),
          texture: z.boolean().default(true),
          health: z.boolean().default(true),
          elementCount: z.boolean().default(true),
        }).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { filename, fileData, generateReport, features } = input;
      const userId = ctx.user.id;

      // Create analysis record
      const analysisId = await createAnalysis({
        userId,
        type: "individual",
        status: "processing",
      });

      try {
        // Decode base64 and save to temporary file
        const buffer = Buffer.from(fileData, "base64");
        const tempDir = os.tmpdir();
        const tempFilePath = path.join(tempDir, `${nanoid()}-${filename}`);
        await fs.writeFile(tempFilePath, buffer);

        // Upload to S3
        const s3Key = `phenotyping/${userId}/${nanoid()}-${filename}`;
        const { url: s3Url } = await storagePut(s3Key, buffer, "image/jpeg");

        // Create image record
        const imageId = await createImage({
          analysisId,
          filename,
          s3Key,
          s3Url,
        });

        // Process image with Python
        const result = await processSingleImage(tempFilePath, generateReport, features);

        // Clean up temp file
        await fs.unlink(tempFilePath);

        if (!result.success) {
          throw new Error(result.error || "Processing failed");
        }

        // Store results
        await createResult({
          analysisId,
          imageId,
          features: JSON.stringify(result.features),
          aiReport: result.ai_report || null,
          elementCount: result.features?.element_count || null,
        });

        // Update analysis status
        await updateAnalysisStatus(analysisId, "completed", new Date());

        return {
          success: true,
          analysisId,
          features: result.features,
          aiReport: result.ai_report,
        };
      } catch (error) {
        // Update analysis status to failed
        await updateAnalysisStatus(analysisId, "failed", new Date());
        throw error;
      }
    }),

  /**
   * Get user's analysis history
   */
  getHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const analyses = await getUserAnalyses(ctx.user.id, input.limit, input.offset);
      return analyses;
    }),

  /**
   * Get details of a specific analysis
   */
  getAnalysis: protectedProcedure
    .input(z.object({ analysisId: z.number() }))
    .query(async ({ ctx, input }) => {
      const details = await getAnalysisDetails(input.analysisId, ctx.user.id);
      
      if (!details) {
        throw new Error("Analysis not found");
      }

      // Parse features JSON
      const parsedResults = details.results.map((result) => ({
        ...result,
        features: JSON.parse(result.features),
      }));

      return {
        ...details,
        results: parsedResults,
      };
    }),
});
