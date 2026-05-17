import { chromium } from 'playwright';
import { writeFile, mkdir, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = path.join(__dirname, '..', 'wechat_articles_李想主义');

const ALBUM_URL = 'https://mp.weixin.qq.com/mp/appmsgalbum?__biz=MzA3MDM3NjE5NQ==&action=getalbum&album_id=1375870284640911361&scene=173&from_msgid=2650864477&from_itemidx=1&count=10#wechat_redirect&scene=0&subscene=91&sessionid=1606015949&enterid=1606015963';

// Sanitize filename
function sanitizeFilename(title) {
  return title
    .replace(/[<>:"/\\|?*]/g, '')
    .replace(/[\x00-\x1f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 150);
}

// Decode HTML entities
function decodeEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(parseInt(d, 10)));
}

function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, ''));
}

// Convert WeChat article HTML to markdown
function htmlToMarkdown(html, url, title) {
  // Extract main content
  let contentHtml = '';
  
  // Try js_content div (primary WeChat content container)
  const jsMatch = html.match(/<div[^>]*id="js_content"[^>]*>([\s\S]*?)<\/div>\s*(?:<script|<div[^>]*id="js_pc_qr_code")/);
  if (jsMatch) {
    contentHtml = jsMatch[1];
  } else {
    // Fallback: rich_media_content
    const richMatch = html.match(/<div[^>]*class="[^"]*rich_media_content[^"]*"[^>]*>([\s\S]*?)<\/div>/);
    if (richMatch) {
      contentHtml = richMatch[1];
    } else {
      // Last fallback: use body
      const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/);
      contentHtml = bodyMatch ? bodyMatch[1] : html;
    }
  }

  let md = contentHtml;
  
  // Remove script, style, and hidden elements
  md = md.replace(/<script[\s\S]*?<\/script>/gi, '');
  md = md.replace(/<style[\s\S]*?<\/style>/gi, '');
  md = md.replace(/<template[\s\S]*?<\/template>/gi, '');
  
  // Remove WeChat-specific hidden spans (style="visibility: hidden;")
  md = md.replace(/<span[^>]*visibility\s*:\s*hidden[^>]*>[\s\S]*?<\/span>/gi, '');
  
  // Headers (h1-h4)
  md = md.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, (_, c) => `\n\n# ${stripTags(c)}\n\n`);
  md = md.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_, c) => `\n\n## ${stripTags(c)}\n\n`);
  md = md.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_, c) => `\n\n### ${stripTags(c)}\n\n`);
  md = md.replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, (_, c) => `\n\n#### ${stripTags(c)}\n\n`);
  
  // Bold, strong, italic, em
  md = md.replace(/<(?:strong|b)\b[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, '**$1**');
  md = md.replace(/<(?:em|i)\b[^>]*>([\s\S]*?)<\/(?:em|i)>/gi, '*$1*');
  
  // Blockquotes
  md = md.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, c) => {
    const lines = stripTags(c).split('\n').map(l => `> ${l}`).join('\n');
    return `\n\n${lines}\n\n`;
  });
  
  // Paragraphs - convert to text with double newlines
  md = md.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, (_, c) => `\n\n${stripTags(c)}\n\n`);
  
  // Line breaks
  md = md.replace(/<br\s*\/?>/gi, '\n');
  
  // Horizontal rules
  md = md.replace(/<hr[^>]*\/?>/gi, '\n\n---\n\n');
  
  // Images - prefer data-src, then src
  md = md.replace(/<img[^>]*data-src="([^"]*)"[^>]*>/gi, (_, src) => `\n\n![](${src})\n\n`);
  md = md.replace(/<img[^>]*src="([^"]*)"[^>]*>/gi, (_, src) => {
    // Skip tiny tracking pixels
    if (src.includes('__biz=') && src.length < 50) return '';
    return `\n\n![](${src})\n\n`;
  });
  
  // Links
  md = md.replace(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, text) => {
    const cleanText = stripTags(text);
    if (!cleanText.trim()) return '';
    if (href === cleanText) return href;
    return `[${cleanText}](${href})`;
  });
  
  // Unordered lists
  md = md.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, c) => `- ${stripTags(c).replace(/\n/g, ' ')}\n`);
  
  // Ordered lists (just use -)
  
  // Sections / divs - just process inner content
  
  // Code blocks
  md = md.replace(/<pre[^>]*>[\s\S]*?<code[^>]*>([\s\S]*?)<\/code>[\s\S]*?<\/pre>/gi, (_, c) => `\n\n\`\`\`\n${decodeEntities(c).trim()}\n\`\`\`\n\n`);
  md = md.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`');
  
  // Remove remaining HTML tags
  md = md.replace(/<[^>]+>/g, '');
  
  // Decode entities
  md = decodeEntities(md);
  
  // Clean up whitespace
  md = md.replace(/\n{3,}/g, '\n\n');
  md = md.replace(/^[ \t]+/gm, '');
  md = md.trim();
  
  // Front matter
  const dateStr = new Date().toISOString().split('T')[0];
  const frontMatter = `---
url: ${url}
title: "${title.replace(/"/g, '\\"')}"
downloaded: ${dateStr}
---

