import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { canActivateWithValidAuthentication } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import {
  DrawingFullNameCellTemplateComponent,
  DrawingFullNamePipe,
  SharedDrawingsUiModule,
} from '@hcworkspace/shared/estimating/drawings/ui';
import { SharedEstimatingEstimatesFeatureModule } from '@hcworkspace/shared/estimating/estimates/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedPlatformProjectFilesFeatureModule } from '@hcworkspace/shared/platform/project-files/feature';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { SharedUserInterfaceAutoSelectModule } from '@hcworkspace/shared/user-interface/auto-select';
import { SharedUserInterfaceDirectivesModule } from '@hcworkspace/shared/user-interface/directives';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SharedUserInterfaceMepSnackbarModule } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import {
  DxButtonModule,
  DxCheckBoxModule,
  DxContextMenuModule,
  DxDataGridModule,
  DxDropDownBoxModule,
  DxFileUploaderModule,
  DxListModule,
  DxLoadIndicatorModule,
  DxPopoverModule,
  DxPopupModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxTemplateModule,
  DxTextBoxModule,
  DxTooltipModule,
  DxTreeViewModule,
} from 'devextreme-angular';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { AddDrawingsAutoRenameCheckboxComponent } from './components/add-drawings-auto-rename-checkbox/add-drawings-auto-rename-checkbox.component';
import { AddDrawingsWithoutConnectComponent } from './components/add-drawings-without-connect/add-drawings-without-connect.component';
import { AddDrawingsComponent } from './components/add-drawings/add-drawings.component';
import { AiSchedulesListComponent } from './components/ai-schedules-list/ai-schedules-list.component';
import { AutomateSearchCategoryComponent } from './components/automate-search-category/automate-search-category.component';
import { ConnectDrawingsDropdownFoldersComponent } from './components/connect-drawings-folder-dropdown/connect-drawings-folders-dropdown.component';
import { ConnectDrawingsSyncMenuComponent } from './components/connect-drawings-sync-menu/connect-drawings-sync-menu.component';
import { DrawingFileUploaderComponent } from './components/drawing-file-uploader/drawing-file-uploader.component';
import { DrawingGridComponent } from './components/drawing-grid/drawing-grid.component';
import { ScaleSelectCellTemplateComponent } from './components/drawing-grid/templates/scale-select-template/scale-select-cell-template.component';
import { ScaleSelectComponent } from './components/drawing-grid/templates/scale-select/scale-select.component';
import { DrawingSelectionComponent } from './components/drawing-selection/drawing-selection.component';
import { DrawingTabComponent } from './components/drawing-tab/drawing-tab.component';
import { DrawingConversionSummaryComponent } from './components/drawings-conversion-summary/drawing-conversion-summary.component';
import { DrawingsConvertedProgressComponent } from './components/drawings-converted-progress/drawings-converted-progress.component';
import { DrawingFolderOptionsComponent } from './components/drawings-folder-options/drawings-folder-options.component';
import { ExportDrawingsComponent } from './components/export-drawings/export-drawings.component';
import { FoundScaleAiNotificationComponent } from './components/found-ai-scale/found-scale-ai-notification.component';
import { NewVersionDrawingsGridComponent } from './components/new-version-drawings/new-version-drawings-grid.component';
import { LinkDrawingsCellTemplateComponent } from './components/new-version-drawings/templates/link-drawings-cell-template/link-drawings-cell-template.component';
import { PreviousDrawingsComponent } from './components/previous-drawings/previous-drawings.component';
import { RenameDrawingMenuComponent } from './components/rename-drawing-menu/rename-drawing-menu.component';
import { RenameDrawingPopupComponent } from './components/rename-drawing-popup/rename-drawing-popup.component';
import { RenameDrawingComponent } from './components/rename-drawing/rename-drawing.component';
import { RequestConnectAccessComponent } from './components/request-connect-access/request-connect-access.component';
import { SearchTextPopupComponent } from './components/search-text-popup/search-text-popup.component';
import { TakeoffOptionsComponent } from './components/takeoff-options/takeoff-options.component';
import { VersionDrawingsFailuresDialogComponent } from './components/version-drawings-failures-dialog/version-drawings-failures-dialog.component';
import { VersionDrawingsLinkComponent } from './components/version-drawings-link/version-drawings-link.component';
import { LinkedDrawingsCellTemplateComponent } from './components/version-drawings-linked-grid/templates/linked-drawings-cell-template/linked-drawings-cell-template.component';
import { UnlinkDrawingsCellTemplateComponent } from './components/version-drawings-linked-grid/templates/unlink-drawings-cell-template/unlink-drawings-cell-template.component';
import { VersionDrawingsLinkedGridComponent } from './components/version-drawings-linked-grid/version-drawings-linked-grid.component';
import { VersionDrawingsProgressDialogComponent } from './components/version-drawings-progress-dialog/version-drawings-progress-dialog.component';
import { VersionDrawingsSelectionGridComponent } from './components/version-drawings-selection-grid/version-drawings-selection-grid.component';
import { VersionDrawingsComponent } from './components/version-drawings/version-drawings.component';
import { DrawingComponent } from './containers/drawing/drawing.component';
import { featureScopeFactory } from './transloco.scope';
import { RestoreDrawingComponent } from './components/restore-drawing/restore-drawing.component';
import { A11yModule } from "@angular/cdk/a11y";

