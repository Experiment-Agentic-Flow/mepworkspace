/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DeviceEquipmentDetailsInputData } from '../../models/device-equipment-details-return-codes';
import { AddFamilyInformationReturnCodes } from '../../models/family-information-model';
import {
  GetPdfLocationPathSuccess,
  GetUserCustomImageSuccess,
  OpenPdfFileSuccess,
  ValidateAndGetDataSuccess,
} from './add-family-information-actions';
import { AddFamilyInformationReducer, addFamilyInformationStateInitialState } from './add-family-information-reducer';

describe('AddFamilyInformationReducer', () => {
  it('should return default state', () => {
    const action = { type: 'NOOP' } as any;
    const result = AddFamilyInformationReducer(undefined, action);

    expect(result).toEqual(addFamilyInformationStateInitialState);
  });

  it('should update pdfLocationPath on GetPdfLocationPathSuccess action', () => {
    const action = GetPdfLocationPathSuccess({ response: 'test' });
    const expectedState = {
      ...addFamilyInformationStateInitialState,
      pdfLocationPath: 'test',
    };
    const result = AddFamilyInformationReducer(addFamilyInformationStateInitialState, action);

    expect(result).toEqual(expectedState);
  });

  it('should update openPdfFile on OpenPdfFileSuccess action', () => {
    const action = OpenPdfFileSuccess({ response: 2 as AddFamilyInformationReturnCodes });
    const expectedState = {
      ...addFamilyInformationStateInitialState,
      openPdfFile: 2 as AddFamilyInformationReturnCodes,
    };
    const result = AddFamilyInformationReducer(addFamilyInformationStateInitialState, action);

    expect(result).toEqual(expectedState);
  });

  it('should update userCustomImage on GetUserCustomImageSuccess action', () => {
    const action = GetUserCustomImageSuccess({ response: 'test' });
    const expectedState = {
      ...addFamilyInformationStateInitialState,
      openPdfFile: 0 as AddFamilyInformationReturnCodes,
      userCustomImage: 'test',
    };
    const result = AddFamilyInformationReducer(addFamilyInformationStateInitialState, action);

    expect(result).toEqual(expectedState);
  });

  it('should update deviceEquipmentInputData on ValidateAndGetDataSuccess action', () => {
    const action = ValidateAndGetDataSuccess({ response: new DeviceEquipmentDetailsInputData() });
    const expectedState = {
      ...addFamilyInformationStateInitialState,
      userCustomImage: '',
      deviceEquipmentInputData: new DeviceEquipmentDetailsInputData(),
    };
    const result = AddFamilyInformationReducer(addFamilyInformationStateInitialState, action);

    expect(result).toEqual(expectedState);
  });
});
