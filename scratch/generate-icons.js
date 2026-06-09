const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const inputPath = path.join(__dirname, '..', 'public', 'icon-512x512.png');
const outputPath = path.join(__dirname, '..', 'public', 'icon-192x192.png');

if (!fs.existsSync(inputPath)) {
  console.error(`Input file not found at: ${inputPath}`);
  process.exit(1);
}

console.log(`Resizing ${inputPath} to 192x192...`);

sharp(inputPath)
  .resize(192, 192)
  .toFile(outputPath)
  .then(() => {
    console.log(`Success! Icon created at: ${outputPath}`);
  })
  .catch((err) => {
    console.error('Error resizing icon:', err);
    process.exit(1);
  });
