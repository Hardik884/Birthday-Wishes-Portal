import { execSync } from 'child_process';
import { copyFileSync, mkdirSync, existsSync, rmSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const distDir = 'dist-lambda';

console.log('Building Lambda package...\n');


if (existsSync(distDir)) {
  console.log('Cleaning old build...');
  rmSync(distDir, { recursive: true, force: true });
}

mkdirSync(distDir, { recursive: true });

console.log('Compiling TypeScript...');
try {
  execSync('tsc -p tsconfig.lambda.json', { stdio: 'inherit' });
} catch (error) {
  console.error('TypeScript compilation failed');
  process.exit(1);
}

console.log('Copying package files...');


const packageJson = JSON.parse(readFileSync('package.json', 'utf8'));
delete packageJson.type; 
delete packageJson.scripts; 
delete packageJson.devDependencies;
writeFileSync(join(distDir, 'package.json'), JSON.stringify(packageJson, null, 2));

copyFileSync('package-lock.json', join(distDir, 'package-lock.json'));

if (existsSync('.env')) {
  copyFileSync('.env', join(distDir, '.env'));
}

console.log('Installing production dependencies...');
try {
  execSync('npm ci --production --prefix ' + distDir, { stdio: 'inherit' });
} catch (error) {
  console.error('npm install failed');
  process.exit(1);
}

console.log('\nLambda package built successfully!');
console.log(`Package location: ${distDir}/`);
console.log('\nNext steps:');
console.log('1. cd dist-lambda');
console.log('2. Compress-Archive -Path * -DestinationPath ../lambda-package.zip (PowerShell)');
console.log('3. Upload lambda-package.zip to AWS Lambda');
