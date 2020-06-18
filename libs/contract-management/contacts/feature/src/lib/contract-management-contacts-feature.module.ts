import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContactsComponent } from './contacts/contacts.component';
import { CONTACTS_FEATURE_KEY, initialContactsState, contactsReducer } from './+state/contacts.reducer';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { ContactsEffects } from './+state/contacts.effects';


@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(CONTACTS_FEATURE_KEY, contactsReducer, { initialState: initialContactsState }),
    EffectsModule.forFeature([ContactsEffects])
  ],
  declarations: [ContactsComponent],
})
export class ContractManagementContactsFeatureModule {}
