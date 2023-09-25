import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModelsContainerComponent } from './containers/model/models-container.component';
import { Route, RouterModule } from '@angular/router';
import { ModelGridComponent } from './components/model-grid/model-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { ThumbnailCellTemplateComponent } from './components/model-grid/template/thumbnail-cell-template/thumbnail-cell-template.component';
import { DxFileUploaderModule, DxPopupModule, DxScrollViewModule, DxTemplateModule, DxTreeViewModule } from 'devextreme-angular';
import { AddModelsComponent } from './components/add-models/add-models.component';
import { SharedUserInterfaceMepInfographicModule } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SharedPlatformProjectFilesFeatureModule } from '@hcworkspace/shared/platform/project-files/feature';
import { projectFilesTranslations } from './override-translations/project-files/project-files-translations';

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
    SharedPlatformProjectFilesFeatureModule.overrideTranslations(projectFilesTranslations),
    RouterModule.forChild(modelRoutes),
    DxTemplateModule,
  ],
  declarations: [ModelsContainerComponent, ModelGridComponent, ThumbnailCellTemplateComponent, AddModelsComponent],
  exports: [ModelsContainerComponent, ModelGridComponent, RouterModule, ThumbnailCellTemplateComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
})
export class LivecountModelsFeatureModule {}
