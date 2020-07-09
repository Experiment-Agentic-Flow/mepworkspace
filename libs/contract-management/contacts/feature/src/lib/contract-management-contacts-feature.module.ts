import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { ContactsComponent } from './contacts/contacts.component';
import { ContractManagementContactsDataAccessModule, ContactsFacade, ContactsResolverService } from '@hcworkspace/contract-management/contacts/data-access';
import { TranslocoModule } from '@ngneat/transloco';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { DxDataGridModule } from 'devextreme-angular';

export const contractManagementContactsFeatureRoutes: Route[] = [
  {
    path: 'contacts',
    resolve: [
      ContactsResolverService
    ],
    component:ContactsComponent
    //TODO: add children paths here
  }
]

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(contractManagementContactsFeatureRoutes), //TODO: it has to be discussed if it should be or not forChiled route
    ContractManagementContactsDataAccessModule,
    TranslocoModule, 
    UiCommonModule,
    DxDataGridModule
  ],
  declarations: [
    ContactsComponent
  ],
  providers: [
    ContactsFacade,
    ContactsResolverService
  ]
})
export class ContractManagementContactsFeatureModule { }
