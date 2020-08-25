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
import { ContactSelectComponent } from './contact-select/contact-select.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgOptionHighlightModule } from '@ng-select/ng-option-highlight';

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
    pathMatch: 'full',
    canActivate: [
      ContactsFeatureGuard
    ]
  }
]



@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    ContactsDataAccessModule,
    TranslocoModule,
    UiCommonModule,
    DxDataGridModule,
    FormsModule,
    ReactiveFormsModule,
    UtilsCommonModule,
    NgSelectModule,
    NgOptionHighlightModule
  ],
  declarations: [
    ContactsComponent,
    ContactDetailsComponent,
    ContactSelectComponent
  ],
  exports:[
    ContactSelectComponent
  ],
  providers: [
    ContactsFacade,
    ContactsResolverService
  ]
})
export class ContactsFeatureModule { }
