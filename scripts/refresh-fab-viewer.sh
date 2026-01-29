#!/bin/bash
# Refresh fab-3d-viewer package from tarball
# Usage: ./scripts/refresh-fab-viewer.sh

set -e

TARBALL_PATH="/Users/pborgst/3Dviewer/trimble-web-apps/clients/dist/libs/packages/trimble-fab-3d-viewer/trimble-fab-3d-viewer-0.0.1.tgz"
WORKSPACE="/Users/pborgst/mepworkspace2/mepworkspace"

echo "========================================="
echo "  FAB 3D Viewer Refresh Script"
echo "========================================="
echo ""

# Check tarball exists and show timestamp
if [ ! -f "$TARBALL_PATH" ]; then
    echo "❌ Tarball not found at: $TARBALL_PATH"
    echo ""
    echo "Build it first:"
    echo "  cd /Users/pborgst/3Dviewer/trimble-web-apps/clients/libs/shared/fab-3d-viewer"
    echo "  npx vite build"
    echo "  cd /Users/pborgst/3Dviewer/trimble-web-apps/clients/dist/libs/packages/trimble-fab-3d-viewer"
    echo "  npm pack"
    exit 1
fi

echo "📦 Tarball: $(ls -lh "$TARBALL_PATH" | awk '{print $9, $6, $7, $8, "("$5")"}')"
echo ""

# Step 1: Stop dev server
echo "1️⃣  Stopping dev server..."
pkill -f "nx serve fabui-design" 2>/dev/null || true
sleep 1
echo "   ✓ Done"

# Step 2: Clear caches
echo "2️⃣  Clearing caches..."
cd "$WORKSPACE"
rm -rf node_modules/@trimble/fab-3d-viewer
rm -rf .nx/cache
rm -rf node_modules/.cache
rm -rf .angular/cache 2>/dev/null || true
echo "   ✓ Done"

# Step 3: Install tarball
echo "3️⃣  Installing tarball..."
tar -xzf "$TARBALL_PATH"
mv package node_modules/@trimble/fab-3d-viewer
echo "   ✓ Done"

# Step 4: Verify
echo "4️⃣  Verifying installation..."
MAIN_FILE=$(ls -la node_modules/@trimble/fab-3d-viewer/index-*.js 2>/dev/null | head -1)
if [ -n "$MAIN_FILE" ]; then
    SIZE=$(echo "$MAIN_FILE" | awk '{print $5}')
    echo "   ✓ Main bundle size: $SIZE bytes"
else
    echo "   ⚠️  Could not verify main bundle"
fi

# Step 5: Start dev server
echo "5️⃣  Starting dev server..."
npx nx serve fabui-design &
DEV_PID=$!
echo "   Started (PID: $DEV_PID)"

# Step 6: Wait for server
echo "6️⃣  Waiting for server to be ready..."
for i in {1..30}; do
    if curl -s -o /dev/null -w "" http://localhost:4200 2>/dev/null; then
        echo "   ✓ Server ready at http://localhost:4200"
        break
    fi
    sleep 1
    echo -n "."
done
echo ""

echo ""
echo "========================================="
echo "  ✅ DONE!"
echo "========================================="
echo ""
echo "Now in your browser:"
echo "  → Hard refresh: Cmd + Shift + R"
echo "  → Or close tab and reopen http://localhost:4200"
echo ""
