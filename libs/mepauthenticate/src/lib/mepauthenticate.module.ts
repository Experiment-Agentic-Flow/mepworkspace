import { NgModule, ModuleWithProviders } from '@angular/core';
import { MepauthenticateComponent } from './mepauthenticate.component';
import { LoginComponent } from './login/login.component';
import { MepAuthConfig } from './config/MepAuthConfig';
import { MepAuthConfigService } from './config/MepAuthConfigService';
import { EstimateModelsModule } from '@hcworkspace/data-models/estimate-models';


@NgModule({
  declarations: [MepauthenticateComponent, LoginComponent],
  imports: [
    EstimateModelsModule
  ],
  exports: [MepauthenticateComponent, LoginComponent]
})
export class MepauthenticateModule { 

  static forRoot(config: MepAuthConfig): ModuleWithProviders<MepauthenticateModule> {
    return {
      ngModule: MepauthenticateModule,
      providers: [
        { provide: MepAuthConfigService, useValue: config }
      ]
    };
  }
}
