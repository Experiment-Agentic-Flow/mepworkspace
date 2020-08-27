import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { ContactsComponent } from './contacts/contacts.component';
import { ContactsFacade, ContactsResolverService, ContactsDataAccessModule } from '@hcworkspace/contacts/data-access';
import { TranslocoModule } from '@ngneat/transloco';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { DxDataGridModule } from 'devextreme-angular';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ContactsFeatureGuard } from './guards/contacts-feature.guard';
import { ContactDetailsComponent } from './contact-details/contact-details.component';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { ContactSelectDemoComponent } from './contact-select-demo/contact-select-demo.component';
import { ContactsUiModule } from '@hcworkspace/contacts/ui';

export const contactsFeatureRoutes: Route[] = [
  {
    path: '',
    component: ContactsComponent,
    resolve: [ContactsResolverService],
    canActivate: [ContactsFeatureGuard]
  },
  {
    path: 'details',
    component: ContactDetailsComponent,
    resolve: [
      ContactsResolverService
    ],
    pathMatch: 'full',
    canActivate: [ContactsFeatureGuard]
  },
  {
    path:'selector',
    component:ContactSelectDemoComponent,
    resolve:[ContactsResolverService],
    pathMatch:'full',
    canActivate:[ContactsFeatureGuard]
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    ContactsDataAccessModule,
    ContactsUiModule,
    TranslocoModule,
    UiCommonModule,
    DxDataGridModule,
    FormsModule,
    ReactiveFormsModule,
    UtilsCommonModule
  ],
  declarations: [
    ContactsComponent,
    ContactDetailsComponent,
    ContactSelectDemoComponent
  ],
  providers: [
    ContactsFacade,
    ContactsResolverService
  ]
})
export class ContactsFeatureModule {}
