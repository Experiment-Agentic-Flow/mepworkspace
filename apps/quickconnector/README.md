# Quick Connector UI

- [Quick Connector UI](#quick-connector-ui)
- [Summary](#summary)
- [Overview](#overview)
- [Architecture](#architecture)
- [Service Dependencies](#service-dependencies)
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

![](../../apps/quickconnector/images/bendSolution.png)

Quick Connector displaying a complex tee solution

![](../../apps/quickconnector/images/teeSolution.png)


## Architecture

[Miro - Overview and Workflow](https://miro.com/app/board/uXjVMIyIePs=/?share_link_id=729060702013 "Miro - Overview and Workflow")

## Service dependencies
| Environment | NodeSolver | Discovery |
| :---- | :---- | :---- | 
| Development/Staging | https://stg-nodesolverws.mepdevelopment.com/api/v2/nodesolver/nodes |  https://cloud.stage.api.trimblecloud.com/topaz/discovery/v3/Components |
| Production |  https://nodesolver.trimbleplatform.com/api/v2/nodesolver/nodes |  https://cloud.api.trimble.com/topaz/discovery/v3/Components |


## Demo Video

[Quick Connector Demo Video](https://drive.google.com/file/d/10_66HjCagPYL7tfUWBPk5IlN9ssyxy6v/view?usp=sharing "Quick Connector Demo Video")


## Deployed Environments

- Development: https://dev-quickconnector.trimbleplatform.ninja/

- Staging: https://stg-quickconnector.trimbleplatform.ninja/

- Production: https://quickconnector.trimbleplatform.com/


## Owners
| Item | Description |
| :---- | :---- |
| Trusted Committer(s) | George Folea, Ionut Alesandrescu, József Kurta, Cristian Secheli |
| Link To Repo (UI) | <https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse> |
| Folders | apps/quickconnector/ &nbsp; apps/quickconnector-e2e/ &nbsp; libs/teklamep/quickconnector/ |