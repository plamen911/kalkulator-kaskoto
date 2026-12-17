#!/usr/bin/env bash
#
# Build the widget and ship it to one or both sites:
#
#   ./deploy.sh zastra             zastrahovaite.com (WordPress)
#   ./deploy.sh daike              daike.eu/c/kaskoto (Laravel)
#   ./deploy.sh all                both
#
#   --dry-run    build and show what would change; writes nothing to the servers
#   --yes        do not ask before uploading
#
# For each site: download the live files, show which ones differ, ask, back them
# up to deploy-backups/, upload under temporary names, read them back to verify,
# and only then rename them into place.
#
#   zastra  keeps the filenames the WP page enqueues
#           (index-272d8621.css / index-d6cff7fc.js).
#   daike   uses index.css / index.js, also copies them to LOCAL_PATH inside the
#           Laravel project (commit them there), and purges them from Cloudflare.
#
# FTP is always encrypted and the server certificate is checked. The servers
# present SuperHosting's certificate, so its name is FTP_TLS_NAME and not the
# site's domain.
#
# Credentials live in deploy.env (gitignored) — never commit them.
#
set -euo pipefail
umask 022

cd "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

die()  { echo "Error: $*" >&2; exit 1; }
step() { echo; echo "==> $*"; }
usage() { sed -n '3,11p' "$0" | sed 's/^# \{0,1\}//'; }

# --- Arguments --------------------------------------------------------------
TARGETS="" DRY_RUN=0 ASSUME_YES=0
for arg in "$@"; do
  case "$arg" in
    zastra|daike) [[ " $TARGETS " == *" $arg "* ]] || TARGETS="$TARGETS $arg" ;;
    all)          TARGETS="zastra daike" ;;
    --dry-run)    DRY_RUN=1 ;;
    --yes)        ASSUME_YES=1 ;;
    -h|--help)    usage; exit 0 ;;
    *)            usage >&2; die "unknown argument: $arg" ;;
  esac
done
[[ -n "$TARGETS" ]] || { usage >&2; die "choose a site: zastra, daike or all"; }

# --- Settings ---------------------------------------------------------------
[[ -f deploy.env ]] || die "deploy.env not found. It needs the ZASTRA_*, DAIKE_*, CF_* and LOCAL_PATH variables."
# shellcheck source=/dev/null
source ./deploy.env
FTP_TLS_NAME="${FTP_TLS_NAME:-ftp.superhosting.bg}"

WORK="$(mktemp -d)"   # private to this user; holds the FTP login for curl
trap 'rm -rf "$WORK"' EXIT

require() {
  local name
  for name in "$@"; do [[ -n "${!name:-}" ]] || die "$name is not set in deploy.env"; done
}

# Sets the variables the functions below use for one site.
select_target() {
  TARGET="$1"
  case "$TARGET" in
    zastra)
      require ZASTRA_FTP_HOST ZASTRA_FTP_USER ZASTRA_FTP_PASS
      HOST="$ZASTRA_FTP_HOST" USER_="$ZASTRA_FTP_USER" PASS="$ZASTRA_FTP_PASS"
      # Relative to the FTP root, which is the WordPress docroot.
      REMOTE_DIR="${ZASTRA_REMOTE_DIR:-/wp-includes/js/kaskoto}"
      WEB_BASE="https://zastrahovaite.com/wp-includes/js/kaskoto"
      CSS_NAME="index-272d8621.css" JS_NAME="index-d6cff7fc.js" ;;
    daike)
      require DAIKE_FTP_HOST DAIKE_FTP_USER DAIKE_FTP_PASS LOCAL_PATH CF_API_TOKEN CF_ZONE_ID
      HOST="$DAIKE_FTP_HOST" USER_="$DAIKE_FTP_USER" PASS="$DAIKE_FTP_PASS"
      REMOTE_DIR="${DAIKE_REMOTE_DIR:-/public_html/public/c/kaskoto-assets}"
      WEB_BASE="${DAIKE_ASSET_URL_BASE:-https://daike.eu/c/kaskoto-assets}"
      CSS_NAME="index.css" JS_NAME="index.js" ;;
  esac
  LIVE="$WORK/$TARGET"
  mkdir -p "$LIVE"
  # In a file, so that the password never shows up in the process list.
  ( umask 077
    printf 'user = "%s:%s"\nconnect-to = "%s:21:%s:21"\nssl-reqd\n' \
      "$(quote "$USER_")" "$(quote "$PASS")" "$FTP_TLS_NAME" "$HOST" > "$WORK/ftp.conf" )
}

