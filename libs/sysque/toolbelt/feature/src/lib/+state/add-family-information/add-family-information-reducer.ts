/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createReducer, on } from "@ngrx/store";
import { AddFamilyInformationReturnCodes } from "../../models/family-information-model";
import { GetPdfLocationPathSuccess, OpenPdfFileSuccess } from "./add-family-information-actions";

export const AddFamilyInformationKey = 'AddFamilyInformation';

export interface AddFamilyInformationState {
  pdfLocationPath?: string;
  openPdfFile?: AddFamilyInformationReturnCodes;
}

export const addFamilyInformationStateInitialState: AddFamilyInformationState = {
  pdfLocationPath: '',
  openPdfFile: AddFamilyInformationReturnCodes.Success
};

export const AddFamilyInformationReducer = createReducer(
  addFamilyInformationStateInitialState,

  on(GetPdfLocationPathSuccess, (state, action) => ({
    ...state,
    pdfLocationPath: action.response,
  })),

  on(OpenPdfFileSuccess, (state, action) => ({
    ...state,
    openPdfFile: action.response
  }))
);