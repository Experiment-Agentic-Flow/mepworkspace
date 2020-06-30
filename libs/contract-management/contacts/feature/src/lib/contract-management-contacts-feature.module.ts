import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContactsComponent } from './contacts/contacts.component';
import { TranslocoModule } from '@ngneat/transloco';
import { UiCommonModule } from '@hcworkspace/ui-common';


@NgModule({
  imports: [CommonModule, 
    TranslocoModule, 
    UiCommonModule,
    ],
  declarations: [ContactsComponent]
})
export class ContractManagementContactsFeatureModule {}
