import { createReducer, on } from "@ngrx/store";
import { ApplyIdClickSuccess, ValidateSelectionSuccess } from "./apply-id-actions";
import { ApplyConduitIdReturnCodes } from "../models/apply-id-return-codes";

export const ApplyIdKey = "ApplyId";

export interface ApplyIdState {
    validSelection?: any; // can be ApplyConduitIdReturnCodes or ApplyEquipmentDeviceReturnCodes type
    applyClickResponse?: any; //can be ApplyConduitIdReturnCodes or ApplyEquipmentDeviceReturnCodes type
}

export const initialApplyIdState: ApplyIdState = {
    validSelection: ApplyConduitIdReturnCodes.ValidSelection,
    applyClickResponse: ApplyConduitIdReturnCodes.Success,
};

export const ApplyIdReducer = createReducer(
    initialApplyIdState,
  on(ValidateSelectionSuccess, (state, action) => ({
    ...state,
    validSelection: action.response,
  })),
  on(ApplyIdClickSuccess, (state, action) => ({
    ...state,
    applyClickResponse: action.response,
  }))
);