#!/usr/bin/env bash
# ingest-flipradio.sh - Add a new flipradio article to the vault
# Usage: ./scripts/ingest-flipradio.sh "Article Title" "https://..." [YYYY-MM-DD]
#
# This script:
# 1. Creates a new markdown file in flipradio-articles/
# 2. Populates frontmatter with url, title, date
# 3. Opens the file for editing (or lets you pipe content)

set -e

VAULT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ARTICLES_DIR="$VAULT_DIR/flipradio-articles"
TEMPLATE="$VAULT_DIR/Templates/flipradio-article.md"

TITLE="$1"
URL="$2"
DATE="${3:-$(date +%Y-%m-%d)}"

if [ -z "$TITLE" ] || [ -z "$URL" ]; then
  echo "Usage: ingest-flipradio.sh \"Article Title\" \"https://url\" [YYYY-MM-DD]"
  echo ""
  echo "Examples:"
  echo "  ./scripts/ingest-flipradio.sh \"My Article\" \"https://www.flipradio.club/-3#/article/99\""
  echo "  ./scripts/ingest-flipradio.sh \"My Article\" \"https://mp.weixin.qq.com/s/...\" 2026-01-15"
  echo ""
  echo "Options:"
  echo "  --content \"full text\"   Pass article content inline"
  echo "  --file path/to/text      Read content from file"
  exit 1
fi

# Safe filename: replace problematic chars
FILENAME=$(echo "$TITLE" | sed 's/[\/:*?"<>|]//g')
FILEPATH="$ARTICLES_DIR/$FILENAME.md"

if [ -f "$FILEPATH" ]; then
  echo "Warning: $FILEPATH already exists. Overwrite? (y/N)"
  read -r REPLY
  if [ "$REPLY" != "y" ] && [ "$REPLY" != "Y" ]; then
    echo "Aborted."
    exit 0
  fi
fi

# Generate frontmatter from template
cat "$TEMPLATE" | sed "s|{{url}}|$URL|g; s|{{title}}|$TITLE|g; s|{{date}}|$DATE|g" > "$FILEPATH"

# Handle content from stdin or --content flag
if [ "$1" = "--content" ]; then
  echo "$2" >> "$FILEPATH"
elif [ "$1" = "--file" ]; then
  cat "$2" >> "$FILEPATH"
elif [ ! -t 0 ]; then
  # Piped content
  cat >> "$FILEPATH"
fi

echo ""
echo "Created: $FILEPATH"
echo "Frontmatter: url=$URL, title=$TITLE, date=$DATE"
echo ""
echo "Next steps:"
echo "  1. Edit the article content: napkin read \"$FILENAME\""
echo "  2. Add to concept notes if applicable"
echo "  3. Update the master index: napkin read \"翻转电台文章索引\""
