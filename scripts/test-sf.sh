#!/usr/bin/env bash
set -euo pipefail

# Carga y exporta las variables del .env
set -a
source "$(dirname "$0")/../.env"
set +a

SF_ARGS="--env SF_LOGIN_URL=$SF_LOGIN_URL \
         --env SF_CLIENT_ID=$SF_CLIENT_ID \
         --env SF_CLIENT_SECRET=$SF_CLIENT_SECRET \
         --env SF_API_VERSION=$SF_API_VERSION"

mkdir -p reports/data

PASS=0
FAIL=0

for f in dist/sf-*.test.js; do
  echo ""
  echo "▶ Running $f"
  if k6 run $SF_ARGS "$f"; then
    PASS=$((PASS + 1))
  else
    FAIL=$((FAIL + 1))
  fi
done

echo ""
echo "================================"
echo "  SF contract tests finished"
echo "  ✓ passed: $PASS  ✗ failed: $FAIL"
echo "================================"
echo ""

# Genera el reporte único combinado y lo abre
node scripts/generate-report.js
echo "📄 Opening reports/sf-report.html"
open reports/sf-report.html

[ $FAIL -eq 0 ]
