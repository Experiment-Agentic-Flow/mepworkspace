import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepCustomerComponent } from './components/mep-customer/mep-customer.component';

@NgModule({
  declarations: [MepCustomerComponent],
  imports: [
    CommonModule,
  ],
  exports: [MepCustomerComponent,]
})
export class SharedMepLicenseV3FeatureModule {}
