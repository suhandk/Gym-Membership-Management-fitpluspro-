import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildPlainSampleData } from './sampleData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outputPath = path.join(__dirname, 'sample-data.json');

fs.writeFileSync(outputPath, JSON.stringify(buildPlainSampleData(), null, 2));
console.log(`Sample JSON data written to ${outputPath}`);
