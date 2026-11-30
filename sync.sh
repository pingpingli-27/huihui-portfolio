#!/usr/bin/env bash
# 把本地改动同步到线上作品集：拉取 → 提交 → 推送 → 发布到 Cloudflare Pages
# 用法：./sync.sh
#
# 设计原则：**只跟进线上，绝不拿旧稿覆盖新稿**。
#   - 之前那版会把 .work/chapter-previews 里的设计稿按"谁新用谁"盖过来，
#     但那个目录已经停在 11-23，比线上旧，一跑就把新功能盖回旧版，还会让
#     页面引用到不存在的 css（404）。这段逻辑已移除。
#   - 现在线上（GitHub main）是唯一权威版本，本脚本只负责把本地改动推上去。
set -euo pipefail

DST="$(cd "$(dirname "$0")" && pwd)"
cd "$DST"

git fetch origin --prune

# 1) 本地有未提交的改动 → 先提交，避免 pull 被挡住
if ! git diff --quiet || ! git diff --cached --quiet || [ -n "$(git ls-files --others --exclude-standard)" ]; then
  git add -A
  echo "本次改动："
  git diff --cached --stat | tail -12
  git commit -q -m "sync: 更新站点内容 $(date '+%Y-%m-%d %H:%M')"
  echo ""
fi

# 2) 跟进线上；本地有分叉就 rebase，冲突则安全退出
if ! git pull --rebase --autostash origin main; then
  git rebase --abort 2>/dev/null || true
  echo "❌ 本地改动和线上版本有冲突，已自动回滚，网站没有被改坏。" >&2
  echo "   把这段截图发给 WorkBuddy 处理即可。" >&2
  exit 1
fi

# 3) 有东西要推就推
if [ -n "$(git log origin/main..HEAD --oneline)" ]; then
  git push origin main
  echo ""
  echo "已推送，GitHub Pages 会在 1-2 分钟内重新发布。"
else
  echo "没有内容变化，跳过提交。"
  exit 0
fi

# ---- 同步发布到 Cloudflare Pages ----
WR="$HOME/.local/wrangler/node_modules/.bin/wrangler"
if [ -x "$WR" ]; then
  echo ""
  echo "正在发布到 Cloudflare Pages…"
  rm -rf /tmp/cf-site && mkdir -p /tmp/cf-site
  rsync -a --exclude '.git' --exclude '.github' ./ /tmp/cf-site/
  if "$WR" pages deploy /tmp/cf-site --project-name huihui-portfolio \
       --branch main --commit-dirty=true 2>&1 | tail -3; then
    echo "Cloudflare Pages 已更新：https://huihui-portfolio.pages.dev/"
  else
    echo "⚠️ Cloudflare 发布失败（GitHub Pages 那个地址不受影响），可以稍后重跑一次。"
  fi
fi
