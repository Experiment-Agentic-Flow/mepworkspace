# Monorepo

## URL to Monorepo Bitbucket

[https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse](https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse)

## Table of Contents

- [npmrc generation](#npmrc-generation)
- [DevExtreme license](#devextreme-license)
- [Wijmo license](#wijmo-license)
- [Getting Started](#getting-started)
- [Creating Project From Scratch](#creating-project-from-scratch)
- [Importing Existing Project](#importing-existing-project)
- [About Code Owners](#about-code-owners)
- [Troubleshooting](#troubleshooting-problems-building-apps-in-the-monorepo)
- [Environment Variables](#environment-variables)
- [Other Info](#other-info)
- [Helpful Links](#helpful-links)

## npmrc generation

This monorepo uses a npmrc project file for the configuration settings. To generate the npmrc file on Windows you can run [npmrc.config.ps1](npmrc.config.ps1).
Before running it make sure that you have the artifactory API Key. To get the artifactory API key you need to do the next steps:

1. Login to artifactory [artifactory](https://artifactory.trimble.tools/)
2. Access you profile [artifactory_user_profile](https://artifactory.trimble.tools/ui/admin/artifactory/user_profile). There you can find the API Key.

## DevExtreme license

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

## Wijmo license

To use Wijmo, each developer must obtain a license key and validate it using the `config` function in the application entry point. This is accomplished by calling the `validateWijmoLicense` helper function within the `app.component.ts` file of every application which use Wijmo components.

Sample code for adding validation:

```ts
import { validateWijmoLicense } from 'wijmo-validator';
import { environment } from '../environments/environment';

validateWijmoLicense(environment);import { validateWijmoLicense } from 'wijmo-validator';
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

## Getting Started

### Prerequisites

- Node.js (version 16.x or higher recommended)
- npm (version 7.x or higher)
- Git

### Initial Setup

1. Clone the repository:

   ```bash
   git clone https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace.git
   cd mepworkspace
   ```

2. Install dependencies:

   ```bash
   npm ci --legacy-peer-deps
   ```

   Note: The `--legacy-peer-deps` flag is required to handle dependency conflicts that may arise with some packages.

3. Generate necessary configuration files:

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

## Creating Project From Scratch

When starting a Monorepo project from scratch, follow the steps in the Bitbucket URL above.

Before beginning development, please complete the [MEP Monorepo Submission Form](https://forms.gle/En27eyCd4P3R7twU9). This form is required to identify the owners and understand the purpose of your application, enabling better coordination between teams.

If you are going to use DevExtreme components make sure you add the validation in your application entry point.

Once that is complete, create a pull request to get it merged into the Bitbucket. The Monorepo team will review all items going into the Monorepo.

Once you have an app in the Monorepo, you can fill out a CI/CD form to get the app setup.

## Importing Existing Project

When trying to port an existing project into the Monorepo, you first need to rework the file structure to be in line with the structure they use there.

The Monorepo uses a Nx/Nrwl file structure. You can find out more about the structure by browsing the Monorepo, and checking out Nx/Nrwl. The Monorepo team also created a document about their structure.

After configuring the file system, you can create a branch in the Monorepo for your code base, then create a pull request to get it merged in.

Once a pull request is made, the Monorepo team will review everything going into the shared Monorepo space to make sure the code fits with the standard.

New extensions will need to be discussed before being added into the Monorepo.

With the project on the Monorepo, you will need to work with DevOps to reconfigure how the app gets built and deployed.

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

The monorepo is organized as follows:

```text
mepworkspace/
├── apps/                  # Applications
├── libs/                  # Shared libraries
│   ├── core/              # Core utilities and services
│   ├── feature-modules/   # Feature modules
│   ├── ui/                # UI components
│   └── util/              # Utility functions
├── tools/                 # Build and development tools
├── nx.json                # Nx configuration
├── package.json           # Workspace package definition
└── tsconfig.base.json     # Base TypeScript configuration
```

## CI/CD Pipeline

The monorepo uses Bamboo for continuous integration and deployment. After creating your application, fill out the CI/CD form to set up automated builds and deployments.

### Setting up CI/CD

1. Complete your application development
2. Fill out the CI/CD request form (available in the MEP Monorepo General chat)
3. The DevOps team will set up the necessary build and deployment pipelines

## Contributing

1. Create a feature branch from the main branch
2. Make your changes following the established coding standards
3. Write appropriate tests for your changes
4. Create a pull request with a clear description of your changes
5. Address any feedback from code reviewers

## Other Info

The Monorepo uses [NgRx](https://ngrx.io/) as a way of managing state between the apps. While they don’t have it as a requirement to be on the Monorepo, it is very strongly recommended.

An intro video to NgRx can be found [here](https://app.pluralsight.com/library/courses/angular-ngrx-getting-started/table-of-contents).

The Monorepo has weekly meetings to discuss what is happening between teams. This helps make sure everyone is aware of shared changes.

To be invited to the weekly meetings (1 representative from each team), contact Matthew Dexter, <matthew_dexter@trimble.com>.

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
