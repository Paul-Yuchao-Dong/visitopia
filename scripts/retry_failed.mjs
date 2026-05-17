import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = path.join(__dirname, '..', 'wechat_articles_李想主义');

// Same helper functions as the main script
function sanitizeFilename(title) {
  return title
    .replace(/[<>:"/\\|?*]/g, '')
    .replace(/[\x00-\x1f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 150);
}

function decodeEntities(text) {
  return text
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(parseInt(d, 10)));
}

function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, ''));
}

function htmlToMarkdown(html, url, title) {
  let contentHtml = '';
  const jsMatch = html.match(/<div[^>]*id="js_content"[^>]*>([\s\S]*?)<\/div>\s*(?:<script|<div[^>]*id="js_pc_qr_code")/);
  if (jsMatch) {
    contentHtml = jsMatch[1];
  } else {
    const richMatch = html.match(/<div[^>]*class="[^"]*rich_media_content[^"]*"[^>]*>([\s\S]*?)<\/div>/);
    if (richMatch) {
      contentHtml = richMatch[1];
    } else {
      const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/);
      contentHtml = bodyMatch ? bodyMatch[1] : html;
    }
  }

  let md = contentHtml;
  md = md.replace(/<script[\s\S]*?<\/script>/gi, '');
  md = md.replace(/<style[\s\S]*?<\/style>/gi, '');
  md = md.replace(/<template[\s\S]*?<\/template>/gi, '');
  md = md.replace(/<span[^>]*visibility\s*:\s*hidden[^>]*>[\s\S]*?<\/span>/gi, '');
  md = md.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, (_, c) => `\n\n# ${stripTags(c)}\n\n`);
  md = md.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_, c) => `\n\n## ${stripTags(c)}\n\n`);
  md = md.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_, c) => `\n\n### ${stripTags(c)}\n\n`);
  md = md.replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, (_, c) => `\n\n#### ${stripTags(c)}\n\n`);
  md = md.replace(/<(?:strong|b)\b[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, '**$1**');
  md = md.replace(/<(?:em|i)\b[^>]*>([\s\S]*?)<\/(?:em|i)>/gi, '*$1*');
  md = md.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, c) => {
    const lines = stripTags(c).split('\n').map(l => `> ${l}`).join('\n');
    return `\n\n${lines}\n\n`;
  });
  md = md.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, (_, c) => `\n\n${stripTags(c)}\n\n`);
  md = md.replace(/<br\s*\/?>/gi, '\n');
  md = md.replace(/<hr[^>]*\/?>/gi, '\n\n---\n\n');
  md = md.replace(/<img[^>]*data-src="([^"]*)"[^>]*>/gi, (_, src) => `\n\n![](${src})\n\n`);
  md = md.replace(/<img[^>]*src="([^"]*)"[^>]*>/gi, (_, src) => {
    if (src.includes('__biz=') && src.length < 50) return '';
    return `\n\n![](${src})\n\n`;
  });
  md = md.replace(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, text) => {
    const cleanText = stripTags(text);
    if (!cleanText.trim()) return '';
    if (href === cleanText) return href;
    return `[${cleanText}](${href})`;
  });
  md = md.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, c) => `- ${stripTags(c).replace(/\n/g, ' ')}\n`);
  md = md.replace(/<pre[^>]*>[\s\S]*?<code[^>]*>([\s\S]*?)<\/code>[\s\S]*?<\/pre>/gi, (_, c) => `\n\n\`\`\`\n${decodeEntities(c).trim()}\n\`\`\`\n\n`);
  md = md.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`');
  md = md.replace(/<[^>]+>/g, '');
  md = decodeEntities(md);
  md = md.replace(/\n{3,}/g, '\n\n');
  md = md.replace(/^[ \t]+/gm, '');
  md = md.trim();

  const dateStr = new Date().toISOString().split('T')[0];
  const frontMatter = `---
url: ${url}
title: "${title.replace(/"/g, '\\"')}"
downloaded: ${dateStr}
---

`;
  return frontMatter + md;
}

async function main() {
  // The failed article
  const failed = {
    title: '被娱乐的与被道德的 | 从「豆瓣鹅组」谈起',
    url: 'http://mp.weixin.qq.com/s?__biz=MzA3MDM3NjE5NQ==&mid=2650844920&idx=1&sn=5e9570515a84672a0f880610d3449187&chksm=84c9c094b3be49824fb7a70b025100e694b075906c5d3f36fd332d2329c6c1bffe0781e1b49e'
  };

  console.log(`Retrying: ${failed.title}`);
  
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 800 }
  });
  
  const page = await context.newPage();
  
  try {
    const cleanUrl = failed.url.replace(/#.*$/, '');
    // Use 'load' instead of 'networkidle' to avoid timeout on slow pages
    await page.goto(cleanUrl, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(3000);
    
    try {
      await page.waitForSelector('#js_content', { timeout: 10000 });
    } catch {
      try {
        await page.waitForSelector('.rich_media_content', { timeout: 5000 });
      } catch {}
    }
    
    await page.waitForTimeout(2000);
    const html = await page.content();
    
    let articleTitle = failed.title;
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
    
    const markdown = htmlToMarkdown(html, failed.url, articleTitle);
    const filename = sanitizeFilename(articleTitle) + '.md';
    const filepath = path.join(OUTPUT_DIR, filename);
    await writeFile(filepath, markdown, 'utf-8');
    console.log(`Saved: ${filename} (${markdown.length} chars)`);
    
  } catch (err) {
    console.error(`Still failed: ${err.message}`);
  } finally {
    await page.close();
    await browser.close();
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
