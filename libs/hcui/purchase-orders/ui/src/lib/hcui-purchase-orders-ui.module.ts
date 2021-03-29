import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DxDateBoxModule, DxFormModule } from 'devextreme-angular';

import { SharedUiModule } from '@hcworkspace/shared/ui';

import { InformationForSupplierComponent } from './components/information-for-supplier/information-for-supplier.component';
import { SharedContactsUiModule } from '@hcworkspace/shared/contacts/ui';
import { SharedSitesUiModule } from '@hcworkspace/shared/sites/ui';
import { TranslocoModule } from '@ngneat/transloco';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedContactsUiModule,
    SharedSitesUiModule,
    SharedUiModule,
    DxDateBoxModule,
    DxFormModule,
    TranslocoModule
  ],
  declarations: [InformationForSupplierComponent],
  exports: [InformationForSupplierComponent],
})
export class HcuiPurchaseOrdersUiModule {}
