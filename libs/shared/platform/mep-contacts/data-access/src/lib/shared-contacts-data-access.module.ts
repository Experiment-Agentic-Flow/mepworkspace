import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContactsService } from './contacts.service';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { CONTACTS_FEATURE_KEY, contactsReducer, initialContactsState } from './+state/contacts.reducer';
import { ContactsEffects } from './+state/contacts.effects';
import { RouterModule } from '@angular/router';
import { ContactsApiService } from './api-services/contacts-api.service';
import { ContactsApi } from '@hcworkspace/shared-platform-mep-contacts-api';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    StoreModule.forFeature(CONTACTS_FEATURE_KEY, contactsReducer, { initialState: initialContactsState }),
    EffectsModule.forFeature([ContactsEffects]),
  ],
  providers: [
    ContactsService,
    { provide: ContactsApi, useExisting: ContactsApiService }
  ],
})
export class SharedContactsDataAccessModule {}
