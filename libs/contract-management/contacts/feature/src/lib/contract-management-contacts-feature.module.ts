import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContactsComponent } from './contacts/contacts.component';
import { DxDropDownButtonModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';

@NgModule({
  imports: [CommonModule, 
    DxDropDownButtonModule,
    TranslocoModule],
  declarations: [ContactsComponent]
})
export class ContractManagementContactsFeatureModule {}
