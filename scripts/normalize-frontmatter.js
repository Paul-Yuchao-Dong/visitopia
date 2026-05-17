/**
 * Normalize flipradio article frontmatter:
 * - Unify date: captured_at + downloaded → date (YYYY-MM-DD)
 * - Add source: flipradio
 * - Add tags: [] (for future use)
 * - Add type: article
 * - Remove old captured_at / downloaded fields
 */
const fs = require('fs');
const path = require('path');

const ARTICLES_DIR = path.join(__dirname, '..', 'flipradio-articles');

function normalizeFrontmatter(content) {
  // Match YAML frontmatter between --- delimiters
  const fmMatch = content.match(/^---\n([\s\S]*?)\n---/);
  if (!fmMatch) {
    console.warn('  No frontmatter found, skipping');
    return content;
  }

  const frontmatter = fmMatch[1];
  const rest = content.slice(fmMatch[0].length);

  // Extract existing fields
  const urlMatch = frontmatter.match(/^url:\s*(.+)$/m);
  const titleMatch = frontmatter.match(/^title:\s*(.+)$/m);
  const capturedMatch = frontmatter.match(/^captured_at:\s*(.+)$/m);
  const downloadedMatch = frontmatter.match(/^downloaded:\s*(.+)$/m);

  const url = urlMatch ? urlMatch[1].trim() : '';
  const title = titleMatch ? titleMatch[1].trim() : '';

  // Extract date from either captured_at (ISO) or downloaded (date-only)
  let date = '';
  if (capturedMatch) {
    const raw = capturedMatch[1].trim().replace(/"/g, '');
    date = raw.slice(0, 10); // YYYY-MM-DD from ISO
  } else if (downloadedMatch) {
    date = downloadedMatch[1].trim();
  }

  // Build normalized frontmatter
  const newFm = [
    '---',
    `url: ${url}`,
    `title: ${title}`,
    `date: ${date}`,
    'source: flipradio',
    'tags: []',
    'type: article',
    '---',
  ].join('\n');

  return newFm + rest;
}

function main() {
  const files = fs.readdirSync(ARTICLES_DIR).filter(f => f.endsWith('.md'));
  console.log(`Found ${files.length} markdown files\n`);

  let updated = 0;
  let skipped = 0;

  for (const file of files) {
    const filePath = path.join(ARTICLES_DIR, file);
    const original = fs.readFileSync(filePath, 'utf-8');
    const normalized = normalizeFrontmatter(original);

    if (original === normalized) {
      skipped++;
      console.log(`  SKIP ${file}`);
    } else {
      fs.writeFileSync(filePath, normalized, 'utf-8');
      updated++;
      console.log(`  DONE ${file}`);
    }
  }

  console.log(`\n---`);
  console.log(`Updated: ${updated}, Skipped: ${skipped}, Total: ${files.length}`);
}

main();
