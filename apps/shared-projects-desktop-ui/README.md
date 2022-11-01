# Shared Projects Desktop UI

A small single-purpose web application that is designed to be used by
multiple desktop applications to add consistent integration to Trimble
Connect projects. It is part of Trimble\'s MEP core shared
features.

Overview
--------

MEPLibraryProperties



| Library Name | Shared Projects Desktop UI |
| --- | --- |
| Distribution Method | Web UI application, utilized from a desktop application via the CefSharp library |
| Current Version | stg 0.1.6 |
| Summary | The Shared Projects Desktop UI (SPDU) is a small web application that is designed to be used by desktop applications to easily add basic integration to Trimble Connect projects. It is part of Trimble\'s core shared features. |
| Target Environments | Windows Desktop (WinForms & WPF only). The UI portion is web hosted. dev, stg, and prod environments are available. |
| Service Status | In Progress |
| Capabilities | Create, select, and edit Trimble Connect projects. An additional field, Internal Project ID, is available in addition to the standard Trimble Connect project data. |
| Limitations | Project delete is not supported. Locale is fixed to North America. The TIDv4 access token and Trimble Connect license ID must be supplied by the desktop application. | 


Desktop applications which use the SPDU will benefit by having a simple
UI integration with Trimble Connect projects that will also provide a
consistent user experience with other desktop applications that use the
SPDU.

Users may select projects directly from this root
interface: 

They can create projects using the Create Project feature:

[ ]{.confluence-embedded-file-wrapper .confluence-embedded-manual-size}

Finally, they can edit existing projects:

[ ]{.confluence-embedded-file-wrapper .confluence-embedded-manual-size}

InnerSource 
------------

  ---------------------- -------------------------------------------------------------------------
  Trusted Committer(s)   Sergiu Solomon, Christopher Johnson, Rich Olson, Scott Maness
  Link To Repo (UI)      <https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse>
  Enabled                Yes
  ---------------------- -------------------------------------------------------------------------

The SPDU Tech Stack and Interactions
------------------------------------

The SPDU web application interacts with the ExtendedProjectsService
backend service, which further orchestrates calls to the Trimble Connect
API and Trimble Connect PSet API as needed. All project information is
stored either in Trimble Connect, or Trimble Connect PSets.

Behind the scenes, these endpoints are being called to service requests
from UI interactions:

-   -   GET /extendedprojects/procurementprojects - to obtain the list
        of projects
    -   POST /extendedprojects/procurementprojects - to create a new
        project
    -   PUT /extendedprojects/procurementprojects - to update an
        existing project

Integrating the SPDU with Your Application
------------------------------------------

### Use the Sample Application As a Guide

