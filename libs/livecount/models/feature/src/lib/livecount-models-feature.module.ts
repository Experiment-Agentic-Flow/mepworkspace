import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModelComponent } from './containers/model/model.component';
import { Route } from '@angular/router';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

export const modelRoutes: Route[] = [{ path: '', component: ModelComponent, canActivate: [MepAuthenticateGuard] }];

@NgModule({
  imports: [CommonModule],
  declarations: [ModelComponent],
  exports: [ModelComponent],
})
export class LivecountModelsFeatureModule {}
