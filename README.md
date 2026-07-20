# MEP Workspace Monorepo

> Angular NX monorepo for Mechanical, Electrical, and Plumbing (MEP) solutions

## Table of Contents

- [MEP Workspace Monorepo](#mep-workspace-monorepo)
  - [Table of Contents](#table-of-contents)
  - [Overview](#overview)
    - [Repository Info](#repository-info)
    - [Architecture Overview](#architecture-overview)
    - [Technologies Used](#technologies-used)
  - [Config](#config)
    - [npmrc Setup](#npmrc-setup)
    - [DevExtreme Setup](#devextreme-setup)
    - [Wijmo Setup](#wijmo-setup)
    - [GitHub Copilot Setup](#github-copilot-setup)
      - [Configuration Files](#configuration-files)
      - [Special Instructions](#special-instructions)
      - [Quick Commands](#quick-commands)
      - [Slash Prompt Commands](#slash-prompt-commands)
      - [Customization](#customization)
    - [eTools MCP Setup (Bitbucket)](#etools-mcp-setup-bitbucket)
      - [Setup Instructions](#setup-instructions)
      - [Available Review Commands](#available-review-commands)
      - [PR Fix Commands](#pr-fix-commands)
  - [Getting Started](#getting-started)
    - [Prerequisites](#prerequisites)
      - [Required Software](#required-software)
      - [Recommended VS Code Extensions](#recommended-vs-code-extensions)
    - [Initial Setup](#initial-setup)
    - [Available Commands](#available-commands)
  - [Development](#development)
    - [Structure](#structure)
    - [Libraries](#libraries)
    - [Workflow](#workflow)
    - [New Project](#new-project)
    - [Import Project](#import-project)
  - [About code owners](#about-code-owners)
  - [About package owners](#about-package-owners)
  - [Troubleshooting problems building apps in the Monorepo](#troubleshooting-problems-building-apps-in-the-monorepo)
    - [Handling Javascript "heap out of memory" build failures](#handling-javascript-heap-out-of-memory-build-failures)
  - [Environment variables](#environment-variables)
  - [Monorepo Structure](#monorepo-structure)
    - [Library Types](#library-types)
    - [Dependency Management Rules](#dependency-management-rules)
    - [NX Commands](#nx-commands)
  - [Other Info](#other-info)
  - [Helpful Links](#helpful-links)
  - [Troubleshooting](#troubleshooting)
    - [Common Issues](#common-issues)
  - [Resources](#resources)
    - [Documentation](#documentation)
    - [Links](#links)

## Overview

The MEP Workspace is an Angular monorepo built with NX that contains multiple applications and libraries for MEP (Mechanical, Electrical, Plumbing) solutions. The monorepo structure provides shared code, consistent development patterns, and efficient workflows.

### Repository Info

**Bitbucket URL**: [https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse](https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse)

### Architecture Overview

The workspace follows a modular architecture based on NX best practices:

- **Applications**: Standalone apps in the `apps/` directory
- **Libraries**: Shared code organized by domain and type in `libs/`
- **Platform**: Core utilities and shared infrastructure
- **Tools**: Development and workspace tooling

### Technologies Used

- Angular (v21.1.6)
- Nx (v22.3.3) for monorepo management
- NgRx for state management
- DevExtreme and Wijmo UI components
- SCSS for styling
- Jest and Cypress for testing

## Config

### npmrc Setup

This monorepo uses a npmrc project file for the configuration settings. To generate the npmrc file on Windows you can run [npmrc.config.ps1](npmrc.config.ps1).
Before running it make sure that you have the artifactory API Key. To get the artifactory API key you need to do the next steps:

1. Login to artifactory [artifactory](https://artifactory.trimble.tools/)
2. Access you profile [artifactory_user_profile](https://artifactory.trimble.tools/ui/admin/artifactory/user_profile). There you can find the API Key.

### DevExtreme Setup

Starting with [DevExtreme v23.2](https://js.devexpress.com/Angular/Documentation/Guide/Common/Licensing/) every developer is required to have a license key and validate it using the `config` function in the application entry point. This can be achieved by calling the `validateDevExtremeLicense` helper function within each corresponding `app.component.ts` file for every application that uses DevExtreme components.

Sample code for adding validation:

```ts
import { validateDevExtremeLicense } from 'devextreme-validator';
validateDevExtremeLicense();
```

The `devextreme-license.ts` file is generated automatically as a post install command but you can also run it directly in your terminal.

```bash
npm run setup-dx
```

Before running it, make sure you have your DevExtreme license key added in environment variables with `DEVEXTREME_LICENSE_KEY` as the variable name and the license key as the variable value. Keep in mind that a Visual Studio Code or terminal window restart is required for the changes to take effect. For more details about how to set environment variables, see [Environment variables](#environment-variables).
You can verify the value of the environment variable in the terminal by using the node command.

```bash
node -e "console.log(process.env.DEVEXTREME_LICENSE_KEY)"
```

The license key can be found at [DevExpress Download Manager](https://www.devexpress.com/ClientCenter/DownloadManager/) DevExtreme Subscription section. If you don't have a license and you're developing with DevExtreme components, please contact your direct manager to obtain one.

To verify if the validation is successful, you can check the console in DevTools, if the license is not validated or is invalid, a [warning](https://js.devexpress.com/Angular/Documentation/Guide/Common/Licensing/#Validation) will be displayed alongside a orange banner at the top of the page. Note that the banner can be hidden behind the navbar.

### Wijmo Setup

To use Wijmo, each developer must obtain a license key and validate it using the `config` function in the application entry point. This is accomplished by calling the `validateWijmoLicense` helper function within the `app.component.ts` file of every application which use Wijmo components.

Sample code for adding validation:

```ts
import { validateWijmoLicense } from 'wijmo-validator';
import { environment } from '../environments/environment';

validateWijmoLicense(environment);
import { validateWijmoLicense } from 'wijmo-validator';
import { environment } from '../environments/environment';

validateWijmoLicense(environment);
```

The `wijmo-license.ts` file is generated automatically as a post install command but you can also run it directly in your terminal.

```bash
npm run setup-wijmo
```

Before running it, make sure you have your Wijmo license key added in environment variables with `WIJMO_LICENSE_KEY` as the variable name and the license key as the variable value. Keep in mind that a Visual Studio Code or terminal window restart is required for the changes to take effect. For more details about how to set environment variables, see [Environment variables](#environment-variables).
You can verify the value of the environment variable in the terminal by using the node command.

```bash
node -e "console.log(process.env.WIJMO_LICENSE_KEY)"
```

To generate a Wijmo distribution license key obtain the necessary serial license key from your manager. Then access the Mescius developer portal at <https://developer.mescius.com/my-account> and create an account with your work email as needed. Generate your designated distribution key by using the host name of the application. The generated distribution key will be used within environment variables for validation.

To verify if the validation is successful, you can check the console in DevTools, if the license is not validated or is invalid, a [warning](https://js.devexpress.com/Angular/Documentation/Guide/Common/Licensing/#Validation) will be displayed alongside a orange banner at the top of the page. Note that the banner can be hidden behind the navbar.

### GitHub Copilot Setup

The workspace includes custom GitHub Copilot configurations to enhance AI assistance for this specific monorepo:

#### Configuration Files

- `.github/copilot-instructions.md` - Main configuration file (tech stack versions, naming, workspace paths)
- `.github/instructions/`
  - `security.instructions.md` - Security practices and patterns (applied to all `.ts`/`.html` files)
  - `testing.instructions.md` - Jest conventions and 100% coverage mandate (applied to all `.spec.ts` files)
  - `fabui.instructions.md` - FabUI-specific rules (applied to `apps/fabui/**` and `libs/fabui/**`)

For a full reference of agents, skills, and prompts, see [`.github/README.md`](.github/README.md).

#### Special Instructions

1. **Workspace Structure**
   - Application patterns in `apps/`
   - Library organization in `libs/{domain}/{type}`
   - Coding conventions and standards

2. **Security Patterns**
   See also: [Security Practices Skill](.github/skills/security-practices/SKILL.md)

   ```typescript
   // ✓ Correct: inject DomSanitizer and sanitize explicitly
   import { inject } from '@angular/core';
   import { DomSanitizer, SecurityContext } from '@angular/platform-browser';

   @Injectable({ providedIn: 'root' })
   export class ExampleService {
     private readonly sanitizer = inject(DomSanitizer);
     sanitize(html: string): string {
       return this.sanitizer.sanitize(SecurityContext.HTML, html) ?? '';
     }
   }

   // ✗ Incorrect: Bypassing Angular security trust
   content = this.sanitizer.bypassSecurityTrustHtml(html); // Security risk

   // ✗ Incorrect: Direct innerHTML assignment
   element.innerHTML = userContent; // Security risk
   ```

3. **Code Generation**
   - Component templates with proper patterns
   - Service templates with NgRx integration
   - Test templates following best practices

4. **Library Types**

   ```typescript
   // Feature library example
   @Component({
     selector: 'mep-feature',
     standalone: true,
     // ...
   })
   export class FeatureComponent {}

   // UI library example
   @Component({
     selector: 'mep-ui',
     standalone: true,
     // ...
   })
   export class UiComponent {}
   ```

5. **State Management**

   ```typescript
   // NgRx pattern example
   @Injectable()
   export class MyEffects {
     loadData$ = createEffect(() =>
       this.actions$.pipe(
         ofType(MyActions.load)
         // ...
       )
     );
   }
   ```

#### Slash Prompt Commands

Use repository prompt commands for guided workflows:

| Command                                     | Purpose                                                                                 |
| ------------------------------------------- | --------------------------------------------------------------------------------------- |
| `/create-impact-map <JIRA-EPIC-KEY>`        | Build architecture impact map from Jira Epic requirements and child issues              |
| `/create-high-level-design <JIRA-EPIC-KEY>` | Create high-level design and ADRs aligned with existing impact map                      |
| `/create-specs <JIRA-KEY>`                  | Generate Story/Epic/Spike specs via multi-agent workflow                                |
| `/create-unit-tests [base-branch]`          | Generate/update/delete unit tests from branch changes and validate affected Nx projects |
| `/start-implementation [JIRA_KEY]`          | Implement a validated Spec via PREFLIGHT → IMPLEMENT → REVIEW → COMMIT pipeline         |
| `/accept-spec <JIRA_KEY>`                   | Mark a Spec as accepted; logs quality signal to `docs/specs/METRICS.md`                 |
| `/reject-spec <JIRA_KEY> --reason <code>`   | Mark a Spec as rejected with categorized reason; logs to METRICS.md                     |
| `/review-harness-health`                    | Analyze spec accept/reject metrics and propose workflow improvements                    |
| `/review pr <ID>`                           | Run PR review workflow                                                                  |
| `/fix pr <ID>`                              | Apply PR review fixes workflow                                                          |
| `/review branch`                            | Compare current branch vs develop                                                       |
| `/snippet [component\|service\|test]`       | Generate Angular code templates                                                         |

#### Customization

To extend Copilot configurations:

1. Create a `.copilotrc` file in your app/library root
2. Add domain-specific terminology
3. Include common patterns for your domain
4. Reference shared components and services

Example `.copilotrc`:

```json
{
  "framework": "angular",
  "patterns": ["feature", "ui", "data-access"],
  "componentPrefix": "mep",
  "domainTerminology": ["MEP", "HVAC", "Electrical", "Plumbing"]
}
```

For more details, see the [GitHub Copilot documentation](https://docs.github.com/en/copilot).

### eTools MCP Setup (Jira, Bitbucket, Confluence)

The workspace uses the Model Context Protocol (MCP) eTools server to integrate with Trimble tools (Jira, Bitbucket, Confluence).

#### Setup Instructions

**For Claude Code (CLI/Desktop):**

- The eTools MCP server is pre-configured in `.vscode/mcp.json`
- Claude Code automatically loads MCP servers from this file (when `enableAllProjectMcpServers: true` in global settings)
- MCP tools are available with the `mcp__etools__*` prefix (e.g., `mcp__etools__jira_get-issue`)
- No additional configuration required

**For GitHub Copilot (VS Code Extension):**

- The eTools MCP server should be configured in `.vscode/mcp.json` as follows:

```json
{
  "servers": {
    "etools": {
      "type": "http",
      "url": "https://mcp.trimble.tools/mcp"
    }
  }
}
```

- To verify the setup works, try: `/review pr <id>` in GitHub Copilot Chat
- If the MCP server is not responding, restart VS Code to reload the configuration

#### Available Review Commands

Once configured, you can use these commands in GitHub Copilot Chat:

| Command                 | Purpose                               |
| ----------------------- | ------------------------------------- |
| `/review pr <id>`       | Full PR review with risk assessment   |
| `/review`               | Review current file or staged changes |
| `/review performance`   | Performance-focused review            |
| `/review security`      | Security vulnerability scan           |
| `/review architecture`  | Check Nx layering and dependencies    |
| `/review accessibility` | Accessibility compliance check        |

**Note:** When you use `/review pr <id>`, the system automatically includes the project (`MP`) and repository (`mepworkspace`) parameters when communicating with the eTools MCP server.

#### PR Fix Commands

The `/fix pr` command helps PR authors automatically apply fixes based on reviewer comments already published on their pull request.

| Command        | Purpose                                                |
| -------------- | ------------------------------------------------------ |
| `/fix pr <id>` | Auto-fix reviewer comments already published on the PR |

**Important Notes:**

- **For PR Authors Only**: This command is intended for PR authors to fix their own PRs, not for reviewers to fix others' PRs
- **Independent from `/review pr`**: This fixes human reviewer comments that are already on the PR, not AI-generated review output from `/review pr`
- **Same Configuration**: Uses the same eTools MCP server configuration (`MP`/`mepworkspace`) as review commands

**Typical Workflow:**

1. Create a pull request
2. Human reviewers review and leave comments on the PR
3. PR author runs `/fix pr <id>` to automatically apply fixes
4. Author validates and commits the changes

For more information about available commands and workflows, see `.github/copilot-instructions.md`.

## Getting Started

### Prerequisites

#### Required Software

- Node.js 18+ and npm
- NVM (Node Version Manager) - For managing Node.js versions
- Angular CLI
- NX CLI

#### Recommended VS Code Extensions

- **Angular Essentials** - Collection of extensions for Angular development
- **ESLint** - JavaScript and TypeScript linting
- **Nx Console** - UI for running NX commands and generators
- **EditorConfig for VS Code** - Consistent coding styles across editors
- **Angular Language Service** - IntelliSense for Angular templates
- **Jest Runner** - Run and debug Jest tests
- **GitHub Copilot** - AI pair programming assistant
- **GitLens** - Git integration and repository visualization
- **Prettier** - Code formatter
- **SCSS IntelliSense** - Autocompletion for SCSS
- **C# Dev Kit** - Required for E2E test development
- **Markdown All in One** - Enhanced Markdown support
- **vscode-icons** - File and folder icons for better visualization

### Initial Setup

1. Clone the repository:

   ```bash
   git clone https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace.git
   cd mepworkspace
   ```

2. Set up the correct Node.js version with nvm:

   ```bash
   nvm use
   ```

   Note: This assumes you have a `.nvmrc` file in the project. If not, use `nvm use 16` or the specific version required.

3. Install dependencies:

   ```bash
   npm ci --legacy-peer-deps
   ```

   Note: The `--legacy-peer-deps` flag is required to handle dependency conflicts that may arise with some packages.

4. Generate necessary configuration files:

   ```bash
   npm run setup
   ```

### Available Commands

- `npm run start` - Serves the default application
- `npm run build` - Builds the default application
- `npm run test` - Runs tests for all projects
- `npm run lint` - Lints all projects
- `npx nx serve [app-name]` - Serves a specific application
- `npx nx build [app-name]` - Builds a specific application
- `npx nx test [app-name]` - Tests a specific application
- `npx nx affected:build` - Builds all projects affected by changes
- `npx nx affected:test` - Tests all projects affected by changes

## Development

### Structure

The monorepo is organized following NX best practices, with a clear separation of applications and libraries:

```text
mepworkspace/
├── apps/                  # Applications
│   ├── analytics-portal/  # Analytics Portal application
│   ├── csui/              # CSUI application
│   ├── ctui/              # CTUI application
│   ├── ecui/              # ECUI application
│   ├── electricaldomain/  # Electrical Domain application
│   ├── hangers/           # Hangers application
│   ├── hcui/              # HCUI application
│   ├── livecount/         # LiveCount application
│   ├── spdui/             # SPDUI application
│   ├── sxui/              # SXUI application
│   └── ...                # Other applications
├── libs/                  # Shared libraries organized by domain and type
│   ├── shared/            # Cross-domain shared libraries
│   │   ├── estimating/    # Estimating domain
│   │   │   ├── feature/   # Feature components with business logic
│   │   │   ├── ui/        # Presentational UI components
│   │   │   ├── data-access/ # State management and data services
│   │   │   ├── model/     # Domain models and interfaces
│   │   │   └── util/      # Utility functions
│   │   └── platform/      # Platform services
│   ├── electricaldomain/  # Electrical domain libraries
│   ├── sysque/            # Sysque libraries
│   └── ...                # Other domain libraries
├── platform/              # Core platform utilities
├── tools/                 # Build and development tools
├── nx.json                # NX configuration
├── package.json           # Workspace package definition
└── tsconfig.base.json     # Base TypeScript configuration
```

### Libraries

The monorepo uses a modular structure with specific library types:

1. **Feature Libraries**
   - Smart components implementing business logic
   - Path: `libs/{domain}/{feature-name}/feature`
   - Can depend on UI, data-access, and util libraries

2. **UI Libraries**
   - Presentational components with minimal logic
   - Path: `libs/{domain}/{feature-name}/ui`
   - Should not depend on feature or data-access libraries

3. **Data Access Libraries**
   - State management and services
   - Path: `libs/{domain}/{feature-name}/data-access`
   - Should not depend on feature libraries

4. **Utility Libraries**
   - Shared functions and helpers
   - Path: `libs/{domain}/{feature-name}/util`
   - Should have minimal dependencies

### Workflow

Common development tasks and commands:

1. **Serving Applications**

   ```bash
   npx nx serve [app-name]    # Start dev server
   npx nx serve --prod        # Production build
   ```

2. **Building**

   ```bash
   npx nx build [app-name]    # Build specific app
   npx nx affected:build      # Build affected apps
   ```

3. **Testing**

   ```bash
   npx nx test [project]      # Run unit tests
   npx nx e2e [app-name]      # Run e2e tests
   npx nx affected:test       # Test affected projects
   ```

4. **Generating Code**

   ```bash
   npx nx g @nx/angular:lib {lib-name}         # New library
   npx nx g @nx/angular:component {name}       # New component
   npx nx g @nx/angular:service {name}         # New service
   ```

### New Project

To start a new project in the monorepo:

1. **Complete Prerequisites**
   - Fill out the [MEP Monorepo Submission Form](https://forms.gle/En27eyCd4P3R7twU9)
   - Get approval from the Monorepo team
   - Set up required licenses (DevExtreme, Wijmo)

2. **Create Project Structure**

   ```bash
   npx nx g @nx/angular:application my-app          # Create app
   npx nx g @nx/angular:lib my-domain/my-feature    # Create lib
   ```

3. **Configure Project**
   - Set up routing
   - Add required dependencies
   - Configure build options

4. **Implement Features**
   - Follow monorepo patterns
   - Use shared libraries
   - Implement state management

5. **Submit for Review**
   - Create pull request
   - Address review feedback
   - Set up CI/CD pipeline

### Import Project

When importing an existing project into the monorepo, follow these steps:

1. **Understand the monorepo structure**: Familiarize yourself with the NX file structure and patterns. The monorepo follows a standard pattern with domains, features, and library types (feature, ui, data-access, util, model).

2. **Refactor your application**: Restructure your application to match the monorepo patterns:
   - Move your application to the `apps/{app-name}` directory
   - Extract reusable code into appropriate libraries in the `libs/{domain}/{feature-name}/{type}` pattern
   - Follow the dependency rules (feature depends on ui, data-access, and util, but not the other way around)

3. **Use NX generators**: Use NX generators to create the proper structure:

   ```bash
   # Create a new library
   npx nx g @nx/angular:lib {domain}/{feature-name}/{type}

   # Create a component in a library
   npx nx g @nx/angular:component {component-name} --project={domain}-{feature-name}-{type}
   ```

4. **Create a branch**: Create a branch in the monorepo for your application.

5. **Submit for review**: Create a pull request to get your application merged into the monorepo. The Monorepo team will review the code to ensure it fits the established standards.

6. **CI/CD setup**: Work with DevOps to set up the build and deployment pipeline for your application.

Note: Any new extensions or dependencies will need to be discussed with the Monorepo team before being added.

## About code owners

Code reviews are a valuable tool to share know-how and prevent bugs in successful projects. But finding the right reviewers can be a hassle. Code Owners to the rescue!

Code Owners are engineers who:

- are experts in a specific code area
- can give valuable feedback to other team members
- are interested that the code quality stays great

You can use a CODEOWNERS file to specify users or shared groups that are responsible for specific files and directories in the monorepo.

Code owners are automatically requested for review when someone opens a pull request that modifies code that they own. Code owners are not automatically requested to review draft pull requests.

To define groups you have to add @@@{GroupName} followed by the users emails like in the example below:

`@@@GroupName @user1@test.com @user2@test.com`

Much like a .gitignore file, each line of this file specifies a file pattern and one or more teams or individuals that “own” those files. Here’s an abbreviated example:

```text
*.ts         @@ts-experts
/build/logs/ @user1-logs-owner@example.com
docs/*       @@tehnical-writers-group
apps/        @@owners
```

If any line in your CODEOWNERS file contains invalid syntax, the file will not be detected and will not be used to request reviews.

## About package owners

The PACKAGEOWNERS file was introduced in an effort to increase security and maintainability.
It works similarly to the CODEOWNERS file:

1. The team(s) assigned as package owner(s) for a package will be responsible for reviewing changes to the package version and will be the main responsible for upgrading to a newer version. They are also expected to act if a mend vulnerability is discovered for that package.
2. In case the team changes or is moved to another project the expectation is that another owner will be found or that the package and consuming code will be "retired" from the code base.
3. Whenever a package is added or deleted it is expected that PACKAGEOWNERS is updated as well.

The refinement of PACKAGEOWNERS will be a gradual process. The goal is to end up with a single team as owner for each package and to move as many packages as possible out of the area of the CoreDependencies team. As changes are made, the "candidate" owners will be informed before the change. The initial distribution is made based on where a package is used.

## Troubleshooting problems building apps in the Monorepo

### Handling Javascript "heap out of memory" build failures

Building some of the larger applications in the monorepo locally (e.g. HCUI) can result in an out of memory error which will look something like this:

`FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory`

This problem can be solved by increasing the size of the heap memory which is allocated to Node which the Angular compiler uses when building the application.

To do this set an environment variable `NODE_OPTIONS` to the value `--max-old-space-size=8192`. This will allocate 8Gb of memory to the heap - this should be enough to allow the application to build successfully. **Note that the separators need to be dashes not underscores and the first one is 2 dashes not one.** Older versions of Node support both options but there have been issues with later versions which do not seem to work correctly if underscores are used in the environment variable.
For more details about how to set environment variables, see [Environment variables](#environment-variables).

It is also possible to specify `--max-old-space-size=8192` as a switch on the Node command itself but this will only be active for a single command, and to avoid unexpected errors if this is accidentally left off it is recommended that the environment variable be set instead.

To verify heap size is configured correctly you can run the following:

- on Windows

  ```ps
  node -e "console.log(require('v8').getHeapStatistics().heap_size_limit / (1024 * 1024))"
  ```

- on Linux

  ```bash
  node -e 'console.log(`node heap limit = ${require("v8").getHeapStatistics().heap_size_limit / (1024 * 1024)} Mb`)'
  ```

If the output is not 8192 then you should check you have set the environment variable correctly. If not then the build will likely not succeed.

If all else fails after following these instructions and checking you have the environment variable set then please put a message on the Monorepo General chat with the value you have set for the `NODE_OPTIONS` environment variable to and the output of the relevant command above.

## Environment variables

To set up the environment variable:

- on Windows
  1. From the Start button search for the word _Environment_ and choose the option _Edit environment variables for your account_.
  1. Confirm you don’t have the variable already set (or delete one of either user or system if you have both already set).

     Note: Unless you are running as Administrator you will only be able to set the environment variable for your user account. In any case, to avoid confusion it is recommended to only set the variable on either the user account or the system and not on both.

  1. Choose _New_
  1. Set the Variable name and the Variable value
  1. Choose _OK_
  1. If you have VSCode or a terminal window open you will need to close and re-open the window for the setting to take effect.

- on Linux
  1. You can set the environment variable in the `.bash_profile` or `.profile` configuration files.
  1. Restart the shell.

## Monorepo Structure

The monorepo is organized following NX best practices, with a clear separation of applications and libraries:

```text
mepworkspace/
├── apps/                  # Applications
│   ├── analytics-portal/  # Analytics Portal application
│   ├── csui/              # CSUI application
│   ├── ctui/              # CTUI application
│   ├── ecui/              # ECUI application
│   ├── electricaldomain/  # Electrical Domain application
│   ├── hangers/           # Hangers application
│   ├── hcui/              # HCUI application
│   ├── livecount/         # LiveCount application
│   ├── spdui/             # SPDUI application
│   ├── sxui/              # SXUI application
│   └── ...                # Other applications
├── libs/                  # Shared libraries organized by domain and type
│   ├── shared/            # Cross-domain shared libraries
│   │   ├── estimating/    # Estimating domain
│   │   │   ├── feature/   # Feature components with business logic
│   │   │   ├── ui/        # Presentational UI components
│   │   │   ├── data-access/ # State management and data services
│   │   │   ├── model/     # Domain models and interfaces
│   │   │   └── util/      # Utility functions
│   │   └── platform/      # Platform services
│   ├── electricaldomain/  # Electrical domain libraries
│   ├── sysque/            # Sysque libraries
│   └── ...                # Other domain libraries
├── platform/              # Core platform utilities
├── tools/                 # Build and development tools
├── nx.json                # NX configuration
├── package.json           # Workspace package definition
└── tsconfig.base.json     # Base TypeScript configuration
```

### Library Types

The monorepo follows a standardized library pattern for better organization:

| Library Type    | Purpose                              | Path Pattern                               |
| --------------- | ------------------------------------ | ------------------------------------------ |
| **feature**     | Smart components with business logic | `libs/{domain}/{feature-name}/feature`     |
| **ui**          | Presentational components            | `libs/{domain}/{feature-name}/ui`          |
| **data-access** | State management and API services    | `libs/{domain}/{feature-name}/data-access` |
| **util**        | Utility functions and helpers        | `libs/{domain}/{feature-name}/util`        |
| **model**       | Domain models and interfaces         | `libs/{domain}/{feature-name}/model`       |

### Dependency Management Rules

To maintain architectural integrity and avoid circular dependencies, follow these rules:

1. **Feature libraries** can depend on UI, data-access, and util libraries
2. **UI libraries** should not depend on feature or data-access libraries
3. **Data-access libraries** should not depend on feature libraries
4. **Model libraries** should have minimal or no dependencies on other libraries
5. Avoid circular dependencies between libraries
6. Lower-level libraries should not depend on higher-level libraries

### NX Commands

The monorepo uses NX to manage its dependencies and provide an efficient development workflow:

| Command                                                               | Description                        |
| --------------------------------------------------------------------- | ---------------------------------- |
| `npx nx serve [app-name]`                                             | Serve a specific application       |
| `npx nx build [app-name]`                                             | Build a specific application       |
| `npx nx test [project]`                                               | Run tests for a specific project   |
| `npx nx affected:test`                                                | Run tests affected by changes      |
| `npx nx affected:build`                                               | Build projects affected by changes |
| `npx nx g @nx/angular:lib {library-name}`                             | Generate a new Angular library     |
| `npx nx g @nx/angular:component {component-name} --project={project}` | Generate a new component           |

## Other Info

The Monorepo uses [NgRx](https://ngrx.io/) as a way of managing state between the apps. While they don’t have it as a requirement to be on the Monorepo, it is very strongly recommended.

A [comprehensive introduction to NgRx](https://app.pluralsight.com/library/courses/angular-ngrx-getting-started/table-of-contents) is available on Pluralsight.

The Monorepo has weekly meetings to discuss what is happening between teams. This helps make sure everyone is aware of shared changes.

To be invited to the weekly meetings (1 representative from each team), contact <mep-monorepo-governance-ug@trimble.com>.

In addition, they have two Google Chat rooms.

[MEP Monorepo Hotline](https://chat.google.com/room/AAAALWa8jSQ)

[MEP Monorepo General](https://chat.google.com/room/AAAA9wXSrbQ)

## Helpful Links

NgRx site: [https://ngrx.io/](https://ngrx.io/)

NgRx Tutorial: [https://app.pluralsight.com/library/courses/angular-ngrx-getting-started/table-of-contents](https://app.pluralsight.com/library/courses/angular-ngrx-getting-started/table-of-contents)

Nx/Nrwl Site: [https://nx.dev/](https://nx.dev/)

Creating a Nx/Nrwl Lib w/ NgRx State: [https://confluence.trimble.tools/pages/viewpage.action?pageId=85804272](https://confluence.trimble.tools/pages/viewpage.action?pageId=85804272)

Monorepo Structure: [https://docs.google.com/document/d/10D1QD0OVvZvykaT-9w0bgOlT-btH2xrMJk0P52F4DQw/edit?usp=sharing](https://docs.google.com/document/d/10D1QD0OVvZvykaT-9w0bgOlT-btH2xrMJk0P52F4DQw/edit?usp=sharing)

Monorepo discussions, literature, and tooling from the Nrwl team: [Getting Started with Angular](https://confluence.trimble.tools/display/MEPG/Getting+Started+with+Angular)

Setting up a new application - adding it in the monorepo, creating the build plan in Bamboo Specs, creating the deployment pipeline: [Steps for setting up a new application](https://docs.google.com/document/d/1Ta0n7FnEXEkaUnPZbHgNnPd2FUuXwZPNJG1ZsfObta0/edit).

## Troubleshooting

### Common Issues

1. **Heap Memory Issues**
   - **Symptom**: `FATAL ERROR: Ineffective mark-compacts near heap limit`
   - **Solution**: Set `NODE_OPTIONS=--max-old-space-size=8192`
   - **Verification**:

     ```bash
     node -e 'console.log(`node heap limit = ${require("v8").getHeapStatistics().heap_size_limit / (1024 * 1024)} Mb`)'
     ```

2. **Build Failures**
   - Clean node_modules: `npm ci`
   - Clear NX cache: `npx nx reset`
   - Check Node.js version: `node -v`

3. **License Issues**
   - Verify environment variables
   - Check license validation in browser console
   - Contact team lead for valid licenses

For more troubleshooting help, see the sections above or contact the team.

## Resources

### Documentation

1. **Official Documentation**
   - [NX Documentation](https://nx.dev/angular)
   - [Angular Guide](https://angular.dev/overview)
   - [NgRx Documentation](https://ngrx.io/docs)

2. **Internal Resources**
   - [Getting Started with Angular](https://confluence.trimble.tools/display/MEPG/Getting+Started+with+Angular)
   - [Monorepo Structure Guide](https://docs.google.com/document/d/10D1QD0OVvZvykaT-9w0bgOlT-btH2xrMJk0P52F4DQw/edit?usp=sharing)
   - [New Application Setup](https://docs.google.com/document/d/1Ta0n7FnEXEkaUnPZbHgNnPd2FUuXwZPNJG1ZsfObta0/edit)

### Links

- [NgRx Tutorial](https://app.pluralsight.com/library/courses/angular-ngrx-getting-started/table-of-contents)
- [Nx/Nrwl Site](https://nx.dev/)
- [NgRx State Management Guide](https://confluence.trimble.tools/pages/viewpage.action?pageId=85804272)
- [DevExtreme Documentation](https://js.devexpress.com/Documentation/)
