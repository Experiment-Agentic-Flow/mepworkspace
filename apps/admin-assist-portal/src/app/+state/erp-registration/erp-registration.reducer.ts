import { DistributorErpRegistration } from "../../models/erp-registration-service/responses/distributor-erp-registration.model";
import * as ErpRegistrationActions from "./erp-registration.actions";

export interface ErpRegistrationState {
  distributorErpRegistration: DistributorErpRegistration | null;
}

export const erpRegistrationInitialState: ErpRegistrationState = { 
  distributorErpRegistration: null
};

export function erpRegistrationReducer(
  state = erpRegistrationInitialState,
  action: ErpRegistrationActions.ErpRegistrationActionsUnion
): ErpRegistrationState {
  switch (action.type) {
      case ErpRegistrationActions.ErpRegistrationActionTypes.LoadDistributorErpRegistrationSuccess:
        return {
          ...state,
          distributorErpRegistration: action.distributorErpRegistration
        };

      case ErpRegistrationActions.ErpRegistrationActionTypes.LoadDistributorErpRegistrationNotFound:
        return {
          ...state,
          distributorErpRegistration: new DistributorErpRegistration()
        };
      
      case ErpRegistrationActions.ErpRegistrationActionTypes.LoadDistributorErpRegistration:
      case ErpRegistrationActions.ErpRegistrationActionTypes.LoadDistributorErpRegistrationFailure:
        return {
          ...state,
          distributorErpRegistration: null
        };

      default:
        return state;
    }
  }
