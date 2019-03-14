import { NgModule } from "@angular/core";
import { RouterModule } from "@angular/router";
import { EstimatingModule } from "./EstimatingModule";
import { ProjectsComponent } from "./ProjectsComponent";
import { CreateEstimateComponent } from "./CreateEstimateComponent";
import { EstimateCreationComponent } from "./EstimateCreationComponent";
import { EstimatesComponent } from "./EstimatesComponent";
import { PageComponent } from "./spreadsheet/components/PageComponent";
import { EstimateFilesComponent } from "./EstimateFilesComponent";
import { ProjectComponent } from "./ProjectComponent";
import { ProjectSettingComponent } from "./ProjectSettingComponent";
import { ProjectFilesComponent } from "./ProjectFilesComponent";
import { ProjectMembersComponent } from "./ProjectMembersComponent";
import { Viewer3DComponent } from "./Viewer3DComponent";
import { FolderComponent } from "./FolderComponent";
import { ProjectCreationComponent } from "./ProjectCreationComponent";

@NgModule({
    imports: [
        EstimatingModule,
        RouterModule.forChild([
            { path: "", component: ProjectsComponent, pathMatch: "full" },
            { path: "create", component: ProjectCreationComponent },
            { path: "create/dashboard", component: ProjectCreationComponent },
            // TODO: Remove when no longer needed.
            { path: ":projectId/oldcreateestimate", component: CreateEstimateComponent },
            { path: ":projectId/estimates", component: EstimatesComponent },
            { path: ":projectId/estimates/create", component: EstimateCreationComponent },
            { path: ":projectId/estimates/create/dashboard", component: EstimateCreationComponent },
            { path: ":projectId/estimates/:estimateId/spreadsheet", component: PageComponent },
            { path: ":projectId/estimates/:estimateId/files", component: EstimateFilesComponent },
            { path: ":projectId", component: ProjectComponent },
            { path: ":projectId/setting", component: ProjectSettingComponent },
            { path: ":projectId/files", component: ProjectFilesComponent },
            { path: ":projectId/members", component: ProjectMembersComponent },
            { path: ":projectId/viewer3d/:fileId", component: Viewer3DComponent },
            { path: ":projectId/folders/:folderId", component: FolderComponent },
            { path: "**", redirectTo: "" }
        ])
    ],
    exports: [
        RouterModule
    ]
})
export class EstimatingRoutingModule {
}
