# Flipradio Articles Ingestion Plan

## Current State
- **144 articles** in `flipradio-articles/`, all in Chinese
- Frontmatter: `url`, `title`, date (48× `captured_at` ISO, 96× `downloaded` date-only), **no tags**
- Sources: 48 from flipradio.club, 96 from WeChat (mp.weixin.qq.com)
- Vault already has `.napkin/` configured, Napkin CLI installed

## End State Vision
A personal knowledge base where you can:
1. **Browse** articles by concept/theme via index notes
2. **Search** with Napkin across full text + frontmatter
3. **Navigate** via backlinks between articles and concept notes
4. **Query** with `.base` files (filter by date, source, concept)
5. **Ingest incrementally** — new articles drop in and get auto-normalized

---

## Phase 1: Normalize Frontmatter ⌛

**Goal**: Consistent, queryable frontmatter on all 144 files.

| Action | Tool | Details |
|--------|------|---------|
| 1a | Script | Unify date: `captured_at` → `date`, `downloaded` → `date`. Keep ISO format. |
| 1b | Script | Add `source: flipradio` to all articles |
| 1c | Script | Add empty `tags:` array (ready for Phase 2) |
| 1d | Script | Add `type: article` for base filtering |
| 1e | Validate | `napkin property list --counts` to verify consistency |

**Output**: All 144 files have `url`, `title`, `date` (ISO), `source`, `tags`, `type` in frontmatter.

---

## Phase 2: Create Concept Notes ⌛

**Goal**: A set of ~20-30 concept notes that serve as "maps" — each defines a recurring theme and links back to all articles that engage with it. These are the primary **browsing entry points**.

### Concept Taxonomy (proposed, to be refined)

**A. 互联网与公共舆论** (Internet & Public Discourse)
| Concept Note | Sample Articles |
|---|---|
| `互联网公共舆论` | tiktok难民, 网络吵架敌我故事, 互联网讨论消失了吗 |
| `注意力与信息爆炸` | AI稀释, 信息核爆废土, 扫视时代 |
| `猜忌文化与网络暴力` | 回形针事件, 全民法官, 16岁少女投票 |
| `公共言谈真诚` | 后浪风波, 阴阳怪气刻薄话 |

**B. 自我、身份与存在** (Self, Identity, Existence)
| Concept Note | Sample Articles |
|---|---|
| `自我选择与责任` | 16岁少女, 让他人决定 |
| `认识自己` | 不写作的人不存在, 活出自己 |
| `虚无主义与现代生活` | 现代性问题过时了吗, 不幸的人总是相似 |
| `爱、亲密关系与爱无能` | 关于爱不需要理论, 爱无能时代, 恋爱多麻烦 |

**C. 社会结构与经济** (Society & Economy)
| Concept Note | Sample Articles |
|---|---|
| `阶级与社会流动` | 阶级话语全球回归, 50%年轻人残酷, 财富自由 |
| `劳动、工作与996` | 外卖与996, 拼多多事件, 共享单车骑不起 |
| `制度与系统批判` | 技术性违宪, 管理体制依附, 房屋养老金 |
| `经济下行与生活` | 经济下行噩梦, 低利润率市场, 延迟退休 |

**D. 技术与AI** (Technology & AI)
| Concept Note | Sample Articles |
|---|---|
| `AI与人类社会` | AI稀释, 人工智能人类渺小吗, DeepSeek |
| `技术民族主义` | 技术民族主义危险高潮, 脑机神话祛魅 |
| `监控与数字治理` | 健康码, 人脸识别, 技术性违宪 |

**E. 文化、艺术与媒介** (Culture & Media)
| Concept Note | Sample Articles |
|---|---|
| `电影与叙事` | 寄生虫现实主义没落, 小丑, 类型电影, 十年真探 |
| `文学与写作` | 地下室手记句读, 不写作的人不存在, 书写表达 |
| `青年文化与亚文化` | 抽象青年文化, 豆瓣鹅组, 后浪 |

**F. 政治与公共生活** (Politics & Public Life)
| Concept Note | Sample Articles |
|---|---|
| `民族主义与身份政治` | 爱国攘外先安内, 中美对账, 红星耀中国 |
| `自由主义与个人权利` | 言论自由, 公正遮羞布, 逼捐奥运选手 |
| `疫情与社会契约` | 川渝要哭了, 上海千夫所指, 别让猜忌成疫情遗产 |

**G. 具体事件与现象** (Specific Events)
| Concept Note | Sample Articles |
|---|---|
| `上海疫情与封控` | 上海仍在自救, 上海千夫所指, 烟火气上海, 解封惊弓之鸟 |
| `DeepSeek与AI热潮` | AI稀释, 技术民族主义, 春节AI热潮 |

