import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModelsContainerComponent } from './containers/model/models-container.component';
import { Route, RouterModule } from '@angular/router';
import { ModelGridComponent } from './components/model-grid/model-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';
import { ThumbnailCellTemplateComponent } from './components/model-grid/template/thumbnail-cell-template/thumbnail-cell-template.component';
import { VersionIconCellTemplateComponent } from './components/model-grid/template/version-icon-cell-template/version-icon-cell-template.component';
import { PreviousVersionsComponent } from './components/previous-versions/previous-versions.component';
import {
  DxFileUploaderModule,
  DxListModule,
  DxPopupModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxTagBoxModule,
  DxTemplateModule,
  DxTreeViewModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { ManageModelsComponent } from './components/manage-models/manage-models.component';
import { UpdateModelVersionDialogComponent } from './components/update-model-version-dialog/update-model-version-dialog.component';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SharedPlatformProjectFilesFeatureModule } from '@hcworkspace/shared/platform/project-files/feature';
import { SharedUserInterfaceMepProgressDialogModule } from '@hcworkspace/shared/user-interface/mep-progress-dialog';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { LivecountModelsDataAccessModule } from '@hcworkspace/livecount/models/data-access';
import { ShowHidePreviousVersionsCellTemplateComponent } from './components/model-grid/template/show-hide-previous-versions-cell-template/show-hide-previous-versions-cell-template.component';
import { ModelsPageComponent } from './components/models-page/models-page.component';

export const modelRoutes: Route[] = [{ path: '', component: ModelsContainerComponent }];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    DxPopupModule,
    DxFileUploaderModule,
    DxTreeViewModule,
    DxScrollViewModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepInfographicModule,
    SharedPlatformProjectFilesFeatureModule,
    RouterModule.forChild(modelRoutes),
    DxTemplateModule,
    SharedUserInterfaceMepProgressDialogModule,
    SharedUserInterfaceMepSpinnerModule,
    LivecountModelsDataAccessModule,
    DxSelectBoxModule,
    DxListModule,
    DxTagBoxModule,
    DxTooltipModule,
    VersionIconCellTemplateComponent,
    ManageModelsComponent,
    PreviousVersionsComponent,
    ShowHidePreviousVersionsCellTemplateComponent,
    UpdateModelVersionDialogComponent,
    ModelsPageComponent,
  ],
  declarations: [ModelsContainerComponent, ModelGridComponent, ThumbnailCellTemplateComponent],
  exports: [ModelsContainerComponent, ModelGridComponent, RouterModule, ThumbnailCellTemplateComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class LivecountModelsFeatureModule {}
