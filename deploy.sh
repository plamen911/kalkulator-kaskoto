#!/usr/bin/env bash
#
# Test, build and publish the Каското calculator on Cloudflare Pages:
#
#   ./deploy.sh              asks before it publishes
#   ./deploy.sh --yes        publishes without asking
#   ./deploy.sh --dry-run    tests and builds; publishes nothing
#
# A git push publishes nothing: the Pages project has no Git integration.
#
# Log in once with `npx wrangler@4 login`, or export CLOUDFLARE_API_TOKEN.
#
# The old script, which uploads to zastrahovaite.com and daike.eu over FTP, is on
# the branch `main`. Until the move is over, fixes for those two go out from there.
#
set -euo pipefail
cd "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

PROJECT="kaskoto"
SITE="https://kaskoto.pages.dev"   # the address Cloudflare gave the project
MAIN="https://daike.eu/kaskoto"    # what clients open; daike-router takes the files from SITE
API="https://api.zastrahovaite.com/api/v1/kaskoto"

die()  { echo "Error: $*" >&2; exit 1; }
step() { echo; echo "==> $*"; }
usage() { sed -n '3,9p' "$0" | sed 's/^# \{0,1\}//'; }

DRY_RUN=0 ASSUME_YES=0
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=1 ;;
    --yes)     ASSUME_YES=1 ;;
    -h|--help) usage; exit 0 ;;
    *)         usage >&2; die "unknown argument: $arg" ;;
  esac
done

# What is published must be in git. New files matter only where the build reads them.
step "Checking the files"
changes="$(git status --porcelain --untracked-files=no; git status --porcelain --untracked-files=all -- src public | grep '^??' || true)"
[[ -z "$changes" ]] || die "commit these first:
$changes"
COMMIT="$(git rev-parse HEAD)"
echo "    Commit: $(git log -1 --format='%h %s')"

step "Testing"
npm test

step "Building"
npm run build   # empties dist/ first
shopt -s nullglob
js_files=(dist/assets/index-*.js)
[[ -s dist/index.html && ${#js_files[@]} -eq 1 ]] || die "the build in dist/ is not complete"
# So that the check at the end recognises this very build.
sed -i.bak "s|</head>|<meta name=\"commit\" content=\"$COMMIT\"></head>|" dist/index.html
rm dist/index.html.bak
grep -qF "$COMMIT" dist/index.html || die "could not mark the build with its commit"
grep -qF 'src="./assets/' dist/index.html || die "the build would not work at daike.eu/kaskoto/"
grep -rqF "$API" dist/assets || die "the build does not use $API"
! grep -rqF "daike.eu/api" dist || die "the build still uses the old API on daike.eu"
echo "    The build uses $API"

if [[ $DRY_RUN -eq 1 ]]; then
  step "Dry run: nothing was published"
  exit 0
fi

# Without this the page opens, but shows no prices.
step "Checking that the API accepts $SITE"
curl -sS --fail --max-time 30 -o /dev/null -D - -H "Origin: $SITE" "$API" \
  | tr -d '\r' | grep -qixF "access-control-allow-origin: $SITE" \
  || die "the API does not accept $SITE. Add it to app.cors_allowed_origins in calc-api and deploy the API first."
echo "    It does."

if [[ $ASSUME_YES -ne 1 ]]; then
  answer=""
  read -r -p "Publish to $SITE? [y/N] " answer || true
  [[ "$answer" == [yY] || "$answer" == [yY][eE][sS] ]] || { echo "Nothing was published."; exit 0; }
fi

step "Publishing"
# --branch=main makes it the live version, whichever git branch this is.
npx --yes wrangler@4 pages deploy dist --project-name="$PROJECT" --branch=main \
  --commit-hash="$COMMIT" --commit-dirty=true

step "Checking $SITE"
for attempt in 1 2 3 4 5 6; do
  page="$(curl -sS --fail --max-time 20 "$SITE/" || true)"
  if [[ "$page" == *"$COMMIT"* ]]; then
    echo "    It serves this build."
    page="$(curl -sS --fail --max-time 20 "$MAIN/" || true)"
    if [[ "$page" == *"$COMMIT"* ]]; then
      echo "    So does $MAIN/"
    else
      echo "    Warning: $MAIN/ does not serve it yet. Open it in a minute; if it is still old, see daike-router." >&2
    fi
    exit 0
  fi
  [[ $attempt -eq 6 ]] || sleep 5
done
die "published, but $SITE does not serve this build yet. Open it in a minute and check."
