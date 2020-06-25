import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContactsService } from './contacts.service';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { CONTACTS_FEATURE_KEY, contactsReducer, initialContactsState } from './+state/contacts.reducer';
import { ContactsEffects } from './+state/contacts.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(CONTACTS_FEATURE_KEY, contactsReducer, { initialState: initialContactsState }),
    EffectsModule.forFeature([ContactsEffects])
  ],
  providers: [
    ContactsService
  ]
})
export class ContractManagementContactsDataAccessModule {}
