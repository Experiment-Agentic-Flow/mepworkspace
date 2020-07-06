import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { ContactsComponent } from './contacts/contacts.component';
import { ContractManagementContactsDataAccessModule, ContactsFacade, ContactsResolverService } from '@hcworkspace/contract-management/contacts/data-access';

export const contractManagementContactsFeatureRoutes: Route[] = [
  {
    path: '',
    component: ContactsComponent,
    resolve: [
      ContactsResolverService
    ],
    //TODO: add children paths here
    // children: [
    //   {
    //     path: 'contacts/:id',
      
    //   },
    // ]
    
  }
]

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    ContractManagementContactsDataAccessModule,
  ],
  declarations: [
    ContactsComponent
  ],
  providers: [
    ContactsFacade,
    ContactsResolverService
  ]
})
export class ContractManagementContactsFeatureModule {}