quote() { printf '%s' "$1" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g'; }

# ftp <remote file or empty for the folder> [curl options]
ftp() {
  local name="$1"; shift
  curl -sS --fail --connect-timeout 20 --max-time 300 -K "$WORK/ftp.conf" "$@" \
    "ftp://${FTP_TLS_NAME}${REMOTE_DIR}/${name}"
}

source_of() { if [[ "$1" == "$CSS_NAME" ]]; then echo "$SRC_CSS"; else echo "$SRC_JS"; fi; }

# --- One site ---------------------------------------------------------------
# Downloads the live files and sets CHANGED to the names that differ.
compare_with_live() {
  local name
  CHANGED=""
  # CSS first: if something goes wrong in between, the old JS is still in place.
  for name in "$CSS_NAME" "$JS_NAME"; do
    # The files must exist already: a missing one means a wrong folder.
    ftp "$name" -o "$LIVE/$name" \
      || die "cannot read $REMOTE_DIR/$name on $HOST. Nothing was changed on $TARGET."
    if cmp -s "$LIVE/$name" "$(source_of "$name")"; then
      echo "    same      $name"
    else
      echo "    changed   $name"
      CHANGED="$CHANGED $name"
    fi
  done
}

upload_changed() {
  local name backup
  backup="deploy-backups/$(date +%Y%m%d-%H%M%S)-$TARGET"
  mkdir -p deploy-backups
  mkdir "$backup"   # fails if it exists, so a backup is never overwritten
  cp "$LIVE/$CSS_NAME" "$LIVE/$JS_NAME" "$backup/"
  echo "    Backup: $backup"

  for name in $CHANGED; do
    ftp "$name.new" -T "$(source_of "$name")" \
      || die "upload of $name failed. The live files on $TARGET were not changed."
    ftp "$name.new" -o "$LIVE/$name.check" \
      || die "cannot read back $name. The live files on $TARGET were not changed."
    cmp -s "$LIVE/$name.check" "$(source_of "$name")" \
      || die "$name arrived damaged. The live files on $TARGET were not changed."
    echo "    Uploaded and verified: $name"
  done

  for name in $CHANGED; do
    ftp "" -o /dev/null -Q "RNFR $REMOTE_DIR/$name.new" -Q "RNTO $REMOTE_DIR/$name" \
      || die "could not switch $name on $TARGET. Run the same command again; the previous files are in $backup."
    echo "    Live: $name"
  done
}

# Without this, Cloudflare keeps serving the old files (stable names) for hours.
purge_cloudflare() {
  local response
  ( umask 077; printf 'header = "Authorization: Bearer %s"\n' "$(quote "$CF_API_TOKEN")" > "$WORK/cf.conf" )
  response="$(curl --fail -sS --max-time 60 -K "$WORK/cf.conf" -X POST \
    "https://api.cloudflare.com/client/v4/zones/${CF_ZONE_ID}/purge_cache" \
    -H "Content-Type: application/json" \
    --data "{\"files\":[\"$WEB_BASE/$JS_NAME\",\"$WEB_BASE/$CSS_NAME\"]}")" || response=""
  [[ "$response" == *'"success":true'* || "$response" == *'"success": true'* ]] \
    || die "the files are live, but the Cloudflare purge failed. Run the same command again to retry it. $response"
  echo "    Cloudflare cache purged."
}

# True when visitors get the new files.
web_is_current() {
  local name
  for name in "$CSS_NAME" "$JS_NAME"; do
    curl -sS --fail --max-time 60 -A 'Mozilla/5.0' -o "$LIVE/$name.web" "$WEB_BASE/$name" || return 1
    cmp -s "$LIVE/$name.web" "$(source_of "$name")" || return 1
  done
}

deploy_target() {
  select_target "$1"
  step "$TARGET: comparing with the live files"
  compare_with_live

  if [[ $DRY_RUN -eq 1 ]]; then
    echo "    Dry run: nothing was changed."
    return
  fi

  if [[ -n "$CHANGED" ]]; then
    if [[ $ASSUME_YES -ne 1 ]]; then
      local answer=""
      read -r -p "    Upload to $TARGET? [y/N] " answer || true
      [[ "$answer" == [yY] || "$answer" == [yY][eE][sS] ]] || { echo "    Skipped."; return; }
    fi
    upload_changed
  else
    echo "    The server already has this build."
  fi

  if [[ "$TARGET" == daike ]]; then
    mkdir -p "$LOCAL_PATH"
    cp -f "$SRC_CSS" "$LOCAL_PATH/$CSS_NAME"
    cp -f "$SRC_JS" "$LOCAL_PATH/$JS_NAME"
    echo "    Copied to $LOCAL_PATH (commit it in the Laravel project if it changed)."
    # Also after "already has this build": an earlier purge may have failed.
    if [[ -n "$CHANGED" ]] || ! web_is_current; then purge_cloudflare; fi
  fi

  web_is_current || die "the upload is done, but $WEB_BASE does not serve the new files yet. Check the site."
  echo "    Checked: $WEB_BASE serves this build."
}

# --- Build ------------------------------------------------------------------
step "Building"
[[ -z "$(git status --porcelain --untracked-files=no)" ]] \
  || echo "WARNING: there are uncommitted changes, and they will be part of this build."
echo "    Commit: $(git log -1 --format='%h %s')"
npm run build

# Vite empties dist/ and hashes the filenames, so there is exactly one of each.
shopt -s nullglob
css_files=(dist/assets/index-*.css)
js_files=(dist/assets/index-*.js)
[[ ${#css_files[@]} -eq 1 ]] || die "expected exactly 1 CSS file in dist/assets, found ${#css_files[@]}"
[[ ${#js_files[@]} -eq 1 ]] || die "expected exactly 1 JS file in dist/assets, found ${#js_files[@]}"
SRC_CSS="${css_files[0]}" SRC_JS="${js_files[0]}"
[[ -s "$SRC_CSS" && -s "$SRC_JS" ]] || die "the build produced an empty file"

# --- Deploy -----------------------------------------------------------------
for target in $TARGETS; do deploy_target "$target"; done
step "Done"
