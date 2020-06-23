import { NgModule } from '@angular/core';
//import { CommonModule } from '@angular/common';
import { ContactsComponent } from './contacts/contacts.component';
import { DxDataGridModule, DxTextBoxModule} from 'devextreme-angular';
import { AngularFontAwesomeModule } from 'angular-font-awesome';

@NgModule({
  imports: [
    DxDataGridModule,
    DxTextBoxModule,
    AngularFontAwesomeModule],
  declarations: [ContactsComponent]
})
export class ContractManagementContactsFeatureModule {}
