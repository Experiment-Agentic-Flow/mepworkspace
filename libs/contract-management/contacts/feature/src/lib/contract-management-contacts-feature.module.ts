import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { ContactsComponent } from './contacts/contacts.component';
import { ContractManagementContactsDataAccessModule, ContactsFacade, ContactsResolverService } from '@hcworkspace/contract-management/contacts/data-access';
import { TranslocoModule } from '@ngneat/transloco';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { DxDataGridModule } from 'devextreme-angular';

import { ContactsFeatureGuard } from './guards/contacts-feature.guard';

export const contractManagementContactsFeatureRoutes: Route[] = [
  {
    path: 'contacts',
    component: ContactsComponent,
    resolve: [
     ContactsResolverService
    ],
    canActivate: [
      ContactsFeatureGuard
    ]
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
