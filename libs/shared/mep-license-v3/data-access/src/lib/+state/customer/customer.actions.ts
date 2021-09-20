
import { createAction, props } from '@ngrx/store';
import { CustomerFacade } from './customer.facade';

export const LoadCustomer = createAction('[Customer] Load Customer');

export const loadCustomerSuccess = createAction(
  '[Customer] Load Customer Success',
  props<{ customer: CustomerFacade[] }>()
);

export const loadCustomerFailure = createAction('[Customer] Load Customer Failure', props<{ error: any }>());
