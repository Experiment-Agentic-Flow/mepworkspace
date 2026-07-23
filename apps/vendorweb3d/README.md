# VendorWeb3d

**MepWorkspace Trigger**  
[![Build Status](https://builddashboardservice.mepdevelopment.com/api/build/MEPPTF-V2PWTS-latest)](https://bamboo.trimble.tools/browse/MEPPTF-V2PWTS/latest)  
[![Build Status](https://builddashboardservice.mepdevelopment.com/api/history/MEPPTF-V2PWTS)](https://bamboo.trimble.tools/browse/MEPPTF-V2PWTS/latest)

**WorkspaceVendorWeb3d**  
[![Build Status](https://builddashboardservice.mepdevelopment.com/api/build/MEPPTF-PCVW3D-latest)](https://bamboo.trimble.tools/browse/MEPPTF-PCVW3D/latest)  
[![Build Status](https://builddashboardservice.mepdevelopment.com/api/history/MEPPTF-PCVW3D)](https://bamboo.trimble.tools/browse/MEPPTF-PCVW3D)

VendorWeb3d is a web application in the MEP Workspace ecosystem designed to make Plumbing / Mechanical Component Libraries available to contractors in an unlocked format.

**Table of contents:** [Overview](#overview) | [Architecture](#architecture) | [Getting Started](#getting-started) | [Licensing](#licensing) | [Deployment](#deployment) | [Logs](#logs) | [DevOps](#devops) | [Documentation](#documentation) | [Team](#team)

## Overview <a name="overview" id="overview"></a>

Buildable Content is here to support a model-based procurement workflow for commercial mechanical contractors. Design/detailers can download Revit 2024, 2025, and 2026 families (RFA files) and ITM file downloads of products from supported manufacturers. These files are compatible with and can be used immediately in your Revit 2024, 2025, and 2026 or Autodesk Fabrication MEP software, respectively.

It supports practical workflows such as:

- Searching for plumbing/mechanical products by product type or manufacturer. Use filters to refine results then select and download the products you need.
- Searching products and applying filters/categories.
- Browse for manufacturers.
- Managing downloads list and downloads history.
- Creating Bills of Materials from your VDC application for procurement.
- Submitting request status for a specific file.
- Accesing RFA and ITM files for pipes, valves and pipe fittings in an unlocked format.

## Architecture <a name="architecture" id="architecture"></a>

VendorWeb3d follows the Nx layered model used in this workspace: application shell + domain libraries split by `feature`, `data-access`, and `model` responsibilities.

```text
App shell:
apps/vendorweb3d -> routing/bootstrap -> domain feature libraries

Domain flow (example):
feature components -> facade (data-access) -> ngrx actions/effects/reducer -> services -> backend APIs

Shared capabilities:
libs/shared/* and libs/vendorweb3d/shared/* provide cross-cutting UI, auth, navigation, logging, and models.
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

# Run VendorWeb3d locally
npx nx serve vendorweb3d

# or
npm start vendorweb3d

# Run all tests for vendorweb3d
npx nx run-many --target=test --projects=vendorweb3d

# Same command (short flags)
npx nx run-many -t test -p "vendorweb3d*"

# Run all VendorWeb3d tests in parallel (faster overall execution)
# --parallel means test tasks run at the same time
npx nx run-many --target=test --projects="vendorweb3d*" --parallel --watch=false

# Same command (short flags)
npx nx run-many -t test -p "vendorweb3d*" --parallel --watch=false

#Run tests for apps/vendorweb3d
npx nx test vendorweb3d

For each component/library in this workspace, you can also find the exact test command in that component/library `README.md`.
# Run tests for a single component/spec file
Example: npx nx test vendorweb3d-shared-data-access

# Run tests with code coverage
npx nx test vendorweb3d --codeCoverage

# Lint
npx nx lint vendorweb3d
```

Coverage and test reports are generated under `testreports/vendorweb3d`:

- HTML test report: `testreports/vendorweb3d/vendorweb3d.html`
- Coverage report (HTML): `testreports\vendorweb3d\coverage/index.html`

### Build by Environment

Note: `stg`, `prod-eu`, and `prod` build configurations are intended for local compile/build validation. They confirm that the app builds without errors for each target environment.

```bash
npx nx build vendorweb3d --configuration=dev
npx nx build vendorweb3d --configuration=stg
npx nx build vendorweb3d --configuration=prod-eu
npx nx build vendorweb3d --configuration=prod
```

When using `npx nx serve vendorweb3d --configuration=<env>` locally, the app opens on localhost first, then redirects to the configured environment URL (for example `dev`, `stg`, or `prod`).

```bash
npx nx serve vendorweb3d --configuration=dev
npx nx serve vendorweb3d --configuration=stg
npx nx serve vendorweb3d --configuration=prod-eu
npx nx serve vendorweb3d --configuration=prod
```

### Full Setup Guide

See [Workspace README](../../README.md) for workspace-wide prerequisites, setup, and conventions.

## Licensing <a name="licensing" id="licensing"></a>

VendorWeb3d uses multiple license layers:

- **Product entitlement license (business access):**
  - Business access requires one of these license paths: **TSL license** or **Mobile (EMS) license**.
  - Primary flow checks Mobile/EMS license (configured via `licenseFeatures`) through shared `mep-license` data-access.
  - If no valid Mobile/EMS license is found, fallback checks TSL entitlement (`TSO Entitlement`) via `LicenseApiService`.
- **UI license (technical dependencies):**
  - **DevExtreme** is used directly in VendorWeb3d and validated at app startup (`validateDevExtremeLicense()`).
  - License key files are generated at install time by workspace scripts (`setup-dx.mjs`, `setup-wijmo.mjs`) using environment variables (`DEVEXTREME_LICENSE_KEY`, `WIJMO_LICENSE_KEY`) or CI secrets.

For VendorWeb3d, the DevExtreme license is required for production deployments. Local development does not require a DevExtreme production license key.

## Deployment <a name="deployment" id="deployment"></a>

| Environment                                                | Trigger                                        | Branch Flow                                  | Tag Rule                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------------------------------------------------------- | ---------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [DEV](https://dev-vendorweb3d.mepdevelopment.net/homepage) | Merge event                                    | merge into `develop`                         | Not required                                                                                                                                                                                                                                                                                                                                                                                                              |
| [STG](https://stg-vendorweb3d.mepdevelopment.net/homepage) | Merge event                                    | merge from `develop` into `main/vendorweb3d` | tag latest commit on `main/vendorweb3d` using `vendorweb3d/stg/<year>.<week-number>.<deploy-number>` -> This action will automatically trigger a build and when the build is successfully finished, a manual judgement has to be accepted on this [pipeline](https://spinnaker.mepdevops.com/#/applications/mep-platform-portals/executions?pipeline=vendorweb3d), but only for STG, not for both STG and QA environments |
| [QA](https://qa-vendorweb3d.mepdevelopment.net/homepage)   | Merge event                                    | merge from `develop` into `main/vendorweb3d` | tag latest commit on `main/vendorweb3d` using `vendorweb3d/stg/<year>.<week-number>.<deploy-number>` -> This action will automatically trigger a build and when the build is successfully finished, a manual judgement has to be accepted on this [pipeline](https://spinnaker.mepdevops.com/#/applications/mep-platform-portals/executions?pipeline=vendorweb3d-qa)                                                      |
| [PROD](https://buildablecontent.com/homepage)              | Tag event + Spinnaker manual judgment approval | tag latest commit on `main/vendorweb3d`      | `vendorweb3d/prod/<year>.<week-number>.<deploy-number>` -> In order to deploy to PROD, a manual judgement has to be accepted (contact [**Lewis**](mailto:lewis_wolcott@trimble.com) or [**Paige**](mailto:paige_dubreville@trimble.com) on [**VendorWeb3D Google Chat**](https://chat.google.com/room/AAAAtzHkf4s?cls=7))                                                                                                 |

**STG merge flow (recommended)**:

- Go to [Bitbucket](https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse)
- Create pull request from **develop** branch to **main/vendorweb3d** branch
- Merge pull request after it was approved by 2 colleagues
- Change branch to [main/vendorweb3d](https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse?at=refs%2Fheads%2Fmain%2Fvendorweb3d)
- Find your latest commit and add specific tag

**Production policy:** Before any PROD deployment, contact [**Lewis**](mailto:lewis_wolcott@trimble.com) or [**Paige**](mailto:paige_dubreville@trimble.com) on [**VendorWeb3D Google Chat**](https://chat.google.com/room/AAAAtzHkf4s?cls=7) for deployment coordination. If the deployment is performed, notify them afterward.

**PROD tag example:** `vendorweb3d/prod/2026.10.1`

**STG/QA tag example:** `vendorweb3d/stg/2026.10.1`

Tag format explanation:

- `2026` = release year
- `10` = week number in that year
- `1` = deployment sequence number for that week

## Logs <a name="logs" id="logs"></a>

- Frontend errors: browser DevTools (Console + Network).
- Workspace test output: `testreports/vendorweb3d`.

## DevOps <a name="devops" id="devops"></a>

- Bamboo Build Plan: [Workspace Trigger](https://bamboo.trimble.tools/browse/MEPPTF-V2PWTS/latest) | [WorkspaceVendorWeb3d](https://bamboo.trimble.tools/browse/MEPPTF-PCVW3D)
- Spinnaker Pipeline:
  - [vendorweb3d](https://spinnaker.mepdevops.com/#/applications/mep-platform-portals/executions?pipeline=vendorweb3d)
  - [vendorweb3d-qa](https://spinnaker.mepdevops.com/#/applications/mep-platform-portals/executions?pipeline=vendorweb3d-qa)
- Mend Security Scan: [View](https://saas.whitesourcesoftware.com/app/orgs/Trimble%2C%20Inc./applications/summary?project=edfaa96b-6c82-44f4-a1ab-19a3744de5a3)
- SonarQube Scan: [Libs](https://sonar.trimble.tools/code?id=MEP.Platform%3AMonorepo&selected=MEP.Platform%3AMonorepo%3Alibs%2Fvendorweb3d) | [Apps](https://sonar.trimble.tools/code?id=MEP.Platform%3AMonorepo&selected=MEP.Platform%3AMonorepo%3Aapps%2Fvendorweb3d)

### Design

- [Figma - Buildable Content](https://www.figma.com/design/ouGgqv8r6FcgaHryE82ZDZ/Buildable-Content)

### Gainsight

| Service           | URL                               | Notes                                                                                       |
| ----------------- | --------------------------------- | ------------------------------------------------------------------------------------------- |
| Gainsight&nbsp;PX | [View](https://app.aptrinsic.com) | Search for the application 'Buildable Content'. If you don't have access, ask your manager. |

## Documentation <a name="documentation" id="documentation"></a>

- [[Buildable Content] Change Log](https://docs.google.com/document/d/1EG0mAqIVguw41YwAQ_1xfrv7mmOUKDi7CQXx_O39bEk/edit?tab=t.0#heading=h.xw8zl2sh9g3v)
- [Deployment Log - VendorWeb3d](https://docs.google.com/document/d/1yjcKMd14eUUzFPCp4DpUEi1dzb5uq5H8hDSfoiO7GMw/edit?tab=t.0#heading=h.zict0ssxz9q)
- [[Buildable Content] Regression testing](https://docs.google.com/spreadsheets/d/1Gx6MALUA3tS1Jga_Xrt3yMWZEDn7B4kcTOglJZSBIoo/edit?usp=sharing)
- [Workspace README](../../README.md) - Monorepo overview and common commands
- [Nx Patterns](../../.github/skills/nx-patterns/SKILL.md) - Layering and dependency conventions
- [Angular Patterns](../../.github/skills/angular-patterns/SKILL.md) - Angular implementation guidance
- [Security Practices](../../.github/skills/security-practices/SKILL.md) - Secure coding guidance

## Team <a name="team" id="team"></a>

- [Viorel Moldovan](mailto:viorel_moldovan@trimble.com)
- [Marius Golea](mailto:marius_golea@trimble.com)
- [Alexandra Runceanu](mailto:alexandra_runceanu@trimble.com)
- [Dana Scanteie](mailto:dana_scanteie@trimble.com)
- [Stefania Bariz](mailto:stefania_bariz@trimble.com)
- [Stefan Cristea](mailto:stefan_cristea@trimble.com)
