import { NgModule } from '@angular/core';
//import { CommonModule } from '@angular/common';
import { ContactsComponent } from './contacts/contacts.component';
import { DxDataGridModule, DxTextBoxModule} from 'devextreme-angular';
import { AngularFontAwesomeModule } from 'angular-font-awesome';
import { TranslocoModule } from '@ngneat/transloco';


@NgModule({
  imports: [
    DxDataGridModule,
    DxTextBoxModule,
    AngularFontAwesomeModule,
    TranslocoModule,

  ],
  declarations: [ContactsComponent]
})
export class ContractManagementContactsFeatureModule {}
