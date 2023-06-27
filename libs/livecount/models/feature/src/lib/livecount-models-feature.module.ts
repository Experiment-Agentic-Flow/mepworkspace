import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModelComponent } from './containers/model/model.component';
import { Route, RouterModule } from '@angular/router';
import { ModelGridComponent } from './components/model-grid/model-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

export const modelRoutes: Route[] = [{ path: '', component: ModelComponent }];

@NgModule({
  imports: [CommonModule, SharedUserInterfaceMepGridModule, RouterModule.forChild(modelRoutes)],
  declarations: [ModelComponent, ModelGridComponent],
  exports: [ModelComponent, ModelGridComponent, RouterModule],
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
