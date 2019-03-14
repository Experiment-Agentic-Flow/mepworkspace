import { NgModule } from "@angular/core";
import { RouterModule } from "@angular/router";
import { EstimatingModule } from "./EstimatingModule";
import { ProjectsComponent } from "app/estimating/ProjectsComponent";
import { CreateEstimateComponent } from "app/estimating/CreateEstimateComponent";
import { EstimateCreationComponent } from "app/estimating/EstimateCreationComponent";
import { EstimatesComponent } from "app/estimating/EstimatesComponent";
import { PageComponent } from "app/estimating/spreadsheet/components/PageComponent";
import { EstimateFilesComponent } from "app/estimating/EstimateFilesComponent";
import { ProjectComponent } from "app/estimating/ProjectComponent";
import { ProjectSettingComponent } from "app/estimating/ProjectSettingComponent";
import { ProjectFilesComponent } from "app/estimating/ProjectFilesComponent";
import { ProjectMembersComponent } from "app/estimating/ProjectMembersComponent";
import { Viewer3DComponent } from "app/estimating/Viewer3DComponent";
import { FolderComponent } from "app/estimating/FolderComponent";
import { ProjectCreationComponent } from "app/estimating/ProjectCreationComponent";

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
