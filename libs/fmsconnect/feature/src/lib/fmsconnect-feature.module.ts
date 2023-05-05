import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FmsComponent } from './components/fms-component.component';
import { FmsEnvironmentsConfig } from './config/fms-environments.config';
import { StoreModule } from '@ngrx/store';
import * as fromFmsconnect from '@hcworkspace/fmsconnect/data-access';
import { Route, RouterModule } from '@angular/router';

export const fmsConnectRoutes: Route[] = [
  {
    path:'',
    component: FmsComponent
  }
]
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(fmsConnectRoutes),
    StoreModule.forFeature(fromFmsconnect.FMSCONNECT_FEATURE_KEY, fromFmsconnect.fmsconnectReducer),
  ],
  declarations: [FmsComponent],
  exports: [FmsComponent]
})
export class FmsConnectFeatureModule {
  static forRoot(config: FmsEnvironmentsConfig): ModuleWithProviders<FmsConnectFeatureModule> {
    return ({
      ngModule: FmsConnectFeatureModule,
      providers: [{ provide: FmsEnvironmentsConfig, useValue: config }],
    });
  }
}
