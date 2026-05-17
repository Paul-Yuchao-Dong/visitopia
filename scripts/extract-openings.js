/**
 * Extract title + first 300 chars of body from each article for bulk concept assignment.
 */
const fs = require('fs');
const path = require('path');

const ARTICLES_DIR = path.join(__dirname, '..', 'flipradio-articles');

function extractOpening(content) {
  // Remove frontmatter
  const bodyStart = content.indexOf('---\n', 4);
  if (bodyStart === -1) return '';
  const body = content.slice(bodyStart + 4);
  
  // Skip initial heading (often repeats title)
  const lines = body.split('\n');
  let textStart = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line && !line.startsWith('#') && !line.startsWith('![') && line.length > 10) {
      textStart = i;
      break;
    }
  }
  
  return lines.slice(textStart).join('\n').trim().slice(0, 400);
}

function main() {
  const files = fs.readdirSync(ARTICLES_DIR).filter(f => f.endsWith('.md')).sort();
  
  let output = '';
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const content = fs.readFileSync(path.join(ARTICLES_DIR, file), 'utf-8');
    const title = file.replace(/\.md$/, '');
    const opening = extractOpening(content);
    
    output += `## ${i + 1}. ${title}\n`;
    output += `> ${opening}\n\n`;
  }
  
  fs.writeFileSync(path.join(__dirname, '..', 'article-openings.md'), output);
  console.log(`Extracted openings for ${files.length} articles → article-openings.md`);
}

main();
