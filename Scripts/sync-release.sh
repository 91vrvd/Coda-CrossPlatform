#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Sync release helper: bumps Windows/Android version, verifies build, pushes tag to trigger CI,
# and optionally syncs version labels on 91vrvd/91vrvd profile README.md.
# Usage: bash Scripts/sync-release.sh <cross_version> [apple_version]
set -euo pipefail

CROSS_VER="${1:-}"
APPLE_VER="${2:-}"
if [ -z "$CROSS_VER" ]; then
  echo "Usage: bash Scripts/sync-release.sh <cross_version> [apple_version]"
  echo "Example: bash Scripts/sync-release.sh 1.6.0 1.6.0"
  exit 1
fi

CROSS_VER="${CROSS_VER#v}"
APPLE_VER="${APPLE_VER#v}"
REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$REPO_ROOT"

# Compute monotonic Android versionCode from semver (major*10000 + minor*100 + patch)
VER_CODE=$(node -e "const [a=0,b=0,c=0]='${CROSS_VER}'.split('.').map(n=>parseInt(n,10)||0); console.log(a*10000+b*100+c);")
echo "==> Updating version to ${CROSS_VER} (Android versionCode=${VER_CODE})"

node -e "
const fs = require('fs');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
pkg.version = '${CROSS_VER}';
fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
let gradle = fs.readFileSync('android/app/build.gradle', 'utf8');
gradle = gradle.replace(/versionCode\s+\d+/, 'versionCode ${VER_CODE}');
gradle = gradle.replace(/versionName\s+\"[^\"]+\"/, 'versionName \"${CROSS_VER}\"');
fs.writeFileSync('android/app/build.gradle', gradle);
"

echo "==> Running local verification (Electron syntax + Vite build)"
npm run check:electron
npm run build

echo "==> Committing and pushing v${CROSS_VER} to trigger Windows & Android CI"
git add package.json android/app/build.gradle
git commit -m "release(v${CROSS_VER}): sync release for Windows 10/11 & Android 8.0+"
git push origin main
git tag -f -a "v${CROSS_VER}" -m "Coda Studio Cross-Platform v${CROSS_VER} (Windows 10/11 & Android 8.0+)"
git push -f origin "v${CROSS_VER}"

echo "==> Syncing GitHub profile README (91vrvd/91vrvd)"
python3 - <<PY
import base64, json, re, subprocess

raw = json.loads(subprocess.check_output(["gh", "api", "repos/91vrvd/91vrvd/contents/README.md"]))
sha = raw["sha"]
text = base64.b64decode(raw["content"]).decode("utf-8")

# Update CrossPlatform version label
text = re.sub(r"\[下载 v[0-9.]+\]\(https://github\.com/91vrvd/Coda-CrossPlatform/releases/latest\)", f"[下载 v${CROSS_VER}](https://github.com/91vrvd/Coda-CrossPlatform/releases/latest)", text)
text = re.sub(r"\[Download v[0-9.]+\]\(https://github\.com/91vrvd/Coda-CrossPlatform/releases/latest\)", f"[Download v${CROSS_VER}](https://github.com/91vrvd/Coda-CrossPlatform/releases/latest)", text)

if "${APPLE_VER}":
    text = re.sub(r"\[下载 v[0-9.]+\]\(https://github\.com/91vrvd/Coda/releases/latest\)", f"[下载 v${APPLE_VER}](https://github.com/91vrvd/Coda/releases/latest)", text)
    text = re.sub(r"\[Download v[0-9.]+\]\(https://github\.com/91vrvd/Coda/releases/latest\)", f"[Download v${APPLE_VER}](https://github.com/91vrvd/Coda/releases/latest)", text)

payload = json.dumps({
    "message": "chore: sync Coda CrossPlatform v${CROSS_VER} release link on profile README",
    "content": base64.b64encode(text.encode("utf-8")).decode("ascii"),
    "sha": sha,
})
subprocess.run(["gh", "api", "-X", "PUT", "repos/91vrvd/91vrvd/contents/README.md", "--input", "-"], input=payload.encode("utf-8"), check=True, stdout=subprocess.DEVNULL)
print("Updated 91vrvd/91vrvd README.md successfully!")
PY

echo "==> All synced! Check builds at https://github.com/91vrvd/Coda-CrossPlatform/actions"
