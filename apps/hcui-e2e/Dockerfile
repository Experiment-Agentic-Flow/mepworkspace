# syntax=docker/dockerfile:1
# ──────────────────────────────────────────────────────────────────────────────
# hcui-e2e Playwright Docker image (Option 1 — Microsoft official image)
#
# Build context: monorepo root  (c:\...\mepworkspace)
# Playwright version must match apps/hcui-e2e/package.json (1.52.0).
#
# BUILD (from mepworkspace\):
#   docker buildx build `
#     --secret id=npmrc,src=.npmrc `
#     -f apps/hcui-e2e/Dockerfile `
#     -t estmep-playwright .
#
# RUN:
#   docker run --rm `
#     -e CI=true `
#     -e AppConfigConnStr="<azure-app-config-connection-string>" `
#     -e AZURE_CLIENT_ID="<service-principal-client-id>" `
#     -e AZURE_CLIENT_SECRET="<service-principal-secret>" `
#     -e AZURE_TENANT_ID="<tenant-id>" `
#     -v "${PWD}/dist/playwright-report:/app/dist/playwright-report" `
#     -v "${PWD}/apps/hcui-e2e/test-results:/app/apps/hcui-e2e/test-results" `
#     estmep-playwright
#
# The four Azure env vars mirror the Bitbucket Repository Variables documented
# in bitbucket-pipelines.yml. They are NEVER baked into the image.
# ──────────────────────────────────────────────────────────────────────────────

FROM mcr.microsoft.com/playwright:v1.52.0-noble

# /app mirrors the monorepo root so that relative paths in tsconfig.json resolve:
#   apps/hcui-e2e/tsconfig.json extends "../../tsconfig.base.json"
#   → resolves to /app/tsconfig.base.json  ✓
WORKDIR /app

# ── 1. Inject corporate root CA bundle ───────────────────────────────────────
# MUST come before any network step (npm install, playwright install).
# The Netskope proxy intercepts TLS and re-signs with a corporate root CA.
# Linux containers don't inherit the Windows cert store, so both Node.js and
# Playwright's bundled Chromium reject those connections without this bundle.
#
# corporate-ca-bundle.pem is committed to the repo (public certs only, no
# private keys). Regenerate it when corporate CAs are rotated by running:
#   scripts/export-corporate-cas.ps1   (or see Dockerfile header for the
#   one-liner in the "RUN:" block comments above)
COPY apps/hcui-e2e/corporate-ca-bundle.pem /usr/local/share/ca-certificates/corporate-ca-bundle.crt
# update-ca-certificates registers with OpenSSL (used by Node.js).
# certutil registers with the NSS shared database that Chromium reads at runtime.
RUN update-ca-certificates && \
    apt-get update && \
    apt-get install -y --no-install-recommends libnss3-tools && \
    mkdir -p /root/.pki/nssdb && \
    certutil -N --empty-password -d /root/.pki/nssdb && \
    certutil -A -n "corporate-ca-bundle" -t "CT,," \
      -i /usr/local/share/ca-certificates/corporate-ca-bundle.crt \
      -d /root/.pki/nssdb && \
    rm -rf /var/lib/apt/lists/*
ENV NODE_EXTRA_CA_CERTS=/usr/local/share/ca-certificates/corporate-ca-bundle.crt

# ── 2. Install Node dependencies (hcui-e2e only, NOT the full monorepo) ───────
# apps/hcui-e2e/package.json declares only the 4 packages the test suite
# actually imports (@playwright/test + 3 @azure/* packages). This bypasses the
# monorepo root package.json, which references a local .tgz file unavailable
# inside the container.
#
# package-lock.json is committed alongside package.json so npm ci gives a
# fully reproducible, deterministic install.
#
# .npmrc is bind-mounted via BuildKit --secret so the Trimble Artifactory auth
# token is NEVER written into any image layer.
COPY apps/hcui-e2e/package.json apps/hcui-e2e/package-lock.json ./
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc \
    npm ci --no-fund --no-audit

# ── 3. Install the exact Playwright-bundled Chromium ─────────────────────────
# --with-deps ensures any missing system libraries are also installed.
RUN npx playwright install chromium --with-deps

# ── 4. Copy tsconfig.base.json from monorepo root ─────────────────────────────
# Required because apps/hcui-e2e/tsconfig.json extends ../../tsconfig.base.json.
# Placing it at /app/tsconfig.base.json satisfies that relative path.
COPY tsconfig.base.json ./

# ── 5. Copy the test suite source ─────────────────────────────────────────────
# .auth/ and test-results/ are excluded by .dockerignore — they must be
# generated fresh inside the container by the EstMep-setup project.
COPY apps/hcui-e2e/ ./apps/hcui-e2e/

# ── 6. Working directory for test execution ───────────────────────────────────
# playwright.config.ts resolves config/, .auth/, and global-setup.ts
# relative to this directory. Node.js will find node_modules by traversing
# up to /app/node_modules automatically.
WORKDIR /app/apps/hcui-e2e

# ── 7. Default command — mirrors the Bitbucket pipeline run-tests step ────────
# EstMep-setup runs first (produces .auth/ProjectOwner.json), then
# EstMep-ProjectOwner consumes it. The `dependencies` field in playwright.config.ts
# enforces this ordering automatically.
CMD ["npx", "playwright", "test", \
     "--project=EstMep-setup", \
     "--project=EstMep-ProjectOwner"]
