# Shared Projects Desktop UI

- [Shared Projects Desktop UI](#shared-projects-desktop-ui)
- [Overview](#overview)
- [InnerSource](#innersource)
- [The SPDU Tech Stack and Interactions](#the-spdu-tech-stack-and-interactions)
- [Integrating the SPDU with Your Application](#integrating-the-spdu-with-your-application)
  - [Use the Sample Application As a Guide](#use-the-sample-application-as-a-guide)
  - [Video Walkthrough of the Sample Application](#video-walkthrough-of-the-sample-application)
  - [Understanding the Details of the Sample Application](#understanding-the-details-of-the-sample-application)
  - [Event Interaction Between the Desktop and the SPDU](#event-interaction-between-the-desktop-and-the-spdu)
  - [Understanding the Sample Application's Event Log](#understanding-the-sample-applications-event-log)
  - [Language, Locale, and Chromium](#language-locale-and-chromium)
  - [Project Data Fields Description](#project-data-fields-description)
- [Project Details](#project-details)
  - [Supported Environments](#supported-environments)
  - [Pagination Plan](#pagination-plan)
  - [Rate Limiting](#rate-limiting)
  - [Quality Standards](#quality-standards)
  - [Installation](#installation)
  - [Definitions](#definitions)
  - [Environment Variables](#environment-variables)
  - [Documentation](#documentation)
  - [Library Support](#library-support)

A small single-purpose web application that is designed to be used by
multiple desktop applications to add consistent integration to Trimble
Connect projects. It is part of Trimble\'s MEP core shared
features.

# Overview

| Library Name        | Shared Projects Desktop UI                                                                                                                                                                                                       |
| :------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- |
| Distribution Method | Web UI application, utilized from a desktop application via the CefSharp library                                                                                                                                                 |
| Current Version     | prod 1.0.0                                                                                                                                                                                                                       |
| Summary             | The Shared Projects Desktop UI (SPDU) is a small web application that is designed to be used by desktop applications to easily add basic integration to Trimble Connect projects. It is part of Trimble\'s core shared features. |
| Target Environments | Windows Desktop (WinForms & WPF only). The UI portion is web hosted. dev, stg, and prod environments are available.                                                                                                              |
| Service Status      | In Progress                                                                                                                                                                                                                      |
| Capabilities        | Create, select, and edit Trimble Connect projects. An additional field, Internal Project ID, is available in addition to the standard Trimble Connect project data.                                                              |
| Limitations         | Project delete is not supported. Locale is fixed to North America. The TIDv4 access token and Trimble Connect license ID must be supplied by the desktop application.                                                            |     |
|                     |                                                                                                                                                                                                                                  |

Desktop applications which use the SPDU will benefit by having a simple
UI integration with Trimble Connect projects that will also provide a
consistent user experience with other desktop applications that use the
SPDU.

Users may select projects directly from this root
interface: 

![](../../apps/spdui/images/spud-projects-grid.png)

They can create projects using the Create Project feature:

![](../../apps/spdui/images/spdu-create-project-window.png)

Finally, they can edit existing projects:

![](../../apps/spdui/images/spdu-edit-project-window.png)

# InnerSource 

| Item                 | Description                                                             |
| :------------------- | :---------------------------------------------------------------------- |
| Trusted Committer(s) | Sergiu Solomon, Christopher Johnson, Rich Olson, Scott Maness           |
| Link To Repo (UI)    | <https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse> |
| Enabled              | Yes                                                                     |
|                      |                                                                         |

# The SPDU Tech Stack and Interactions

![SPDU Tech Stack Diagram](../../apps/spdui/images/SPUD%20Tech%20Stack.png)

The SPDU web application interacts with the ExtendedProjectsService
backend service, which further orchestrates calls to the Trimble Connect
API and Trimble Connect PSet API as needed. All project information is
stored either in Trimble Connect, or Trimble Connect PSets.

Behind the scenes, these endpoints are being called to service requests
from UI interactions:

- GET /extendedprojects/procurementprojects - to obtain the list
  of projects
- POST /extendedprojects/procurementprojects - to create a new
  project
- PUT /extendedprojects/procurementprojects - to update an
  existing project

# Integrating the SPDU with Your Application

## Use the Sample Application As a Guide

The Sample Application can be found in the
[Shared-Projects-Desktop-UI-SampleClientApp](https://bitbucket.trimble.tools/projects/CSFP/repos/shared-projects-desktop-ui-sampleclientapp/browse) Bitbucket
repository. It is a Windows WPF application written in C#.

It integrates with the SPDU via the CefSharp library. You can learn more
about CefSharp from the <https://cefsharp.github.io/> page.

Below is an image of the sample desktop application:

![](../../apps/spdui/images/spdu-sample-app-main-window.png)

## Video Walkthrough of the Sample Application

[![SPDU Developer Training Video](../../apps/spdui/images/SPUD-Developer-Training-Video-Frame.png)](https://drive.google.com/file/d/1Bjg4PV_KHDYrYEHbIncIo_8692XMNt12/view?usp=drivesdk 'SPDU Developer Training Video')

## Understanding the Details of the Sample Application

The most up-to-date and detailed information about the sample
application will be found in the README.md file for application in
Bitbucket -
<https://bitbucket.trimble.tools/projects/CSFP/repos/shared-projects-desktop-ui-sampleclientapp/browse>.

We'll cover a quick explanation here.

The **Frontend url** indicates where the CefSharp library will connect when it brings up a Chromium browser to render the page in a desktop window.

Valid values are:

| Environment | URL                                                          |
| :---------- | :----------------------------------------------------------- |
| localhost   | http://localhost:4200 (development only)                     |
| dev         | https://dev-shared-projects-desktop-ui.trimbleplatform.ninja |
| stg         | https://stg-shared-projects-desktop-ui.trimbleplatform.ninja |
| prod        | https://shared-projects-desktop-ui.trimbleplatform.com       |
| prod-eu     | https://shared-projects-desktop-ui-eu.trimbleplatform.com    |

Paste in a valid access token into the **Access Token** field.

Trimble Connect License ID handling is covered in the **TC licenses url**, **MEP licensing url**, and the **Core Feature** inputs. Licensing
data is populated when the **Get license data** button is pressed.
**Trimble Connect Licenses** and **MEP licenses** are populated upon success from pressing the **Get license data**. When you make a
selection of one of the licenses in the **Trimble Connect Licenses**
list, the associated license id will appear in the **TC license
id** field.

Pressing the **Generate load url** button will collect information
from **Frontend url**, **Access Token** (pasted earlier), and **TC
license id** (if an id is available), and build the **Load url**. 

The **Load url** is formatted
thus:` {url}/login?accesstoken=<token>&licenseId=<licenseid>`

The see the SPDU in action, press the **Start Browser** button. If all
is well, you should see something like this: (and please note that the
window\'s title is set by the desktop application, *not* by the SPDU)

## Event Interaction Between the Desktop and the SPDU

The communication between the desktop application and the SPDU is done
in large part via events.

See the file SampleDialogWrapper.cs for examples on catching events from
the SPDU.

| Event                | Data Sent to SPDU     | Data Returned from SPDU | Notes                                                                                                                                                                                                                            |
| :------------------- | :-------------------- | :---------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OnProjectSelected    | None                  | Project ID (string)     | You may choose to close the SPDU window upon receiving this event. This event is triggered by a double click on one of the projects in the project list, or when the user clicks on the Select Project button.                   |
| OnStartProjectCreate | Access Token (string) | None                    | The objective with this event is to make sure the SPDU has an active token to send to the backend service if the user decides to create a project. Since tokens expire, it is important to send a current token.                 |
| OnProjectCreated     | None                  | Project ID (string)     | You may opt to use the Project ID as the user's selection if you choose. You can close the window upon receiving the event.                                                                                                      |
| OnStartProjectEdit   | Access Token (string) | None                    | The objective with this event is to make sure the SPDU has an active token to send to thebackend service if theuser decides to commit editing changes to a project. Sincetokens expire, it is important to send a current token. |
| OnError              | None                  | Error message (string)  | Errors that occur during editing and creating projects are returned to the application. You may choose to handle these as you wish. The SPDU should show brief messages (toasts) in the Chromium browser that the user can see.  |
|                      |                       |                         |

 

## Understanding the Sample Application's Event Log

Events are presented in "most recent first" order. In this example,
the order of events is OnStartProjectEdit, OnProjectSelected,
OnStartProjectCreate. Therefore, OnStartProjectCreate is on top.

## Language, Locale, and Chromium

When using the "NoBrowserFactory" approach, language / locale is set one time, during the initialization of Chromium. It can be seen in the sample app; an snippet of the code follows.

Consult the [sample application](https://bitbucket.trimble.tools/projects/CSFP/repos/shared-projects-desktop-ui-sampleclientapp/browse) for more details on this topic.

```csharp
// --- excerpt from WrappedBrowser.cs ---
// For setting the language
if (!CefSharp.Cef.IsInitialized)
{
  // CEF can only be initialized once per process. This is a limitation of the underlying CEF/ Chromium framework. You can change many(not all)
  // settings at runtime through RequestContextetPreference.See https://github.com/cefsharp/CefSharpiki/General-Usage#request-context-browser-isolation
  // Use Cef.IsInitialized to guard against this exception. If you are seeing this unexpectedly then you are likely calling Cef.Initialize after you've
  // created an instance of the ChromiumWebBrowser. it must be before the first instance is created.
  if (!string.IsNullOrEmpty(locale) || !string.IsNullOrEmptacceptLanguageList))
  {
    CefSettings settings = new CefSettings();
    if (!string.IsNullOrEmpty(locale))
    {
        settings.Locale = locale;
    }
    if (!string.IsNullOrEmpty(acceptLanguageList))
    {
        settings.AcceptLanguageList = acceptLanguageList;
    }
    {
        CefSharp.Cef.Initialize(settings);
    }
  }
}
```

## Project Data Fields Description

- **Name**: required, string. This the name of the project.
- **Internal Project ID**: string, 15 chars max. Extension to the core
  Trimble Connect project fields.
- **Description**: string. Description of the project.
- **Start Date**: Date. The date when the project is scheduled to
  start.
- **End Date**: Date. The date when the project is scheduled to end.
- **Invite Others To This Project**: List of email addresses. 0 or
  more addresses of people invited to join the project. Press Enter
  after each email address entered.

# Project Details

## Supported Environments

- Windows using CefSharp tested and documented. Note that CefSharp is Windows only. 
- macOS and linux not natively supported.

## Pagination Plan

- No plan at present

## Rate Limiting

- None

## Quality Standards

| Metric                                                                         | Value                                                                                                                       |
| :----------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------- |
| Code Coverage                                                                  | **Statements:** 98.47% ( 129/131 ) **Branches:** 100% ( 1/1 ) **Functions:** 95.34% ( 41/43 ) **Lines:** 98.36% ( 120/122 ) |
| Dogfooding                                                                     | Desktop application developers are performing trials of using the SPDU in stg.                                              |
| Other Metrics                                                                  |                                                                                                                             |
| Performance monitoring in place                                                |
| Automated Deployment                                                           | The hosted portion is automatically deployed via Bamboo.                                                                    |
| Implements a specific standard versioning strategy such as Semantic Versioning | Sematic Versioning                                                                                                          |
| GDPR Compliant                                                                 | No personal information is stored.                                                                                          |
|                                                                                |                                                                                                                             |

## Installation

- The SPDU user interface is web hosted; no installation required.

## Definitions

- N/A

## Environment Variables

- None

## Documentation

- Sample desktop application README.md

- Integration Walkthrough Video

## Library Support

|                           |                               |
| :------------------------ | :---------------------------- |
| Technical Support Contact |                               |
| Release Notes             |                               |
| FAQs                      |                               |
| Bug Reports               |                               |
| Escalation Contact        | Stan Kislyuk or Suhail Pathan |
|                           |                               |
