# Visitopia Vault

翻转电台（Flip Radio）文章知识库。李厚辰主理，一个"听上去很保守的自然主义者"，致力于将反思和知识与人的生活联系到一起。

## 内容

- **flipradio-articles/** — 144篇翻转电台文章（微信公众号 + flipradio.club）
- **concepts/** — 10个核心概念笔记，每个概念合成相关文章的核心洞见
- **翻转电台文章索引** — 总目录，按概念 + A-Z排列

## 核心概念

| 概念 | 说明 |
|------|------|
| [[互联网公共舆论]] | 猜忌文化、道德审判、公共言谈 |
| [[自我、选择与存在]] | 认识自己、责任、虚无主义 |
| [[社会结构与不公]] | 阶级、制度、公正 |
| [[文化与意义生产]] | 电影、文学、写作 |
| [[疫情、治理与信任]] | 封控、健康码、信任 |
| [[民族、身份与政治]] | 爱国、中美、政治 |
| [[工作、劳动与倦怠]] | 996、劳动、经济 |
| [[AI、技术与人类]] | AI稀释、技术民族主义 |
| [[爱与亲密关系]] | 爱无能、亲密关系 |
| [[注意力与信息生态]] | 信息核爆、注意力经济 |

## 工具

- **搜索**: `napkin search "关键词" --path flipradio-articles`
- **浏览**: `napkin read "翻转电台文章索引"`
- **查询**: `napkin base query --file flipradio-articles`
- **新增**: `./scripts/ingest-flipradio.sh "标题" "URL"`

## 目录结构

```
visitopia/
  NAPKIN.md                  # 本文件
  翻转电台文章索引.md         # 总索引
  flipradio-articles/         # 144篇文章
  concepts/                   # 10个概念笔记
  Templates/                  # 新文章模板
  scripts/                    # 规范化/新增脚本
  flipradio-articles.base     # 数据库查询
```