The Sample Application can be found in the
[Shared-Projects-Desktop-UI-SampleClientApp](https://bitbucket.trimble.tools/projects/CSFP/repos/shared-projects-desktop-ui-sampleclientapp/browse){.external-link} Bitbucket
repository. It is a Windows WPF application written in C\#.

It integrates with the SPDU via the CefSharp library. You can learn more
about CefSharp from the <https://cefsharp.github.io/> page.

Below is an image of the sample desktop application:

[ ]{.confluence-embedded-file-wrapper .confluence-embedded-manual-size}

### [Video Walkthrough of the Sample Application]{.confluence-embedded-file-wrapper .confluence-embedded-manual-size}

[ 800
https://drive.google.com/file/d/1Bjg4PV\_KHDYrYEHbIncIo\_8692XMNt12/view?usp=drivesdk
false 600 ]{.confluence-embedded-file-wrapper
.confluence-embedded-manual-size}

### [Understanding the Details of the Sample Application]{.confluence-embedded-file-wrapper .confluence-embedded-manual-size}

[The most up-to-date and detailed information about the sample
application will be found in the README.md file for application in
Bitbucket -
<https://bitbucket.trimble.tools/projects/CSFP/repos/shared-projects-desktop-ui-sampleclientapp/browse>.]{.confluence-embedded-file-wrapper
.confluence-embedded-manual-size}

[We\'ll do a quick explanation here.]{.confluence-embedded-file-wrapper
.confluence-embedded-manual-size}

[The **Frontend url** indicates where the CefSharp library will connect
when it brings up a Chromium browser to render the page in a desktop
window. ]{.confluence-embedded-file-wrapper
.confluence-embedded-manual-size}Valid values are:

  Environment   URL
  ------------- --------------------------------------------------------------------------------------------------------------------------
  localhost     <http://localhost:4200> (development only)
  dev           <https://dev-shared-projects-desktop-ui.trimbleplatform.ninja/>
  stg           <https://stg-shared-projects-desktop-ui.trimbleplatform.ninja/>
  prod          [https://shared-projects-desktop-ui.trimbleplatform.com/](https://stg-shared-projects-desktop-ui.trimbleplatform.ninja/)

Paste in a valid access token into the **Access Token **field.

Trimble Connect License ID handling is covered in the **TC licenses
url**, **MEP licensing url**, and the **Core Feature** inputs. Licensing
data is populated when the **Get license data **button is pressed.
**Trimble Connect Licenses **and **MEP licenses **are populated upon
success from pressing the **Get license data**. When you make a
selection of one of the licenses in the **Trimble Connect Licenses**
list, the associated license id will appear in the **TC license
id **field.

Pressing the **Generate load url** button will collect information
from **Frontend url**, **Access Token** (pasted earlier), and **TC
license id **(if an id is available), and build the **Load url**. 

The **Load url** is formatted
thus:` {url}/login?accesstoken=<token>&licenseId=<licenseid>`

The see the SPDU in action, press the **Start Browser** button. If all
is well, you should see something like this: (and please note that the
window\'s title is set by the desktop application, *not* by the SPDU)

### Event Interaction Between the Desktop and the SPDU {#event-interaction-between-the-desktop-and-the-spdu .auto-cursor-target}

The communication between the desktop application and the SPDU is done
in large part via events.

See the file SampleDialogWrapper.cs for examples on catching events from
the SPDU.

+----------------+----------------+----------------+----------------+
| Event          | Data Sent to   | Data Returned  | Notes          |
|                | SPDU           | from SPDU      |                |
+================+================+================+================+
| OnP            | None           | Project ID     | You may choose |
| rojectSelected |                | (string)       | to close the   |
|                |                |                | SPDU window    |
|                |                |                | upon receiving |
|                |                |                | this event.    |
|                |                |                | This event is  |
|                |                |                | triggered by a |
|                |                |                | double click   |
|                |                |                | on one of the  |
|                |                |                | projects in    |
|                |                |                | the project    |
|                |                |                | list, or when  |
|                |                |                | the user       |
|                |                |                | clicks on the  |
|                |                |                | Select Project |
|                |                |                | button.        |
+----------------+----------------+----------------+----------------+
| OnStar         | Access Token   | None           | The objective  |
| tProjectCreate | (string)       |                | with this      |
|                |                |                | event is to    |
|                |                |                | make sure the  |
|                |                |                | SPDU has an    |
|                |                |                | active token   |
|                |                |                | to send to the |
|                |                |                | backend        |
|                |                |                | service if the |
|                |                |                | user decides   |
|                |                |                | to create a    |
|                |                |                | project. Since |
|                |                |                | tokens expire, |
|                |                |                | it is          |
|                |                |                | important to   |
|                |                |                | send a current |
|                |                |                | token.         |
+----------------+----------------+----------------+----------------+
| On             | None           | Project ID     | You may opt to |
| ProjectCreated |                | (string)       | use the        |
|                |                |                | Project ID as  |
|                |                |                | the user\'s    |
|                |                |                | selection if   |
|                |                |                | you choose.    |
|                |                |                | You can close  |
|                |                |                | the window     |
|                |                |                | upon receiving |
|                |                |                | the event.     |
+----------------+----------------+----------------+----------------+
| OnSt           | Access Token   | None           | The objective  |
| artProjectEdit | (string)       |                | with this      |
|                |                |                | event is to    |
|                |                |                | make sure the  |
|                |                |                | SPDU has an    |
|                |                |                | active token   |
|                |                |                | to send to the |
|                |                |                | backend        |
|                |                |                | service if the |
|                |                |                | user decides   |
|                |                |                | to commit      |
|                |                |                | editing        |
|                |                |                | changes to a   |
|                |                |                | project. Since |
|                |                |                | tokens expire, |
|                |                |                | it is          |
|                |                |                | important to   |
|                |                |                | send a current |
|                |                |                | token.         |
+----------------+----------------+----------------+----------------+
| OnError        | None           | Error message  | ::: {.co       |
|                |                | (string)       | ntent-wrapper} |
|                |                |                | Errors that    |
|                |                |                | occur during   |
|                |                |                | editing and    |
|                |                |                | creating       |
|                |                |                | projects are   |
|                |                |                | returned to    |
|                |                |                | the            |
|                |                |                | application.   |
|                |                |                | You may choose |
|                |                |                | to handle      |
|                |                |                | these as you   |
|                |                |                | wish. The SPDU |
|                |                |                | should show    |
|                |                |                | brief messages |
|                |                |                | (toasts) in    |
|                |                |                | the Chromium   |
|                |                |                | browser that   |
|                |                |                | the user can   |
|                |                |                | see.           |
|                |                |                |                |
|                |                |                | { Insert       |
|                |                |                | sample error   |
|                |                |                | messages }     |
|                |                |                |                |
|                |                |                | \              |
|                |                |                | :::            |
+----------------+----------------+----------------+----------------+

### Understanding the Sample Application\'s Event Log

Events are presented in \"most recent first\" order. In this example,
the order of events is OnStartProjectEdit, OnProjectSelected,
OnStartProjectCreate. Therefore, OnStartProjectCreate is on top.

### Project Data Fields Description

-   **Name**: required, string. This the name of the project.
-   **Internal Project ID**: string, 15 chars max. Extension to the core
    Trimble Connect project fields.
-   **Description**: string. Description of the project.
-   **Start Date**: Date. The date when the project is scheduled to
    start.
-   **End Date**: Date. The date when the project is scheduled to end.
-   **Invite Others To This Project**: List of email addresses. 0 or
    more addresses of people invited to join the project. Press Enter
    after each email address entered.

\

### Supported Environments

Windows using CefSharp tested and documented. Note that CefSharp is Windows only. 

### Pagination Plan

No plan at present

### Rate Limiting

None

### Quality Standards

| Letter | Digit | Character |
| :----: | :---: | :-------: |
| a      | 4     | $         |
|        | 365   | (         |
| b      |       | ^         |

| Metric | Value |
| :---- | :---- |
| Code Coverage | Statements: 98.47% ( 129/131 )  |
| | Branches: 100% ( 1/1 ) |
| | Functions: 95.34% ( 41/43 ) |
| | Lines: 98.36% ( 120/122 ) |



## Dogfooding 
Desktop application developers are performing trials of using the SPDU in stg.

## Other Metrics   

  Performance monitoring in place                                                                                \

  Automated Deployment                                                                                           The hosted portion is automatically deployed via Bamboo.

  [Implements a specific standard versioning strategy such as Semantic Versioning]{style="color: rgb(0,0,0);"}   Sematic Versioning

  GDPR Compliant                                                                                                 No personal information is stored.
  -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

\

### Installation

Describe the installation process for this library. 

### Definitions

List and define key terms for this library. 

### Environment Variables

List, define, and show valid values for necessary environment
variables. 

### Documentation

Provide links to quick guides and cookbooks . 

\

librarySupport

Enter the support details below. These will appear in the API Library
summary table

+--------------------------+-------------------------------------------+
| Technical Support        | \                                         |
| Contact                  |                                           |
+--------------------------+-------------------------------------------+
| Release Notes            | ::: {.content-wrapper}                    |
|                          | Where to find release notes               |
|                          | :::                                       |
+--------------------------+-------------------------------------------+
| FAQs                     | ::: {.content-wrapper}                    |
|                          | Where to find FAQs                        |
|                          | :::                                       |
+--------------------------+-------------------------------------------+
| Bug Reports              | ::: {.content-wrapper}                    |
|                          | \                                         |
|                          | :::                                       |
+--------------------------+-------------------------------------------+
| Escalation Contact       | ::: {.content-wrapper}                    |
|                          | Stan Kislyuk or Suhail Pathan             |
|                          | :::                                       |
+--------------------------+-------------------------------------------+

\

\

\

\

\

\

\

\

\
