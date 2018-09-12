import { RestLicenseService } from './services/rest-license.service';
import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import {
  initialState as customerInitialState,
  customerReducer
} from './+state/customer.reducer';
import { CustomerEffects } from './+state/customer.effects';
import { CustomerFacade } from './+state/customer.facade';
 
@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature('customer', customerReducer, {
      initialState: customerInitialState
    }),
    EffectsModule.forFeature([CustomerEffects])
  ],
  providers: [CustomerFacade]
})
export class LicenseModule {


  public static forRoot(environment: any): ModuleWithProviders {

    return {
        ngModule: LicenseModule,
        providers: [ RestLicenseService,
          CustomerFacade,
            {
                provide: 'env', // you can also use InjectionToken
                useValue: environment
            }
        ]
    };
}
}
