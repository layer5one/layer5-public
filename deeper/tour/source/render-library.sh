#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../site/library"
# Pass an optional filename to render just one book.
if (( $# == 0 )); then set -- *.pdf; fi
for book in "$@"; do
  dir="${book%.pdf}"
  mkdir -p "$dir"
  work=$(mktemp -d)
  pdftoppm -scale-to 1720 -jpeg -jpegopt quality=89 "$book" "$work/page"
  for page in "$work"/page-*.jpg; do
    index=${page##*-}
    number=${index%.jpg}
    printf -v dest '%s/page-%02d.jpg' "$dir" "$((10#$number))"
    mv "$page" "$dest"
  done
  rmdir "$work"
done
