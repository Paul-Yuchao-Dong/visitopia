import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEBUG_DIR = path.join(__dirname, '..', 'debug_wechat');

const ALBUM_URL = 'https://mp.weixin.qq.com/mp/appmsgalbum?__biz=MzA3MDM3NjE5NQ==&action=getalbum&album_id=1375870284640911361&scene=173&from_msgid=2650864477&from_itemidx=1&count=10#wechat_redirect&scene=0&subscene=91&sessionid=1606015949&enterid=1606015963';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 800 }
  });
  const page = await context.newPage();
  
  console.log('Navigating...');
  await page.goto(ALBUM_URL, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  
  // Dismiss dialog
  await page.evaluate(() => {
    const btn = document.querySelector('#js_alert_confirm');
    if (btn) btn.click();
    const overlay = document.querySelector('.weui-mask');
    if (overlay) overlay.style.display = 'none';
  });
  await page.waitForTimeout(2000);
  
  // Scroll to load ALL articles
  console.log('Scrolling to load all 96 articles...');
  let prevCount = 0;
  for (let i = 0; i < 50; i++) {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(1500);
    
    const count = await page.evaluate(() => document.querySelectorAll('li').length);
    if (count !== prevCount) {
      console.log(`  Scroll ${i + 1}: ${count} list items`);
      prevCount = count;
    }
    if (count >= 96) {
      console.log('  All 96 articles loaded!');
      break;
    }
  }
  
  // Extract FULL article data from all li elements
  const articles = await page.evaluate(() => {
    const items = document.querySelectorAll('li');
    return Array.from(items).map(li => {
      const text = li.textContent.trim().replace(/\s+/g, ' ').slice(0, 300);
      // Get ALL attributes
      const attrs = {};
      for (const attr of li.attributes) {
        attrs[attr.name] = attr.value.slice(0, 500);
      }
      return { text, attrs, innerHTML: li.innerHTML.slice(0, 2000) };
    });
  });
  
  // Save to file for inspection
  await writeFile(
    path.join(DEBUG_DIR, 'all_articles.json'),
    JSON.stringify(articles, null, 2),
    'utf-8'
  );
  console.log(`Saved ${articles.length} articles data to debug_wechat/all_articles.json`);
  
  // Show first 3 articles in detail
  console.log('\nFirst 3 articles (attributes):');
  articles.slice(0, 3).forEach((a, i) => {
    console.log(`\n--- Article ${i} ---`);
    console.log(`Text: ${a.text.slice(0, 100)}`);
    console.log(`Attributes:`, JSON.stringify(a.attrs, null, 2));
    // Look for msgid, sn, etc in innerHTML
    const innerMatches = a.innerHTML.match(/(?:msgid|mid|sn|article_url|data-url|href)[=:"']+\s*"?([^"&\s]+)/gi);
    if (innerMatches) console.log(`Key matches:`, innerMatches);
  });
  
  // Also try to get the article URLs by clicking the first article
  // and intercepting the navigation
  console.log('\n\n--- Attempting to get article URL by click interception ---');
  
  // Set up a promise to capture the navigation URL
  const navigationPromise = new Promise((resolve) => {
    page.once('framenavigated', (frame) => {
      if (frame === page.mainFrame()) {
        resolve(frame.url());
      }
    });
  });
  
  // Click the first article
  const firstLi = page.locator('li').first();
  await firstLi.click();
  
  // Wait for navigation (timeout after 5s)
  const timeout = new Promise((resolve) => setTimeout(() => resolve('timeout'), 5000));
  const navUrl = await Promise.race([navigationPromise, timeout]);
  console.log(`Navigation URL: ${navUrl}`);
  
  if (navUrl && navUrl !== 'timeout') {
    console.log('SUCCESS! Got article URL from click!');
    console.log(`URL pattern: ${navUrl}`);
  }
  
  await browser.close();
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
