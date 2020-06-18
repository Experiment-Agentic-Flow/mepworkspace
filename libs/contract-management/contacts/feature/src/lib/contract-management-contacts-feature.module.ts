import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContactsComponent } from './contacts/contacts.component';
import { DxDropDownButtonModule } from 'devextreme-angular';

@NgModule({
  imports: [CommonModule, DxDropDownButtonModule],
  declarations: [ContactsComponent]
})
export class ContractManagementContactsFeatureModule {}
