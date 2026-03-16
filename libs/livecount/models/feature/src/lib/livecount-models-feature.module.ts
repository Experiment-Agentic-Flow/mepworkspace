import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModelsContainerComponent } from './containers/model/models-container.component';
import { Route, RouterModule } from '@angular/router';
import { ModelGridComponent } from './components/model-grid/model-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';
import { ThumbnailCellTemplateComponent } from './components/model-grid/template/thumbnail-cell-template/thumbnail-cell-template.component';
import {VersionCellTemplateComponent} from "./components/model-grid/template/version-cell-template/version-cell-template.component";
import {
  DxFileUploaderModule,
  DxListModule,
  DxMenuModule,
  DxPopupModule,
  DxScrollViewModule,
  DxSelectBoxModule,
  DxTagBoxModule,
  DxTemplateModule,
  DxTreeViewModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { ManageModelsComponent } from './components/manage-models/manage-models.component';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SharedPlatformProjectFilesFeatureModule } from '@hcworkspace/shared/platform/project-files/feature';
import { SharedUserInterfaceMepProgressDialogModule } from '@hcworkspace/shared/user-interface/mep-progress-dialog';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { LivecountModelsDataAccessModule } from '@hcworkspace/livecount/models/data-access';
import { SelectModelComponent } from './components/manage-models/select-model/select-model.component';
import { SelectModelItemTypesComponent } from './components/manage-models/select-item-types/select-model-item-types.component';
import { SelectToiBuilderPropertiesComponent } from './components/manage-models/select-toi-builder-properties/select-toi-builder-properties.component';
import { MapQuantitiesComponent } from './components/manage-models/map-quantities/map-quantities.component';
import { AddTakeoffQuantityComponent } from './components/manage-models/map-quantities/add-takeoff-quantity/add-takeoff-quantity.component';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';
import { SelectModelPropertiesGridComponent } from './components/manage-models/select-model-properties-grid/select-model-properties-grid.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { SaveTemplateComponent } from './components/save-template/save-template.component';
import { TemplateOptionsComponent } from './components/manage-models/template-options/template-options.component';
import { TemplateComponent } from './components/manage-models/template/template.component';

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
    SharedUserInterfaceMepChipsModule,
    NgSelectModule,
    FormsModule,
    DxMenuModule,
    DxTooltipModule,
    VersionCellTemplateComponent,
  ],
  declarations: [
    ModelsContainerComponent,
    ModelGridComponent,
    ThumbnailCellTemplateComponent,
    ManageModelsComponent,
    SelectModelComponent,
    SelectModelItemTypesComponent,
    SelectModelPropertiesGridComponent,
    SelectToiBuilderPropertiesComponent,
    MapQuantitiesComponent,
    AddTakeoffQuantityComponent,
    SaveTemplateComponent,
    TemplateOptionsComponent,
    TemplateComponent,
  ],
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
