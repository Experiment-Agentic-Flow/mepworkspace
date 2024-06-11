/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';
import { AddFamilyInformationActionsNames } from './add-family-information-action-names';
import { AddFamilyInformationReturnCodes, InputData } from '../../models/family-information-model';
import { IFamilyInformationItem } from '../../components/add-family-information/add-family-information-types';

export const GetAddFamilyInformationDialogType = createAction(
  AddFamilyInformationActionsNames.GetAddFamilyInformationDialogType(),
  props<{ data: InputData }>()
);

export const GetAddFamilyInformationDialogTypeSuccess = createAction(
  AddFamilyInformationActionsNames.GetAddFamilyInformationDialogTypeSuccess(),
  props<{ response: string }>()
);

export const SaveFamilyInformationInXml = createAction(
  AddFamilyInformationActionsNames.SaveFamilyInformationInXml(),
  props<{ item: IFamilyInformationItem }>()
);

export const SaveFamilyInformationInXmlSuccess = createAction(
  AddFamilyInformationActionsNames.SaveFamilyInformationInXmlSuccess(),
  props<{ response: AddFamilyInformationReturnCodes }>()
);

export const SaveJunctionBoxFamilyInformationInXml = createAction(
  AddFamilyInformationActionsNames.SaveJunctionBoxFamilyInformationInXml(),
  props<{ item: IFamilyInformationItem }>()
);

export const SaveJunctionBoxFamilyInformationInXmlSuccess = createAction(
  AddFamilyInformationActionsNames.SaveJunctionBoxFamilyInformationInXmlSuccess(),
  props<{ response: string }>()
);

export const ChangeFamilyInformationDialogDimensions = createAction(
  AddFamilyInformationActionsNames.ChangeFamilyInformationDialogDimensions(),
  props<{ height: number }>()
);

export const ChangeFamilyInformationDialogDimensionsSuccess = createAction(
  AddFamilyInformationActionsNames.ChangeFamilyInformationDialogDimensionsSuccess(),
  props<{ response: string }>()
);

export const GetPdfLocationPath = createAction(
  AddFamilyInformationActionsNames.GetPdfLocationPath()
);

export const GetPdfLocationPathSuccess = createAction(
  AddFamilyInformationActionsNames.GetPdfLocationPathSuccess(),
  props<{ response: string }>()
);

export const OpenPdfFile = createAction(
  AddFamilyInformationActionsNames.OpenPdfFile(),
  props<{ filePath: string }>()
);

export const OpenPdfFileSuccess = createAction(
  AddFamilyInformationActionsNames.OpenPdfFileSuccess(),
  props<{ response: AddFamilyInformationReturnCodes }>()
);

export const SendClosePopupAction = createAction(AddFamilyInformationActionsNames.SendClosePopupAction());

export const SendClosePopupActionSuccess = createAction(
  AddFamilyInformationActionsNames.SendClosePopupActionSuccess(),
  props<{ response: string }>()
);

