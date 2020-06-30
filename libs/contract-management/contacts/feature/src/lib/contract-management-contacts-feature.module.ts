import { NgModule } from '@angular/core';
import { ContactsComponent } from './contacts/contacts.component';
import { DxDataGridModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';


@NgModule({
  imports: [
    DxDataGridModule,
    TranslocoModule,
  ],
  declarations: [ContactsComponent],
  exports: [ContactsComponent]
})
export class ContractManagementContactsFeatureModule { }
