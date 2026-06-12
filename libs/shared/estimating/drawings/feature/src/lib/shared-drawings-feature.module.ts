import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Route, RouterModule } from '@angular/router';
import { canActivateWithValidAuthentication } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { DrawingFullNamePipe, SharedDrawingsUiModule } from '@hcworkspace/shared/estimating/drawings/ui';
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
  DxPopoverModule,
  DxPopupModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxTemplateModule,
  DxTooltipModule,
  DxTreeViewModule,
} from 'devextreme-angular';
import { DrawingsPageToolbarConnectComponent } from './components/drawings-page/toolbar/connect/drawings-page-toolbar.connect.component';
import { DrawingFilterTextComponent } from './components/drawing-filter-text/drawing-filter-text.component';
import { DrawingSelectionComponent } from './components/drawing-selection/drawing-selection.component';
import { DrawingTabComponent } from './components/drawing-tab/drawing-tab.component';
import { DrawingFolderOptionsComponent } from './components/drawings-folder-options/drawings-folder-options.component';
import { DrawingsPageComponent } from './components/drawings-page/drawings-page.component';
import { ExportDrawingsComponent } from './components/export-drawings/export-drawings.component';
import { FoundScaleAiNotificationComponent } from './components/found-ai-scale/found-scale-ai-notification.component';
import { LinkDrawingsCellTemplateComponent } from './components/new-version-drawings/templates/link-drawings-cell-template/link-drawings-cell-template.component';
import { RenameDrawingMenuComponent } from './components/rename-drawing-menu/rename-drawing-menu.component';
import { RenameDrawingPopupComponent } from './components/rename-drawing-popup/rename-drawing-popup.component';
import { RenameDrawingComponent } from './components/rename-drawing/rename-drawing.component';
import { RestoreDrawingComponent } from './components/restore-drawing/restore-drawing.component';
import { SearchTextPopupComponent } from './components/search-text-popup/search-text-popup.component';
import { TakeoffOptionsComponent } from './components/takeoff-options/takeoff-options.component';
import { LinkedDrawingsCellTemplateComponent } from './components/version-drawings-linked-grid/templates/linked-drawings-cell-template/linked-drawings-cell-template.component';
import { UnlinkDrawingsCellTemplateComponent } from './components/version-drawings-linked-grid/templates/unlink-drawings-cell-template/unlink-drawings-cell-template.component';
import { featureScopeFactory } from './transloco.scope';

export const drawingRoutes: Route[] = [
  { path: '', component: DrawingsPageComponent, canActivate: [canActivateWithValidAuthentication] },
];
@NgModule({
  imports: [
    RouterModule,
    CommonModule,
    TranslocoModule,
    FormsModule,
    ReactiveFormsModule,
    ScrollingModule,
    DxButtonModule,
    DxPopupModule,
    DxScrollViewModule,
    DxSelectBoxModule,
    DxTemplateModule,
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
    DrawingsPageToolbarConnectComponent,
    ExportDrawingsComponent,
    DrawingFilterTextComponent,
    DrawingFolderOptionsComponent,
    DrawingFullNamePipe,
    SearchTextPopupComponent,
    RestoreDrawingComponent,
  ],
  declarations: [
    DrawingSelectionComponent,
    DrawingTabComponent,
    LinkDrawingsCellTemplateComponent,
    LinkedDrawingsCellTemplateComponent,
    RenameDrawingComponent,
    RenameDrawingMenuComponent,
    RenameDrawingPopupComponent,
    TakeoffOptionsComponent,
    UnlinkDrawingsCellTemplateComponent,
    FoundScaleAiNotificationComponent,
  ],
  exports: [
    DrawingSelectionComponent,
    DrawingTabComponent,
    RenameDrawingComponent,
    RenameDrawingPopupComponent,
    SearchTextPopupComponent,
    TakeoffOptionsComponent,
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
