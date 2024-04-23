/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from "@ngrx/store";
import { AddFamilyInformationActionsNames } from "./add-family-information-action-names";
import { InputData } from "../../models/family-information-model";

export const GetAddFamilyInformationDialogType = createAction(
    AddFamilyInformationActionsNames.GetAddFamilyInformationDialogType(),
    props<{ data: InputData }>()
);

export const GetAddFamilyInformationDialogTypeSuccess = createAction(
    AddFamilyInformationActionsNames.GetAddFamilyInformationDialogTypeSuccess(),
    props<{ response: string }>()
);
