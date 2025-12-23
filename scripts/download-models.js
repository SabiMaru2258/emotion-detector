const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const models = [
  { name: 'tiny_face_detector_model-weights_manifest.json', url: 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/tiny_face_detector_model-weights_manifest.json' },
  { name: 'tiny_face_detector_model-shard1', url: 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/tiny_face_detector_model-shard1' },
  { name: 'face_landmark_68_model-weights_manifest.json', url: 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/face_landmark_68_model-weights_manifest.json' },
  { name: 'face_landmark_68_model-shard1', url: 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/face_landmark_68_model-shard1' },
  { name: 'face_recognition_model-weights_manifest.json', url: 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/face_recognition_model-weights_manifest.json' },
  { name: 'face_recognition_model-shard1', url: 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/face_recognition_model-shard1' },
  { name: 'face_recognition_model-shard2', url: 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/face_recognition_model-shard2' },
  { name: 'face_expression_model-weights_manifest.json', url: 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/face_expression_model-weights_manifest.json' },
  { name: 'face_expression_model-shard1', url: 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/face_expression_model-shard1' },
];

// Alternative CDN URLs (jsdelivr)
const cdnModels = [
  { name: 'tiny_face_detector_model-weights_manifest.json', url: 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/tiny_face_detector_model-weights_manifest.json' },
  { name: 'tiny_face_detector_model-shard1', url: 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/tiny_face_detector_model-shard1' },
  { name: 'face_landmark_68_model-weights_manifest.json', url: 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/face_landmark_68_model-weights_manifest.json' },
  { name: 'face_landmark_68_model-shard1', url: 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/face_landmark_68_model-shard1' },
  { name: 'face_recognition_model-weights_manifest.json', url: 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/face_recognition_model-weights_manifest.json' },
  { name: 'face_recognition_model-shard1', url: 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/face_recognition_model-shard1' },
  { name: 'face_recognition_model-shard2', url: 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/face_recognition_model-shard2' },
  { name: 'face_expression_model-weights_manifest.json', url: 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/face_expression_model-weights_manifest.json' },
  { name: 'face_expression_model-shard1', url: 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/face_expression_model-shard1' },
];

const modelsDir = path.join(__dirname, '..', 'public', 'models');

if (!fs.existsSync(modelsDir)) {
  fs.mkdirSync(modelsDir, { recursive: true });
}

function downloadFile(url, filepath) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(filepath);
    
    const request = protocol.get(url, (response) => {
      // Handle redirects
      if (response.statusCode === 301 || response.statusCode === 302 || response.statusCode === 307 || response.statusCode === 308) {
        file.close();
        fs.unlinkSync(filepath);
        return downloadFile(response.headers.location, filepath).then(resolve).catch(reject);
      }
      
      if (response.statusCode !== 200) {
        file.close();
        fs.unlinkSync(filepath);
        return reject(new Error(`HTTP ${response.statusCode}`));
      }
      
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    });
    
    request.on('error', (err) => {
      file.close();
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
      }
      reject(err);
    });
    
    file.on('error', (err) => {
      file.close();
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
      }
      reject(err);
    });
  });
}

async function downloadModels() {
  console.log('Downloading face-api.js models...');
  console.log('Trying GitHub URLs first, will fallback to CDN if needed...\n');
  
  let successCount = 0;
  const failedModels = [];
  
  // Try GitHub URLs first
  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    const filepath = path.join(modelsDir, model.name);
    
    // Skip if already exists
    if (fs.existsSync(filepath)) {
      console.log(`⏭ Skipping ${model.name} (already exists)`);
      successCount++;
      continue;
    }
    
    console.log(`Downloading ${model.name}... (${i + 1}/${models.length})`);
    try {
      await downloadFile(model.url, filepath);
      console.log(`✓ Downloaded ${model.name}`);
      successCount++;
    } catch (error) {
      console.log(`✗ GitHub failed for ${model.name}, trying CDN...`);
      failedModels.push(model);
    }
  }
  
  // Try CDN for failed models
  if (failedModels.length > 0) {
    console.log(`\nTrying CDN URLs for ${failedModels.length} failed models...\n`);
    for (const model of failedModels) {
      const cdnModel = cdnModels.find(m => m.name === model.name);
      if (!cdnModel) {
        console.error(`✗ No CDN URL found for ${model.name}`);
        continue;
      }
      
      const filepath = path.join(modelsDir, model.name);
      try {
        await downloadFile(cdnModel.url, filepath);
        console.log(`✓ Downloaded ${model.name} from CDN`);
        successCount++;
      } catch (error) {
        console.error(`✗ Failed to download ${model.name} from CDN:`, error.message);
      }
    }
  }
  
  console.log(`\n${successCount}/${models.length} models downloaded successfully.`);
  
  if (successCount < models.length) {
    console.log('\n⚠️  Some models failed to download. Please download manually:');
    console.log('1. Visit: https://github.com/justadudewhohacks/face-api.js-models/tree/master/weights');
    console.log('2. Download all model files');
    console.log('3. Place them in: public/models/');
    console.log('\nOr use the manual download guide in README.md');
  } else {
    console.log('✓ All models downloaded successfully!');
  }
}

downloadModels().catch(console.error);

