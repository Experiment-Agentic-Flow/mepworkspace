import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModelComponent } from './containers/model/model.component';
import { Route } from '@angular/router';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ModelGridComponent } from './components/model-grid/model-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

export const modelRoutes: Route[] = [{ path: '', component: ModelComponent, canActivate: [MepAuthenticateGuard] }];

@NgModule({
  imports: [CommonModule, SharedUserInterfaceMepGridModule],
  declarations: [ModelComponent, ModelGridComponent],
  exports: [ModelComponent, ModelGridComponent],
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
