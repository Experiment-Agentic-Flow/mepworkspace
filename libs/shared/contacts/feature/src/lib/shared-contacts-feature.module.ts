import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { ContactsComponent } from './contacts/contacts.component';
import { ContactsFacade, ContactsResolverService, SharedContactsDataAccessModule } from '@hcworkspace/shared/contacts/data-access';
import { TranslocoModule } from '@ngneat/transloco';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { DxDataGridModule, DxPopupModule } from 'devextreme-angular';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ContactsFeatureCanDeactivateGuard } from './guards/contacts-feature-can-deactivate.guard';
import { ContactDetailsComponent } from './contact-details/contact-details.component';
import { FeatureFlagGuard, UtilsCommonModule } from '@hcworkspace/utils-common';
import { SharedContactsUiModule } from '@hcworkspace/shared/contacts/ui';
import { ContactPopupComponent } from './contact-popup/contact-popup.component';

export const newContactPopupRoute: Route = {
  path: 'contact',
  outlet: 'create-contact-popup',
  component: ContactPopupComponent,
  resolve: [ContactsResolverService],
  canActivate: [FeatureFlagGuard],
  canDeactivate: [ContactsFeatureCanDeactivateGuard],
  data: { featureFlagGuard: { name: 'TruEst_Contacts', redirectTo: 'estimates' } }
};

export const contactsFeatureRoutes: Route[] = [
  {
    path: '',
    component: ContactsComponent,
    resolve: [ContactsResolverService],
    canActivate: [FeatureFlagGuard],
    data: { featureFlagGuard: { name: 'TruEst_Contacts', redirectTo: 'estimates' } }
  },
  {
    path: 'details',
    component: ContactDetailsComponent,
    resolve: [ContactsResolverService],
    pathMatch: 'full',
    canActivate: [FeatureFlagGuard],
    canDeactivate: [ContactsFeatureCanDeactivateGuard],
    data: { featureFlagGuard: { name: 'TruEst_Contacts', redirectTo: 'estimates' } }
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    SharedContactsDataAccessModule,
    SharedContactsUiModule,
    TranslocoModule,
    UiCommonModule,
    DxDataGridModule,
    DxPopupModule,
    FormsModule,
    ReactiveFormsModule,
    UtilsCommonModule
  ],
  declarations: [ContactsComponent, ContactDetailsComponent, ContactPopupComponent],
  providers: [ContactsFacade, ContactsResolverService],
  exports: [ContactPopupComponent]
})
export class SharedContactsFeatureModule {}
