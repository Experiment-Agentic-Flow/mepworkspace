import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { ContactsComponent } from './contacts/contacts.component';
import { ContactsFacade, ContactsResolverService, ContactsDataAccessModule } from '@hcworkspace/contacts/data-access';
import { TranslocoModule } from '@ngneat/transloco';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { DxDataGridModule } from 'devextreme-angular';

import { ContactsFeatureGuard } from './guards/contacts-feature.guard';
import { ContactDetailsComponent } from './contact-details/contact-details.component';

export const contactsFeatureRoutes: Route[] = [
  {
    path: '',
    component: ContactsComponent,
    resolve: [
     ContactsResolverService
    ],
    canActivate: [
      ContactsFeatureGuard
    ],
  },
  {
    path: 'details',
    component: ContactDetailsComponent,
    canActivate: [
      ContactsFeatureGuard
    ],    
  }
]



@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    ContactsDataAccessModule,
    TranslocoModule,
    UiCommonModule,
    DxDataGridModule
  ],
  declarations: [
    ContactsComponent,
    ContactDetailsComponent
  ],
  providers: [
    ContactsFacade,
    ContactsResolverService
  ]
})
export class ContactsFeatureModule {}
