import { NgModule } from '@angular/core';
//import { CommonModule } from '@angular/common';
import { ContactsComponent } from './contacts/contacts.component';
import { DxDataGridModule } from 'devextreme-angular';
import { AngularFontAwesomeModule } from 'angular-font-awesome';
import { TranslocoModule } from '@ngneat/transloco';


@NgModule({
  imports: [
    DxDataGridModule,
    AngularFontAwesomeModule,
    TranslocoModule,

  ],
  declarations: [ContactsComponent],
  exports: [ContactsComponent]
})
export class ContractManagementContactsFeatureModule { }
