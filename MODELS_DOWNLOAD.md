# Downloading face-api.js Models

The emotion detection requires face-api.js models to be downloaded. Here are multiple ways to get them:

## Option 1: Automated Script (Recommended)

Run the download script:

```bash
npm run download-models
```

The script will try GitHub URLs first, then fallback to CDN if needed.

## Option 2: Manual Download from GitHub

1. Visit: https://github.com/justadudewhohacks/face-api.js-models/tree/master/weights

2. Download these files (click each file, then click "Raw" button to download):
   - `tiny_face_detector_model-weights_manifest.json`
   - `tiny_face_detector_model-shard1`
   - `face_landmark_68_model-weights_manifest.json`
   - `face_landmark_68_model-shard1`
   - `face_recognition_model-weights_manifest.json`
   - `face_recognition_model-shard1`
   - `face_recognition_model-shard2`
   - `face_expression_model-weights_manifest.json`
   - `face_expression_model-shard1`

3. Create the directory:
   ```bash
   mkdir -p public/models
   ```

4. Place all downloaded files in `public/models/` directory

## Option 3: Using Git (if you have git installed)

```bash
# Clone just the weights directory
mkdir -p public/models
cd public/models
git init
git remote add origin https://github.com/justadudewhohacks/face-api.js-models.git
git config core.sparseCheckout true
echo "weights/*" >> .git/info/sparse-checkout
git pull origin master
mv weights/* .
rm -rf weights .git
cd ../..
```

## Option 4: Direct Download Links

You can download each file directly:

**Tiny Face Detector:**
- https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/tiny_face_detector_model-weights_manifest.json
- https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/tiny_face_detector_model-shard1

**Face Landmark 68:**
- https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/face_landmark_68_model-weights_manifest.json
- https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/face_landmark_68_model-shard1

**Face Recognition:**
- https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/face_recognition_model-weights_manifest.json
- https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/face_recognition_model-shard1
- https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/face_recognition_model-shard2

**Face Expression:**
- https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/face_expression_model-weights_manifest.json
- https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/face_expression_model-shard1

## Option 5: PowerShell Script (Windows)

Create a file `download-models.ps1`:

```powershell
$modelsDir = "public\models"
New-Item -ItemType Directory -Force -Path $modelsDir

$models = @(
    "tiny_face_detector_model-weights_manifest.json",
    "tiny_face_detector_model-shard1",
    "face_landmark_68_model-weights_manifest.json",
    "face_landmark_68_model-shard1",
    "face_recognition_model-weights_manifest.json",
    "face_recognition_model-shard1",
    "face_recognition_model-shard2",
    "face_expression_model-weights_manifest.json",
    "face_expression_model-shard1"
)

$baseUrl = "https://raw.githubusercontent.com/justadudewhohacks/face-api.js-models/master/weights/"

foreach ($model in $models) {
    $url = $baseUrl + $model
    $output = Join-Path $modelsDir $model
    Write-Host "Downloading $model..."
    Invoke-WebRequest -Uri $url -OutFile $output
    Write-Host "✓ Downloaded $model"
}

Write-Host "All models downloaded!"
```

Run it:
```powershell
powershell -ExecutionPolicy Bypass -File download-models.ps1
```

## Verification

After downloading, verify the files exist:

```bash
ls public/models/
```

You should see 9 files:
- 2 tiny_face_detector files
- 2 face_landmark_68 files
- 3 face_recognition files
- 2 face_expression files

## Troubleshooting

**If downloads fail:**
- Check your internet connection
- Try using a VPN if GitHub is blocked
- Use Option 2 (manual download) as fallback
- Check browser console for 404 errors when loading models

**If models don't load in browser:**
- Ensure files are in `public/models/` directory
- Check file names match exactly (case-sensitive)
- Verify files are not corrupted (re-download if needed)
- Check browser console for specific error messages

