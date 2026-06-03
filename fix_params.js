const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const files = execSync('find app -type f -name "*.ts" -o -name "*.tsx"').toString().split('\n').filter(Boolean);

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;

  // Fix API routes
  if (content.includes('type Params = { params: Promise<{')) {
    content = content.replace(/type Params = { params: Promise<([^>]+)> }/g, 'type Params = { params: $1 }');
    changed = true;
  }
  if (content.includes('await params')) {
    content = content.replace(/const ({[^}]+}) = await params/g, 'const $1 = params');
    changed = true;
  }

  // Fix Pages
  if (content.includes('params: Promise<{')) {
    content = content.replace(/params: Promise<([^>]+)>/g, 'params: $1');
    changed = true;
  }
  if (content.includes('use(params)')) {
    content = content.replace(/const ({[^}]+}) = use\(params\)/g, 'const $1 = params');
    
    // remove use from react imports if it was removed here
    // this is a naive removal, but sufficient for this context
    if (!content.includes('use(')) {
        content = content.replace(/, use /g, ' ').replace(/use, /g, '').replace(/\{ use \}/g, '');
    }
    changed = true;
  }
  
  if (changed) {
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Fixed ${file}`);
  }
}
