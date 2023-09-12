import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModelsContainerComponent } from './containers/model/models-container.component';
import { Route, RouterModule } from '@angular/router';
import { ModelGridComponent } from './components/model-grid/model-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { ThumbnailCellTemplateComponent } from './components/model-grid/template/thumbnail-cell-template/thumbnail-cell-template.component';
import { DxTemplateModule } from 'devextreme-angular';
export const modelRoutes: Route[] = [{ path: '', component: ModelsContainerComponent }];

@NgModule({
  imports: [CommonModule, SharedUserInterfaceMepGridModule, RouterModule.forChild(modelRoutes), DxTemplateModule],
  declarations: [ModelsContainerComponent, ModelGridComponent, ThumbnailCellTemplateComponent],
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
