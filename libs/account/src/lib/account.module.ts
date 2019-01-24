import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { AccountComponent } from './containers/account/account.component';
import { AuthguardService } from '@hcworkspace/authenticate';
import { ViewComponent } from './components/view/view.component';
import { DevExtremeModule } from 'devextreme-angular';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { lineItemsReducer, tickSheetInitialState as lineItemsInitialState, LineItemsEffects, customerReducer, CustomerEffects, initialStateCust as customerInitialState, LicenseEffects, licenseReducer, initialStateLicense as licenseInitialState } from '@hcworkspace/persist';

export const accountRoutes: Route[] = [
  { path: '', component: AccountComponent, canActivate: [AuthguardService] },
  { path: 'view', component: ViewComponent, canActivate: [AuthguardService] }
];

@NgModule({
  imports: [CommonModule,
     RouterModule,
      DevExtremeModule,
      StoreModule.forFeature('lineItems', lineItemsReducer, { initialState: lineItemsInitialState }),
      EffectsModule.forFeature([LineItemsEffects]),
      StoreModule.forFeature('customer', customerReducer, {initialState: customerInitialState}),
      EffectsModule.forFeature([CustomerEffects]),
      StoreModule.forFeature('license', licenseReducer, { initialState: licenseInitialState }),
      EffectsModule.forFeature([LicenseEffects])
  
  
  
    ],
  declarations: [AccountComponent, ViewComponent]
})
export class AccountModule {

}