export const drawingRoutes: Route[] = [
  { path: '', component: DrawingComponent, canActivate: [canActivateWithValidAuthentication] },
];
@NgModule({
  imports: [
    RouterModule,
    FeatureToggleModule,
    CommonModule,
    TranslocoModule,
    FormsModule,
    ReactiveFormsModule,
    ScrollingModule,
    DxButtonModule,
    DxCheckBoxModule,
    DxContextMenuModule,
    DxDataGridModule,
    DxDropDownBoxModule,
    DxFileUploaderModule,
    DxListModule,
    DxLoadIndicatorModule,
    DxPopupModule,
    DxScrollViewModule,
    DxSelectBoxModule,
    DxTemplateModule,
    DxTextBoxModule,
    DxTooltipModule,
    DxPopoverModule,
    DxTreeViewModule,
    NgSelectModule,
    SharedDrawingsUiModule,
    SharedLegacyUiModule,
    SharedLegacyUtilsCommonModule,
    SharedUserInterfaceAutoSelectModule,
    SharedUserInterfaceDirectivesModule,
    SharedUserInterfaceMepDialogModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepInfographicModule,
    SharedPlatformProjectsFeatureModule,
    SharedEstimatingEstimatesFeatureModule,
    AngularSvgIconModule.forRoot({
        loader: {
            provide: SvgLoader,
            useClass: SvgCustomLoader,
            deps: [HttpClient],
        },
    }),
    SharedUserInterfaceMepSpinnerModule,
    SharedPlatformProjectFilesFeatureModule,
    SharedUserInterfaceToggleButtonModule,
    SharedMepLicenseDataAccessModule,
    SharedUserInterfaceMepSnackbarModule,
    AiSchedulesListComponent,
    AddDrawingsAutoRenameCheckboxComponent,
    ConnectDrawingsSyncMenuComponent,
    ExportDrawingsComponent,
    DrawingFullNameCellTemplateComponent,
    DrawingFullNamePipe,
    ScaleSelectComponent,
    SearchTextPopupComponent,
    RestoreDrawingComponent,
    A11yModule
],
  declarations: [
    AddDrawingsComponent,
    AddDrawingsWithoutConnectComponent,
    AutomateSearchCategoryComponent,
    ConnectDrawingsDropdownFoldersComponent,
    DrawingComponent,
    DrawingFileUploaderComponent,
    DrawingFolderOptionsComponent,
    DrawingGridComponent,
    DrawingSelectionComponent,
    DrawingTabComponent,
    LinkDrawingsCellTemplateComponent,
    LinkedDrawingsCellTemplateComponent,
    NewVersionDrawingsGridComponent,
    PreviousDrawingsComponent,
    RenameDrawingComponent,
    RenameDrawingMenuComponent,
    RenameDrawingPopupComponent,
    RequestConnectAccessComponent,
    TakeoffOptionsComponent,
    UnlinkDrawingsCellTemplateComponent,
    VersionDrawingsComponent,
    VersionDrawingsLinkComponent,
    VersionDrawingsLinkedGridComponent,
    VersionDrawingsSelectionGridComponent,
    VersionDrawingsProgressDialogComponent,
    VersionDrawingsFailuresDialogComponent,
    FoundScaleAiNotificationComponent,
    ScaleSelectCellTemplateComponent,
    DrawingsConvertedProgressComponent,
    DrawingConversionSummaryComponent,
  ],
  exports: [
    AddDrawingsComponent,
    AddDrawingsWithoutConnectComponent,
    ConnectDrawingsDropdownFoldersComponent,
    DrawingComponent,
    DrawingFileUploaderComponent,
    DrawingGridComponent,
    DrawingSelectionComponent,
    DrawingTabComponent,
    NewVersionDrawingsGridComponent,
    RenameDrawingComponent,
    RenameDrawingPopupComponent,
    SearchTextPopupComponent,
    TakeoffOptionsComponent,
    VersionDrawingsComponent,
    VersionDrawingsLinkComponent,
    VersionDrawingsLinkedGridComponent,
    VersionDrawingsSelectionGridComponent,
    FoundScaleAiNotificationComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedDrawingsFeatureModule {}
