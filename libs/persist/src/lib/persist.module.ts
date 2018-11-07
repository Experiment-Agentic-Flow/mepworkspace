import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { configureReducer,initialState as configureInitialState } from './+state/material/configure/configure.reducer';
import { ConfigureFacade } from './+state/material/configure/configure.facade';
import { ConfigureEffects } from './+state/material/configure/configure.effects';
import { RestConfigureService } from './+state/material/configureservices/rest-configure.service';
import { EstimatesConfig } from './config/models/EstimatesConfig';


@NgModule({
  imports: [CommonModule, StoreModule.forFeature('configure', configureReducer, 
  { initialState: configureInitialState }) ,
  EffectsModule.forFeature([ConfigureEffects])],
  providers: [ConfigureFacade]
})
export class PersistModule {public static forRoot(config: EstimatesConfig): ModuleWithProviders {
  return {
    ngModule: PersistModule,
    providers: [
       RestConfigureService, {
        provide: EstimatesConfig,
        useValue: config
      }
    ]
  }
}

}