import { spawn } from "child_process";
import path from "path";

const PYTHON_DIR = path.join(process.cwd(), "python");
const PYTHON_EXECUTABLE = "python3.11"; // Use the same Python version as the sandbox

export interface PhenotypingFeatures {
  area_foliar_pixels: number;
  perimetro: number;
  compacidade: number;
  largura: number;
  altura: number;
  aspect_ratio: number;
  area_convexa: number;
  solidez: number;
  centro_massa_x: number;
  centro_massa_y: number;
  mean_R: number;
  mean_G: number;
  mean_B: number;
  std_R: number;
  std_G: number;
  std_B: number;
  excess_green_index: number;
  vari_index: number;
  sobel_mean: number;
  laplacian_variance: number;
  area_afetada_pixels: number;
  porcentagem_area_saudavel: number;
  porcentagem_area_afetada: number;
  element_count: number;
  [key: string]: number; // For hu_moments and other dynamic keys
}

export interface ProcessImageResult {
  success: boolean;
  features?: PhenotypingFeatures;
  ai_report?: string;
  error?: string;
}

/**
 * Execute Python script to process a single image
 * @param imagePath - Absolute path to the image file
 * @param generateReport - Whether to generate AI report
 * @returns Processing results with features and optional AI report
 */
export interface FeatureSelection {
  morphological?: boolean;
  color?: boolean;
  texture?: boolean;
  health?: boolean;
  elementCount?: boolean;
}

export async function processSingleImage(
  imagePath: string,
  generateReport: boolean = true,
  features?: FeatureSelection
): Promise<ProcessImageResult> {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(PYTHON_DIR, "process_image.py");
    const args = [scriptPath, imagePath];
    
    if (generateReport) {
      args.push("--report");
    }
    
    // Add feature selection as JSON argument
    if (features) {
      args.push(JSON.stringify(features));
    }

    const pythonProcess = spawn(PYTHON_EXECUTABLE, args, {
      cwd: PYTHON_DIR,
      env: {
        ...process.env,
        PYTHONPATH: PYTHON_DIR,
      },
    });

    let stdout = "";
    let stderr = "";

    pythonProcess.stdout.on("data", (data) => {
      stdout += data.toString();
    });

    pythonProcess.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    pythonProcess.on("close", (code) => {
      if (code !== 0) {
        console.error("[Python] Process exited with code", code);
        console.error("[Python] stderr:", stderr);
        reject(new Error(`Python process failed: ${stderr}`));
        return;
      }

      try {
        const result = JSON.parse(stdout) as ProcessImageResult;
        resolve(result);
      } catch (error) {
        console.error("[Python] Failed to parse output:", stdout);
        reject(new Error(`Failed to parse Python output: ${error}`));
      }
    });

    pythonProcess.on("error", (error) => {
      console.error("[Python] Failed to start process:", error);
      reject(error);
    });
  });
}
