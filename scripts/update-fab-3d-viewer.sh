#!/bin/bash
# Script to update the @trimble/fab-3d-viewer package from trimble-web-apps monorepo
# Usage: ./scripts/update-fab-3d-viewer.sh [--no-serve]
#
# Options:
#   --no-serve    Skip starting the dev server (just update the tarball)
#   --force       Force update even if tarball hasn't changed

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_DIR="$(dirname "$SCRIPT_DIR")"
SOURCE_TARBALL="/Users/pborgst/3Dviewer/trimble-web-apps/clients/dist/libs/packages/trimble-fab-3d-viewer/trimble-fab-3d-viewer-0.0.1.tgz"
DEST_TARBALL="$WORKSPACE_DIR/apps/fabui/src/packages/trimble-fab-3d-viewer.tgz"

# Parse arguments
NO_SERVE=false
FORCE=false
for arg in "$@"; do
    case $arg in
        --no-serve) NO_SERVE=true ;;
        --force) FORCE=true ;;
    esac
done

echo "🔄 Updating @trimble/fab-3d-viewer package..."

# Check if source tarball exists
if [ ! -f "$SOURCE_TARBALL" ]; then
    echo "❌ Source tarball not found at: $SOURCE_TARBALL"
    echo "   Please build the tarball first in trimble-web-apps"
    exit 1
fi

# Show tarball info
echo "📦 Source tarball:"
ls -la "$SOURCE_TARBALL"
SOURCE_HASH=$(shasum "$SOURCE_TARBALL" | awk '{print $1}')
echo "   Hash: $SOURCE_HASH"

# Check if different from installed
NEEDS_UPDATE=true
if [ -f "$DEST_TARBALL" ] && [ "$FORCE" = false ]; then
    DEST_HASH=$(shasum "$DEST_TARBALL" | awk '{print $1}')
    if [ "$SOURCE_HASH" = "$DEST_HASH" ]; then
        echo "✅ Tarball is already up to date (use --force to update anyway)"
        NEEDS_UPDATE=false
    else
        echo "📦 Installed tarball hash: $DEST_HASH"
        echo "   Tarballs are different, updating..."
    fi
fi

if [ "$NEEDS_UPDATE" = true ]; then
    # Copy tarball
    echo "📋 Copying tarball..."
    cp "$SOURCE_TARBALL" "$DEST_TARBALL"

    # Generate and update integrity hash
    echo "🔐 Generating integrity hash..."
    cd "$WORKSPACE_DIR"
    INTEGRITY=$(shasum -a 512 "$DEST_TARBALL" | awk '{print $1}' | xxd -r -p | base64)
    echo "   Integrity: sha512-$INTEGRITY"

    # Update package-lock.json
    echo "📝 Updating package-lock.json..."
    sed -i '' "s|\"integrity\": \"sha512-.*==\"|\"integrity\": \"sha512-$INTEGRITY\"|" package-lock.json

    # Extract to node_modules
    echo "📦 Extracting to node_modules..."
    rm -rf node_modules/@trimble/fab-3d-viewer
    mkdir -p node_modules/@trimble/fab-3d-viewer
    tar -xzf "$DEST_TARBALL" -C node_modules/@trimble/fab-3d-viewer --strip-components=1
fi

# Clear caches
echo "🧹 Clearing caches..."
cd "$WORKSPACE_DIR"
rm -rf .angular
rm -rf .nx/cache
rm -rf dist/apps/fabui-design

# Kill any running server on port 4200
echo "🛑 Stopping any running server on port 4200..."
lsof -ti:4200 | xargs kill -9 2>/dev/null || true

if [ "$NO_SERVE" = true ]; then
    echo ""
    echo "✅ Done! @trimble/fab-3d-viewer has been updated."
    echo ""
    echo "To start the server manually:"
    echo "  npx nx serve fabui-design"
    exit 0
fi

# Start the dev server
echo "🚀 Starting dev server..."
cd "$WORKSPACE_DIR"
npx nx serve fabui-design &
SERVER_PID=$!

# Wait for server to be ready
echo "⏳ Waiting for server to be ready..."
MAX_ATTEMPTS=60
ATTEMPT=0
while [ $ATTEMPT -lt $MAX_ATTEMPTS ]; do
    if curl -s -o /dev/null -w "%{http_code}" http://localhost:4200 2>/dev/null | grep -q "200"; then
        echo ""
        echo "✅ Server is ready at http://localhost:4200"
        echo ""
        echo "🎉 Done! @trimble/fab-3d-viewer has been updated and server is running."
        echo ""
        echo "Next steps:"
        echo "  • Hard refresh the browser (Cmd+Shift+R)"
        echo "  • Server PID: $SERVER_PID"
        exit 0
    fi
    ATTEMPT=$((ATTEMPT + 1))
    echo -n "."
    sleep 2
done

echo ""
echo "⚠️  Server started but may still be compiling..."
echo "   Check http://localhost:4200 in a moment."
echo "   Server PID: $SERVER_PID"
