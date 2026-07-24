# SXMobile

**MepWorkspace Trigger**  
[![Build Status](https://builddashboardservice.mepdevelopment.com/api/build/MEPPTF-V2PWTS-latest)](https://bamboo.trimble.tools/browse/MEPPTF-V2PWTS/latest)  
[![Build Status](https://builddashboardservice.mepdevelopment.com/api/history/MEPPTF-V2PWTS)](https://bamboo.trimble.tools/browse/MEPPTF-V2PWTS/latest)  
**WorkspaceSXMobile**  
[![Build Status](https://builddashboardservice.mepdevelopment.com/api/build/MEPPTF-PCSXM-latest)](https://bamboo.trimble.tools/browse/MEPPTF-PCSXM/latest)  
[![Build Status](https://builddashboardservice.mepdevelopment.com/api/history/MEPPTF-PCSXM)](https://bamboo.trimble.tools/browse/MEPPTF-PCSXM)

SXMobile is an Angular application in the MEP Workspace Monorepo focused on mobile-first workflows for product search, quick list management, and requisition submission.

**Table of contents:** [Overview](#overview) | [Architecture](#architecture) | [Getting Started](#getting-started) | [Licensing](#licensing) | [Deployment](#deployment) | [Service Links](#service-links) | [Logs](#logs) | [DevOps](#devops) | [Documentation](#documentation) | [Team](#team)

## Overview <a name="overview" id="overview"></a>

SXMobile provides a mobile-first experience that helps field and office teams efficiently search products, build and manage Quick Lists, and submit requisitions with the key details needed to move work forward.

It supports practical workflows such as:

- Browsing projects (sourced from TSL - Trade Service Live) and opening purchase/preset lists.
- Searching products and applying filters/sort.
- Switching industry context where applicable.
- Managing a Quick List, including custom items.
- Submitting requisitions with delivery address, need-by date, and comments.
- Viewing and interacting with requisitions in mobile-oriented screens.

## Architecture <a name="architecture" id="architecture"></a>

SXMobile follows the Nx layered model used in this workspace: application shell + domain libraries split by `feature`, `data-access`, and `model` responsibilities.

```text
App shell:
apps/sxmobile -> routing/bootstrap -> domain feature libraries

Domain flow (example):
feature components -> facade (data-access) -> ngrx actions/effects/reducer -> services -> backend APIs

Shared capabilities:
libs/shared/* and libs/sxmobile/shared/* provide cross-cutting UI, auth, navigation, logging, and models.
```

### Why this architecture?

- **Separation of concerns:** UI behavior, state orchestration, and API calls are isolated.
- **Consistency:** Domain patterns repeat across Projects, Quick List, and Requisitions.
- **Scalability:** New features fit existing Nx library boundaries.
- **Maintainability:** Teams can evolve libraries independently with controlled dependencies.
- **Testability:** Feature and data-access layers are covered with focused unit tests.

## Getting Started <a name="getting-started" id="getting-started"></a>

### Quick Start

```bash
# Configure .npmrc first (from workspace root)
.\npmrc.config.ps1

# During setup, enter:
# - your Trimble email
# - your Artifactory API key (from your Artifactory user profile)

# Install dependencies
npm ci --legacy-peer-deps

# Run SXMobile locally
npx nx serve sxmobile

# or
npm start sxmobile

# Run all tests for sxmobile
npx nx run-many --target=test --projects=sxmobile*

# Same command (short flags)
npx nx run-many -t test -p "sxmobile*"

# Run all sxmobile tests in parallel (faster overall execution)
# --parallel=5 means up to 5 test tasks run at the same time
npx nx run-many --target=test --projects="sxmobile*" --parallel=5

# Same command (short flags)
npx nx run-many -t test -p "sxmobile*" --parallel=5

#Run tests for apps/sxmobile
npx nx test sxmobile

For each component/library in this workspace, you can also find the exact test command in that component/library `README.md`.
# Run tests for a single component/spec file
Example: npx nx test sxmobile-shared-data-access

# Run tests with code coverage
npx nx test sxmobile --codeCoverage

# Lint
npx nx lint sxmobile
```

Coverage and test reports are generated under `testreports/sxmobile`:

- HTML test report: `testreports/sxmobile/sxmobile.html`
- Coverage report (HTML): `testreports\sxmobile\coverage/index.html`

### Build by Environment

Note: `stg`, `prod-eu`, and `prod` build configurations are intended for local compile/build validation. They confirm that the app builds without errors for each target environment.

```bash
npx nx build sxmobile --configuration=dev
npx nx build sxmobile --configuration=stg
npx nx build sxmobile --configuration=prod-eu
npx nx build sxmobile --configuration=prod
```

When using `npx nx serve sxmobile --configuration=<env>` locally, the app opens on localhost first, then redirects to the configured environment URL (for example `dev`, `stg`, or `prod`).

```bash
npx nx serve sxmobile --configuration=dev
npx nx serve sxmobile --configuration=stg
npx nx serve sxmobile --configuration=prod-eu
npx nx serve sxmobile --configuration=prod
```

### Install on Desktop

SXMobile can be installed on your computer directly from the browser.
When the app is open, use the `Install/Download` icon shown in the browser address bar, then confirm installation.

You can use the installed app when you verify or work on SXMobile in local and in other environments or you can open SXMobile locally in the browser, without installing it.

### Full Setup Guide

See [Workspace README](../../README.md) for workspace-wide prerequisites, setup, and conventions.

## Licensing <a name="licensing" id="licensing"></a>

SXMobile uses multiple license layers:

- **Product entitlement license (business access):**
  - Business access requires one of these license paths: **TSL license** or **Mobile (EMS) license**.
  - Primary flow checks Mobile/EMS license (configured via `licenseFeatures`) through shared `mep-license` data-access.
  - If no valid Mobile/EMS license is found, fallback checks TSL entitlement (`TSO Entitlement`) via `LicenseApiService`.
- **UI license (technical dependencies):**
  - **DevExtreme** is used directly in SXMobile and validated at app startup (`validateDevExtremeLicense()`).
  - License key files are generated at install time by workspace scripts (`setup-dx.mjs`, `setup-wijmo.mjs`) using environment variables (`DEVEXTREME_LICENSE_KEY`, `WIJMO_LICENSE_KEY`) or CI secrets.

For SXMobile, the DevExtreme license is required for production deployments. Local development does not require a DevExtreme production license key.

## Deployment <a name="deployment" id="deployment"></a>

| Environment | Trigger                                        | Branch Flow                               | Tag Rule                                                                                       |
| ----------- | ---------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------- |
| DEV         | Merge event                                    | merge into `develop`                      | Not required                                                                                   |
| STG         | Merge event                                    | merge from `develop` into `main/sxmobile` | tag latest commit on `main/sxmobile` using `sxmobile/stg/<year>/<week-number>/<deploy-number>` |
| PROD        | Tag event + Spinnaker manual judgment approval | tag latest commit on `main/sxmobile`      | `sxmobile/prod/<year>/<week-number>/<deploy-number>`                                           |

**STG merge flow (recommended)**:

- Go to [Bitbucket](https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse)
- Create pull request from **develop** branch to **main/sxmobile** branch
- Merge pull request after it was approved by 2 colleagues
- Change branch to [main/sxmobile](https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse?at=refs%2Fheads%2Fmain%2Fsxmobile)
- Find your latest commit and add specific tag

**Production policy:** Before any PROD deployment, discuss with [Kathi Oke](mailto:kathi_oke@trimble.com) to decide whether the deployment should proceed. If the deployment is performed, notify her afterward.

**PROD tag example:** `sxmobile/prod/2026/10/1`

**STG tag example:** `sxmobile/stg/2026/10/1`

Tag format explanation:

- `2026` = release year
- `10` = week number in that year
- `1` = deployment sequence number for that week

## Application Links <a name="application-links" id="application-links"></a>

### UI Environments

| Environment | URL                                                 |
| ----------- | --------------------------------------------------- |
| DEV         | [View](https://dev-sxmobile.trimbleplatform.ninja/) |
| STG         | [View](https://stg-sxmobile.trimbleplatform.ninja)  |
| PROD        | [View](https://supplierxchangefield.trimble.com/)   |

## Logs <a name="logs" id="logs"></a>

- Frontend errors: browser DevTools (Console + Network).
- Workspace test output: `testreports/sxmobile`.

## DevOps <a name="devops" id="devops"></a>

- Bamboo Build Plan: [Workspace Trigger](https://bamboo.trimble.tools/browse/MEPPTF-V2PWTS-3649) | [WorkspaceSupplierXchangeMobile](https://bamboo.trimble.tools/browse/MEPPTF-PCSXM)
- Spinnaker Pipeline: [SXMobile](https://spinnaker.mepdevops.com/#/applications/mep-platform-portals/executions/01JVCHETKCXDY674C9WC191MJM?pipeline=sxmobile&stage=21&step=0&details=manualJudgment)
- Mend Security Scan: [View](https://saas.whitesourcesoftware.com/app/orgs/Trimble%2C%20Inc./applications/summary?project=edfaa96b-6c82-44f4-a1ab-19a3744de5a3)
- SonarQube Scan: [Libs](https://sonar.trimble.tools/code?id=MEP.Platform%3AMonorepo&selected=MEP.Platform%3AMonorepo%3Alibs%2Fsxmobile) | [Apps](https://sonar.trimble.tools/code?id=MEP.Platform%3AMonorepo&selected=MEP.Platform%3AMonorepo%3Aapps%2Fsxmobile)

### Design

- [Figma - SX Mobile Field App](https://www.figma.com/design/JOCpUO4z3NKLhMfE4NBrgP/SX---Mobile-Field-App?node-id=4286-25211&t=4oUuV31vGJNuvdVZ-1)

### Gainsight

| Service           | URL                               | Notes                                                                                             |
| ----------------- | --------------------------------- | ------------------------------------------------------------------------------------------------- |
| Gainsight&nbsp;PX | [View](https://app.aptrinsic.com) | Search for the application 'Supplier Xchange Mobile'. If you don't have access, ask your manager. |

## Documentation <a name="documentation" id="documentation"></a>

- [Regression testing](https://docs.google.com/spreadsheets/d/1FmmaiN6KgfCeSETZHgpj1B5aaaPRHcOB73tf1qHdS64/edit?usp=sharing)
- [Testing Guide (Google Doc)](https://docs.google.com/document/d/11TkyVtz2z7Q6U9tetHWok0drB44wMRrFHfVCcJvVh30/edit?tab=t.0#heading=h.oq5hl1f93dy) - Contains information about resolutions used in past testing, the TSL workflow, and links to older Excel test scenario spreadsheets
  - Note: test users listed in this document are no longer valid. For testing access, ask the team for updated credentials.
- [Workspace README](../../README.md) - Monorepo overview and common commands
- [Nx Patterns](../../.github/skills/nx-patterns/SKILL.md) - Layering and dependency conventions
- [Angular Patterns](../../.github/skills/angular-patterns/SKILL.md) - Angular implementation guidance
- [Security Practices](../../.github/skills/security-practices/SKILL.md) - Secure coding guidance

## Team <a name="team" id="team"></a>

- [Stefania Bariz](mailto:stefania_bariz@trimble.com)
- [Tunde Czoguly](mailto:tunde_czoguly@trimble.com)
- [Alexandra Runceanu](mailto:alexandra_runceanu@trimble.com)
