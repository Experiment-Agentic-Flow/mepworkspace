# Quick Connector UI

- [Quick Connector UI](#quick-connector-ui)
- [Summary](#summary)
- [Overview](#overview)
- [Architecture](#architecture)
- [Dependencies](#dependencies)
- [Demo Video](#demo-video)
- [Deployed Environments](#deployed-environments)
- [Owners](#owners)


# Summary

Quick connector is a small application that helps the user browse, select and visualize in 3D solutions that can be used to connect multiple MEP elements in a designing environment. 

# Overview

| Library Name | Quick Connector UI |
| :--- | :--- |
| Distribution Method | Web UI application, utilized from a desktop application via the PortalClient library (CefSharp will be used in the near future) |
| Current Version | 1.1.2 (Production) |
| Target Environments | Windows Desktop (WinForms & WPF only). The UI portion is web hosted. dev, stg, and prod environments are available. |
| Service Status | In Progress |
| Capabilities | Browse, select and visualize 3D representation of the node solutions.  |
| Limitations | The TIDv4 access token must be supplied by the desktop application in order to access NodeSolver service and Topaz Discovery service 


Quick Connector displaying a simple bend solution.

![](../../apps/quick-connector/images/bend-solution.png)

Quick Connector displaying a complex tee solution

![](../../apps/quick-connector/images/bend-solution.png)


## Architecture

https://miro.com/app/board/uXjVMIyIePs=/?share_link_id=729060702013

## Dependencies
| Environment | Servicies |
| :---- | :---- |
| Development/Staging | NodeSolver:  https://stg-nodesolverws.mepdevelopment.com/api/v2/nodesolver/nodes Discovery:  https://cloud.stage.api.trimblecloud.com/topaz/discovery/v3/Components |
| Production | NodeSolver:  https://nodesolver.trimbleplatform.com/api/v2/nodesolver/nodes  Discovery:  https://cloud.api.trimble.com/topaz/discovery/v3/Components |


## Demo Video

- to be added


## Deployed Environments

- Develoment: https://dev-quickconnector.trimbleplatform.ninja/

- Staging: https://stg-quickconnector.trimbleplatform.ninja/

- Production: https://quickconnector.trimbleplatform.com/


## Owners
| Item | Description |
| :---- | :---- |
| Trusted Committer(s) | George Folea, Ionut Alesandrescu, József Kurta, Cristian Secheli |
| Link To Repo (UI) | <https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse> |
| Folders | apps/quickconnector/ apps/quickconnector-e2e/ libs/teklamep/quickconnector/ |