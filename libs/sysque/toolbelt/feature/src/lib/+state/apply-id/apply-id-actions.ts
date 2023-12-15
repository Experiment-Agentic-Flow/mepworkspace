import { createAction, props } from "@ngrx/store";
import { ApplyIdActionsNames } from "./apply-id-action-name";
import { ApplyConduitIdReturnCodes, ApplyEquipmentDeviceIdReturnCodes } from "../../models/apply-id-return-codes";

export const ChangeDialogDimensions = createAction(
    ApplyIdActionsNames.ChangeDialogDimensions(),
    props<{ width: number, height: number }>()
    );

export const ChangeDialogDimensionsSuccess = createAction(
  ApplyIdActionsNames.ChangeDialogDimensionsSuccess(),
  props<{ response: string }>()
);

export const ValidateSelection = createAction(
  ApplyIdActionsNames.ValidateSelection()
);

export const ValidateSelectionSuccess = createAction(
  ApplyIdActionsNames.ValidateSelectionSuccess(),
  props<{ response: any }>()
);

export const ApplyIdClick = createAction(
  ApplyIdActionsNames.ApplyIdClick(),
  props<{ id: string }>()
);

export const ApplyIdClickSuccess = createAction(
  ApplyIdActionsNames.ApplyIdClickSuccess(),
  props<{ response: string }>()
);