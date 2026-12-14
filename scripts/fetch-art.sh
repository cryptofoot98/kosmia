#!/bin/sh
# The paintings (public/art, about 80 MB, and the place and sub-page paintings in public/k/a) can be left out of a
# deploy upload, which then stays small enough to go through: the upload carries a FETCH file in each left-out folder
# instead, naming the commit (line 1) and how many files that folder holds at that commit (line 2), and the build
# fetches that commit's folder from GitHub (the repository is public).
# Run by Netlify before build-config.sh. Without FETCH files it does nothing. If the paintings cannot be fetched the
# build fails, so the live site is never replaced by one without them.
set -eu
root="$(cd "$(dirname "$0")/.." && pwd)"
for dir in public/art public/k/a; do
  mark="$root/$dir/FETCH"
  [ -f "$mark" ] || continue
  sha="$(sed -n 1p "$mark" | tr -d '\r')"
  want="$(sed -n 2p "$mark" | tr -d '\r')"
  echo "fetch-art: fetching $dir at $sha"
  curl -fsSL --retry 3 "https://codeload.github.com/cryptofoot98/kosmia/tar.gz/$sha" |
   tar -xz -C "$root" --strip-components=1 "kosmia-$sha/$dir"
  rm -f "$mark"
  got="$(find "$root/$dir" -type f | wc -l | tr -d ' ')"
  if [ "$got" -lt "$want" ]; then
    echo "fetch-art: expected $want files in $dir, found $got" >&2
    exit 1
  fi
  echo "fetch-art: $dir has $got files"
done
