#!/usr/bin/env bash
# Install viral-video-creator skill into agent dirs.
#
# Usage:
#   ./install.sh                  # auto-detect installed agents, symlink all
#   ./install.sh --claude         # only Claude Code (~/.claude/skills/)
#   ./install.sh --antigravity    # only Antigravity (~/.antigravity/skills/)
#   ./install.sh --cursor PATH    # write .cursor/rules/ into PATH
#   ./install.sh --copy           # copy folder instead of symlink (cross-machine share)
#   ./install.sh --uninstall      # remove all symlinks

set -e

SKILL_DIR="$(cd "$(dirname "$0")" && pwd)"
SKILL_NAME="viral-video-creator"

mode="auto"
do_copy=0
cursor_path=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --claude) mode="claude"; shift ;;
    --antigravity) mode="antigravity"; shift ;;
    --cursor) mode="cursor"; cursor_path="$2"; shift 2 ;;
    --copy) do_copy=1; shift ;;
    --uninstall) mode="uninstall"; shift ;;
    *) echo "Unknown flag: $1" >&2; exit 1 ;;
  esac
done

link_or_copy() {
  local src="$1" dst="$2"
  mkdir -p "$(dirname "$dst")"
  if [[ -e "$dst" || -L "$dst" ]]; then
    echo "  exists, skipping: $dst"
    return
  fi
  if [[ $do_copy -eq 1 ]]; then
    cp -R "$src" "$dst"
    echo "  copied  → $dst"
  else
    ln -s "$src" "$dst"
    echo "  linked  → $dst"
  fi
}

install_claude() {
  echo "Claude Code:"
  link_or_copy "$SKILL_DIR" "$HOME/.claude/skills/$SKILL_NAME"
}

install_antigravity() {
  echo "Antigravity:"
  link_or_copy "$SKILL_DIR" "$HOME/.antigravity/skills/$SKILL_NAME"
}

install_cursor() {
  local path="${1:-$cursor_path}"
  if [[ -z "$path" ]]; then
    echo "Cursor: pass project path with --cursor PATH" >&2
    return
  fi
  echo "Cursor (project: $path):"
  link_or_copy "$SKILL_DIR/.cursor/rules/$SKILL_NAME.mdc" \
               "$path/.cursor/rules/$SKILL_NAME.mdc"
}

uninstall() {
  echo "Uninstalling:"
  for p in \
    "$HOME/.claude/skills/$SKILL_NAME" \
    "$HOME/.antigravity/skills/$SKILL_NAME"; do
    if [[ -L "$p" || -e "$p" ]]; then
      rm -rf "$p"
      echo "  removed $p"
    fi
  done
}

case "$mode" in
  claude) install_claude ;;
  antigravity) install_antigravity ;;
  cursor) install_cursor ;;
  uninstall) uninstall ;;
  auto)
    [[ -d "$HOME/.claude" ]] && install_claude
    [[ -d "$HOME/.antigravity" ]] && install_antigravity
    ;;
esac

echo
echo "Done. Canonical source: $SKILL_DIR"
echo "Restart agent to pick up new skill."
