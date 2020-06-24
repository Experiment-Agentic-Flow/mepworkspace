import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { ContactsComponent } from './contacts/contacts.component';
import { CONTACTS_FEATURE_KEY, initialContactsState, contactsReducer } from './+state/contacts.reducer';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { ContactsEffects } from './+state/contacts.effects';
import { ContactsFacade } from './+state/contacts.facade';
import { ContractManagementContactsDataAccessModule } from '@hcworkspace/contract-management/contacts/data-access';
import { ContactsResolverService } from './contacts-resolver.service';

export const contractManagementContactsFeatureRoutes: Route[] = [
  {
    path: '',
    resolve: [
      ContactsResolverService
    ]
    //TODO: add children paths here
  }
]

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(contractManagementContactsFeatureRoutes), //TODO: it has to be discussed if it should be or not forChiled route
    ContractManagementContactsDataAccessModule,
    StoreModule.forFeature(CONTACTS_FEATURE_KEY, contactsReducer, { initialState: initialContactsState }),
    EffectsModule.forFeature([ContactsEffects])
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
