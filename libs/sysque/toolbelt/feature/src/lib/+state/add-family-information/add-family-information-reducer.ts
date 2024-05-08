/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createReducer, on } from "@ngrx/store";
import { AddFamilyInformationReturnCodes } from "../../models/family-information-model";
import { SaveFamilyInformationInXmlSuccess } from "./add-family-information-actions";

export const AddFamilyInformationKey = 'AddFamilyInformation';

export interface AddFamilyInformationState {
    saveResponse: AddFamilyInformationReturnCodes;
}

export const addFamilyInformationStateInitialState: AddFamilyInformationState = {
    saveResponse: AddFamilyInformationReturnCodes.NoMessage
};

export const AddFamilyInformationReducer = createReducer(
    addFamilyInformationStateInitialState,
    on(SaveFamilyInformationInXmlSuccess, (state, action) => ({
        ...state,
        saveResponse: action.response
    }))
);