import { createAction, props } from '@ngrx/store';
import { ContactOverview } from '@hcworkspace/contract-management/contacts/data-access';

export enum ContactsActionTypes {
  LoadContactsOverviews = '[Contacts] Load Contacts Overviews',
  LoadContactsOverviewsSuccess = '[Contacts] Load Contacts Overviews Successful',
  LoadContactsOverviewsFailure = '[Contacts] Load Contacts Overviews Failure'
}

export const loadContactsOverviews = createAction(
  ContactsActionTypes.LoadContactsOverviews
);

export const loadContactsOverviewsSuccess = createAction(
  ContactsActionTypes.LoadContactsOverviewsSuccess,
  props<{payload: ContactOverview[]}>()
)

export const loadContactsOverviewFailure = createAction(
  ContactsActionTypes.LoadContactsOverviewsFailure,
  props<{payload: string}>()
)
