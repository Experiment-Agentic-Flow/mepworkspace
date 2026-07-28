import { createAction, props } from '@ngrx/store';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';

export const LoadCustomers = createAction('[Customer] Load Customers');

export const LoadCustomersSuccess = createAction(
  '[Customer] Load Customers Success',
  props<{ customers: Customer[] }>()
);

export const LoadCustomersFailure = createAction('[Customer] Load Customer sFailure', props<{ error: any }>());

export const LoadCustomersToSelect = createAction('[Customer] Load Customers To Select');

export const LoadCustomersToSelectSuccess = createAction(
  '[Customer] Load Customers To Select Success',
  props<{ customers: Customer[] }>()
);

export const LoadCustomersToSelectFailure = createAction(
  '[Customer] Load Customers To Select Failure',
  props<{ error: any }>()
);

export const CustomerSelected = createAction('[Customer] Customer Selected', props<{ customer: Customer }>());

export const ClearCustomerState = createAction('[Customer] Clear Customer State');

export const AutoSelectCustomer = createAction('[Customer] Auto Select Customer', props<{ customer: Customer }>());

export const ShowCustomerSelection = createAction('[Customer] Show Customer Selection');

export const SetCustomer = createAction('[Customer] Set Customer', props<{ customer: Customer }>());

export const NoCustomerAvailable = createAction('[Customer] No Customer Available');