### Concept Note Template

Each concept note follows this structure:

```markdown
---
type: concept
tags: [concept, <domain-tag>]
created: 2026-05-17
---

# <Concept Name>

## 核心命题
Brief synthesis of what this concept means across flipradio articles.

## 相关文章
- [[article-title-1]] — one-line takeaway
- [[article-title-2]] — one-line takeaway
...

## 关键洞见
Cross-cutting insights distilled from multiple articles.

## 参见
- [[related-concept-1]]
- [[related-concept-2]]
```

**Execution approach**: We'll use an AI-assisted pass — feed article titles + brief summaries to identify which articles belong to which concept, then generate the concept notes with proper wikilinks.

---

## Phase 3: Master Index (MOC) ⌛

**Goal**: A single entry point note (`翻转电台文章索引`) that organizes everything.

```markdown
---
type: index
tags: [index, flipradio]
---

# 翻转电台文章索引

## 按概念浏览
- [[互联网公共舆论]] (N篇)
- [[自我选择与责任]] (N篇)
- ...

## 按时间浏览
- 2020年前 (N篇)
- 2020-2022 (N篇)
- 2023-2025 (N篇)

## 所有文章 (A-Z)
- [[article-1]]
- [[article-2]]
...
```

---

## Phase 4: Napkin Base for Querying ⌛

**Goal**: A `.base` file enabling filtered views.

```yaml
# flipradio-articles.base
filters:
  and:
    - 'type == "article"'
    - file.inFolder("flipradio-articles")
views:
  - type: table
    name: "All Articles"
    order:
      - file.name
      - date
      - source
  - type: table
    name: "By Source"
    groupBy:
      property: source
```

Commands: `napkin base query --file flipradio-articles` to browse.

---

## Phase 5: Incremental Ingestion Pipeline ⌛

**Goal**: A script + template so adding new articles is one command.

### Template (`Templates/flipradio-article.md`):
```markdown
---
url: "{{url}}"
title: "{{title}}"
date: {{date}}
source: flipradio
tags: []
type: article
---

# {{title}}
```

### Ingestion script (`scripts/ingest-flipradio.sh`):
1. Accept URL or file path
2. Fetch/detect title, date
3. Create file from template in `flipradio-articles/`
4. Optionally suggest tags/concept links

---

## Phase 6: Optional Enhancements

- **Canvas graph**: Visual map of articles ↔ concepts (napkin canvas)
- **Auto-tagging**: Run napkin search for keyword patterns to suggest tags
- **Reading list base**: Track read/unread status via `status` property
- **Daily note integration**: `napkin daily append "Read: [[article-name]]"`

---

## Execution Order

```
Phase 1 (normalize) → Phase 2 (concept notes) → Phase 3 (index) → Phase 4 (base) → Phase 5 (pipeline)
```

Phase 1 is purely mechanical (script). Phase 2 requires content analysis — we can do it semi-automatically.
Phase 3-5 build on Phase 2.

---

## Execution Status: ✅ COMPLETE

| Phase | Status | Details |
|-------|--------|---------|
| 1. Normalize Frontmatter | ✅ | All 144 files updated with unified `date`, `source`, `tags`, `type` |
| 2. Concept Notes | ✅ | 10 concept notes in `concepts/` with synthesis + wikilinks |
| 3. Master Index | ✅ | `翻转电台文章索引.md` with concept table + A-Z listing |
| 4. Napkin Base | ✅ | `flipradio-articles.base` with 3 views (All, By Source, Latest) |
| 5. Ingestion Pipeline | ✅ | Template at `Templates/flipradio-article.md`, script at `scripts/ingest-flipradio.sh` |

### Vault Structure After Ingestion
```
visitopia/
  .napkin/
  flipradio-articles/       # 144 articles (flat, normalized)
  concepts/                 # 10 concept notes with wikilinks
  Templates/                # flipradio-article.md template
  scripts/                  # ingestion + normalization scripts
  flipradio-articles.base   # Queryable base
  翻转电台文章索引.md        # Master MOC
```

### How to Use
```bash
# Browse by concept
napkin read "互联网公共舆论"

# Search full text
napkin search "注意力" --path flipradio-articles

# Query via base
napkin base query --file flipradio-articles --view "By Source"

# Add new article
./scripts/ingest-flipradio.sh "Title" "https://..." [date]
```

### Future Enhancement Ideas
- Add concept tags to article frontmatter for base filtering
- Create a "reading status" property (unread/reading/read)
- Canvas graph connecting articles ↔ concepts
- Auto-tag new articles by keyword matching
