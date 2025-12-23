import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  const modelsDir = path.join(process.cwd(), 'public', 'models');
  const requiredModels = [
    'tiny_face_detector_model-weights_manifest.json',
    'tiny_face_detector_model-shard1',
    'face_landmark_68_model-weights_manifest.json',
    'face_landmark_68_model-shard1',
    'face_recognition_model-weights_manifest.json',
    'face_recognition_model-shard1',
    'face_recognition_model-shard2',
    'face_expression_model-weights_manifest.json',
    'face_expression_model-shard1',
  ];

  const results: Record<string, { exists: boolean; size: number }> = {};

  for (const model of requiredModels) {
    const filePath = path.join(modelsDir, model);
    const exists = fs.existsSync(filePath);
    const stats = exists ? fs.statSync(filePath) : null;
    results[model] = {
      exists,
      size: stats?.size || 0,
    };
  }

  const allExist = Object.values(results).every((r) => r.exists && r.size > 0);

  return NextResponse.json({
    allModelsExist: allExist,
    models: results,
    modelsPath: '/models',
  });
}