`;
  
  return frontMatter + md;
}

async function collectArticleData(page) {
  console.log('Navigating to album page...');
  await page.goto(ALBUM_URL, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  
  // Dismiss the "知道了" dialog
  await page.evaluate(() => {
    const btn = document.querySelector('#js_alert_confirm');
    if (btn) btn.click();
    const overlay = document.querySelector('.weui-mask');
    if (overlay) overlay.style.display = 'none';
  });
  await page.waitForTimeout(2000);
  
  // Scroll to load all articles
  console.log('Scrolling to load all articles...');
  let prevCount = 0;
  for (let i = 0; i < 50; i++) {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(1500);
    const count = await page.evaluate(() => document.querySelectorAll('li[data-link]').length);
    if (count !== prevCount) {
      console.log(`  Loaded ${count} articles...`);
      prevCount = count;
    }
    if (count >= 96) break;
  }
  
  // Extract article data
  const articles = await page.evaluate(() => {
    const items = document.querySelectorAll('li[data-link]');
    return Array.from(items).map(li => ({
      title: li.getAttribute('data-title') || '',
      url: li.getAttribute('data-link') || '',
      posNum: li.getAttribute('data-pos_num') || ''
    })).reverse(); // Reverse to get chronological order (1-96 instead of 96-1)
  });
  
  console.log(`\nCollected ${articles.length} articles.`);
  return articles;
}

async function downloadArticle(context, article, index, total) {
  const { title, url } = article;
  const filename = sanitizeFilename(title) + '.md';
  const filepath = path.join(OUTPUT_DIR, filename);
  
  // Skip if already downloaded
  try {
    await access(filepath);
    const existing = await import('node:fs').then(fs => fs.readFileSync(filepath, 'utf-8'));
    if (existing.length > 500) {
      console.log(`  [${index + 1}/${total}] SKIP: ${title}`);
      return { status: 'skipped', title, url, filepath };
    }
  } catch {
    // File doesn't exist, proceed
  }
  
  console.log(`  [${index + 1}/${total}] DOWNLOAD: ${title}`);
  
  const page = await context.newPage();
  
  try {
    // Clean URL: remove #rd fragment if present
    const cleanUrl = url.replace(/#.*$/, '');
    
    await page.goto(cleanUrl, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(2000);
    
    // Wait for content to load
    try {
      await page.waitForSelector('#js_content', { timeout: 10000 });
    } catch {
      // Try alternative
      try {
        await page.waitForSelector('.rich_media_content', { timeout: 5000 });
      } catch {
        // Content might still load, proceed
      }
    }
    
    // Additional wait for images to start loading
    await page.waitForTimeout(1500);
    
    const html = await page.content();
    
    // Extract title from h1 if available
    let articleTitle = title;
    try {
      const pageTitle = await page.evaluate(() => {
        const h1 = document.querySelector('#activity-name');
        if (h1 && h1.textContent.trim()) return h1.textContent.trim();
        const ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) return ogTitle.getAttribute('content')?.trim() || '';
        return '';
      });
      if (pageTitle) articleTitle = pageTitle;
    } catch {}
    
    const markdown = htmlToMarkdown(html, url, articleTitle);
    
    // If markdown is too short, the conversion might have failed
    if (markdown.length < 200) {
      console.log(`    WARNING: Content seems short (${markdown.length} chars), saving raw HTML as fallback`);
      // Save a simplified version
      const bodyText = await page.evaluate(() => {
        return document.body?.innerText || '';
      });
      const fallbackMd = `---
url: ${url}
title: "${articleTitle.replace(/"/g, '\\"')}"
downloaded: ${new Date().toISOString().split('T')[0]}
note: "Content extracted as plain text (HTML parsing failed)"
---

${bodyText}`;
      await writeFile(filepath, fallbackMd, 'utf-8');
    } else {
      await writeFile(filepath, markdown, 'utf-8');
    }
    
    console.log(`    -> Saved (${markdown.length} chars)`);
    await page.close();
    return { status: 'downloaded', title: articleTitle, url, filepath, size: markdown.length };
    
  } catch (err) {
    console.error(`    -> ERROR: ${err.message}`);
    try { await page.close(); } catch {}
    return { status: 'error', title, url, error: err.message };
  }
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });
  
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 800 }
  });
  
  let articles;
  try {
    const page = await context.newPage();
    articles = await collectArticleData(page);
    await page.close();
  } catch (err) {
    console.error('Failed to collect articles:', err);
    await browser.close();
    process.exit(1);
  }
  
  // Save article list
  const urlListPath = path.join(OUTPUT_DIR, '_article_list.json');
  await writeFile(urlListPath, JSON.stringify(articles, null, 2), 'utf-8');
  console.log(`\nArticle list saved to: ${urlListPath}`);
  
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Starting download of ${articles.length} articles...`);
  console.log(`${'='.repeat(60)}\n`);
  
  const results = [];
  const CONCURRENCY = 3; // Download 3 at a time
  
  for (let i = 0; i < articles.length; i += CONCURRENCY) {
    const batch = articles.slice(i, i + CONCURRENCY);
    const batchResults = await Promise.all(
      batch.map((article, j) => downloadArticle(context, article, i + j, articles.length))
    );
    results.push(...batchResults);
    
    // Small delay between batches
    if (i + CONCURRENCY < articles.length) {
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
  
  await browser.close();
  
  // Summary
  const downloaded = results.filter(r => r.status === 'downloaded');
  const skipped = results.filter(r => r.status === 'skipped');
  const errors = results.filter(r => r.status === 'error');
  
  console.log(`\n${'='.repeat(60)}`);
  console.log(`SUMMARY`);
  console.log(`${'='.repeat(60)}`);
  console.log(`Total:    ${articles.length}`);
  console.log(`New:      ${downloaded.length}`);
  console.log(`Skipped:  ${skipped.length}`);
  console.log(`Errors:   ${errors.length}`);
  console.log(`Output:   ${OUTPUT_DIR}`);
  
  if (errors.length > 0) {
    console.log(`\nErrors:`);
    errors.forEach(e => console.log(`  - ${e.title}: ${e.error}`));
  }
  
  // Save download log
  const logPath = path.join(OUTPUT_DIR, '_download_log.json');
  await writeFile(logPath, JSON.stringify(results, null, 2), 'utf-8');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
