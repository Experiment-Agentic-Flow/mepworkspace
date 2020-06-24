import { ContactsState, contactsReducer } from "./contacts.reducer";
import { ContactOverview } from "@hcworkspace/contract-management/contacts/data-access";
import { ContactsActionTypes } from "./contacts.actions";
import { createAction, props } from '@ngrx/store';

describe("Contacts Reducer", () => {
  let initialState: ContactsState

  beforeEach(() => {
    initialState = {
      contactsOverviews: [],
      loadedContactsOverviewsStatus: false,
      error: ''
    }
  });

  it('should load successul the contacts overviews', () => {
    const loadedContanctsOverviews: ContactOverview[] = [
      {"type":"Company","name":"ErrataImpex","email":"errataImpex@ei.ro","categories":["client","supplier"], "companies": null},
      {"companies":["trimble","stabiplan"],"type":"Person","name":"Dummy","email":"dummy.dummy@dummy.dummy","categories":["client","supplier"]}
    ];
    const loadContactsOverviewsSuccessAction = createAction(ContactsActionTypes.LoadContactsOverviewsSuccess, props<{payload: ContactOverview[]}>());

    const newState = contactsReducer(initialState, loadContactsOverviewsSuccessAction({payload: loadedContanctsOverviews}));

    expect(newState).toEqual({...initialState, contactsOverviews: loadedContanctsOverviews, loadedContactsOverviewsStatus: true})
  });

  it('should fail the load of contacts overview', () => {
    const error = new Error('Internal server error');
    const loadContactsOverviewFailureAction = createAction(ContactsActionTypes.LoadContactsOverviewsFailure, props<{payload: string}>());

    const newState = contactsReducer(initialState, loadContactsOverviewFailureAction({payload: error.message}));
    expect(newState).toEqual({...initialState, loadedContactsOverviewsStatus: false, error: error.message});
  });

});
