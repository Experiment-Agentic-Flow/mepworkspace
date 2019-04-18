
import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { DomSanitizer } from "@angular/platform-browser";
import { RouterModule } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { MatIconModule, MatIconRegistry } from "@angular/material";
import { CommonComponentsModule } from "../../common/components/CommonComponentsModule";

import { EstimateSpreadsheetModule } from "./spreadsheet/EstimateSpreadsheetModule";
import { BimModule } from "./bim/BimModule";

// TODO: Break them into modules
import { BreadcrumbComponent } from './BreadcrumbComponent';
import { ConnectFolderComponent } from './ConnectFolderComponent';
import { CreateEstimateComponent } from './CreateEstimateComponent';
import { EstimateButtonsComponent } from './EstimateButtonsComponent';
import { EstimateCreationComponent } from './EstimateCreationComponent'
import { EstimateDetailsComponent } from './EstimateDetailsComponent';
import { EstimateFilesComponent } from './EstimateFilesComponent';
import { EstimatesComponent } from './EstimatesComponent';
import { EstimatesHeaderComponent } from './EstimatesHeaderComponent';
import { FolderComponent } from './FolderComponent';
import { InvitePersonsComponent } from './InvitePersonsComponent';
import { PageComponent } from "./spreadsheet/components/PageComponent";
import { ProjectAttributeComponent } from './ProjectAttributeComponent';
import { ProjectButtonsComponent } from './ProjectButtonsComponent';
import { ProjectComponent } from './ProjectComponent';
import { ProjectCreationComponent } from './ProjectCreationComponent';
import { ProjectFilesComponent } from './ProjectFilesComponent';
import { ProjectFiltersComponent } from './ProjectFiltersComponent';
import { ProjectMembersComponent } from './ProjectMembersComponent';
import { ProjectsComponent } from './ProjectsComponent';
import { ProjectSettingComponent } from './ProjectSettingComponent';
import { SearchPersonComponent } from './SearchPersonComponent';
import { Viewer3DComponent } from './Viewer3DComponent';
import { WizardStep3Component } from './WizardStep3Component';

// May move these to root module
import { SettingsManager } from "../../common/settings/SettingsManager";
import { ViewerSettings } from "./ViewerSettings"

import { EstimatingSvgCollection } from "./images/EstimatingSvgCollection";
import { WjInputModule } from "wijmo/wijmo.angular2.input";
import { LoadingModule } from "ngx-loading";
import { DateFormatPipe } from "./DateFormatPipe";
import { TwineCommonModule } from "libs/twine-libraries/src/lib/common/twine-common.module";

export const estimatingRoutes = [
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
];

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        MatIconModule,
        CommonComponentsModule,
        TwineCommonModule,
        BimModule,
        EstimateSpreadsheetModule,
        WjInputModule,
        LoadingModule,
        RouterModule
    ],
    declarations: [
        EstimatesComponent,
        EstimatesHeaderComponent,
        EstimateFilesComponent,
        CreateEstimateComponent,
        SearchPersonComponent,
        InvitePersonsComponent,
        ProjectsComponent,
        ProjectCreationComponent,
        ProjectFilesComponent,
        ProjectMembersComponent,
        WizardStep3Component,
        ProjectAttributeComponent,
		ProjectButtonsComponent,
        EstimateButtonsComponent,
        EstimateDetailsComponent,
        ProjectFiltersComponent,
        ProjectComponent,
        ProjectSettingComponent,
        Viewer3DComponent,
        ConnectFolderComponent,
        FolderComponent,
        BreadcrumbComponent,
        EstimateCreationComponent,
        DateFormatPipe
    ],
    exports: [
        EstimatesComponent,
        EstimateDetailsComponent,
        DateFormatPipe,
        BreadcrumbComponent
   ],
    bootstrap: [
    ],
    // If a component is dynamically placed and NOT in the HTML, it needs to be listed here as well as declarations.
    entryComponents: [
        EstimatesHeaderComponent
    ]
})
export class EstimatingModule {
    constructor(
        settingsManager: SettingsManager,
        registry: MatIconRegistry,
        sanitizer: DomSanitizer) {

        // Register required SVGs.
        EstimatingSvgCollection.register(registry, sanitizer);

        // Register this module's setting types
        settingsManager.register(ViewerSettings);
        // TODO: Others
    }
}
