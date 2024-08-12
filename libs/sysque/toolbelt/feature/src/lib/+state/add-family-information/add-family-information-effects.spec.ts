/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { FamilyInformationService } from "../../../../../utils/src/lib/sysque-backend/family-information.service";
import { FamilyInformationEffects } from "./add-family-information-effects";
import { TestBed } from "@angular/core/testing";
import { provideMockActions } from "@ngrx/effects/testing";
import { Observable, of } from "rxjs";
import { ApplyDeviceEquipmentDetails, ApplyDeviceEquipmentDetailsSuccess, ChangeFamilyInformationDialogDimensions, ChangeFamilyInformationDialogDimensionsSuccess, DeleteServiceType, DeleteServiceTypeSuccess, GetAddFamilyInformationDialogType, GetAddFamilyInformationDialogTypeSuccess, GetPdfLocationPath, GetPdfLocationPathSuccess, GetUserCustomImage, GetUserCustomImageSuccess, OpenPdfFile, OpenPdfFileSuccess, SaveFamilyInformationInXml, SaveFamilyInformationInXmlSuccess, SaveServiceType, SaveServiceTypeSuccess, SendClosePopupAction, SendClosePopupActionSuccess, ValidateAndGetData, ValidateAndGetDataSuccess } from "./add-family-information-actions";
import { InputData } from "../../models/family-information-model";
import { IFamilyInformationItem } from "../../components/add-family-information/add-family-information-types";
import { DeviceEquipmentDetailsInputData } from "../../models/device-equipment-details-return-codes";

describe('FamilyInformationEffects', () => {
    let actions$: Observable<any>;
    let effects: FamilyInformationEffects;
    const familyInformationService = <FamilyInformationService>{};
    familyInformationService.getAddFamilyInformationDialogType = jest.fn(() => of('OK'));
    familyInformationService.saveFamilyInformationInXml = jest.fn(() => of());
    familyInformationService.changeDialogDimensions = jest.fn(() => of(undefined));
    familyInformationService.getPdfLocationPath = jest.fn(() => of('OK'));
    familyInformationService.openPdfFile = jest.fn(() => of(7));
    familyInformationService.sendClosePopupAction = jest.fn(() => of(undefined));
    familyInformationService.saveServiceType = jest.fn(() => of(undefined));
    familyInformationService.deleteServiceType = jest.fn(() => of(undefined));
    familyInformationService.getUserCustomImage = jest.fn(() => of('OK'));
    familyInformationService.validateAndGetData = jest.fn(() => of(new DeviceEquipmentDetailsInputData()));
    familyInformationService.deviceEquipmentDetailsApplyData = jest.fn(() => of(undefined));

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                FamilyInformationEffects,
                provideMockActions(() => actions$),
                {
                    provide: FamilyInformationService, useValue: familyInformationService
                }
            ]
        });
        effects = TestBed.inject(FamilyInformationEffects);
    });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  it('should dispatch GetAddFamilyInformationDialogTypeSuccess action on successful GetAddFamilyInformationDialogType action', () => {
    // Arrange
    const inputData = new InputData({} as IFamilyInformationItem);
    actions$ = of(GetAddFamilyInformationDialogType({ data: inputData }));

    const spy = jest.spyOn(familyInformationService, 'getAddFamilyInformationDialogType');

    // Act
    effects.getAddFamilyInformationDialogType$.subscribe((res) => {
      // Assert
      expect(res).toEqual(GetAddFamilyInformationDialogTypeSuccess({ response: 'OK' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should not dispatch GetAddFamilyInformationDialogTypeSuccess action on failed GetAddFamilyInformationDialogType action', () => {
    // Arrange
    const inputData = new InputData({} as IFamilyInformationItem);
    actions$ = of(GetAddFamilyInformationDialogType({ data: inputData }));

    const spy = jest.spyOn(familyInformationService, 'getAddFamilyInformationDialogType');

    // Act
    familyInformationService.getAddFamilyInformationDialogType = jest.fn(() => of(null));
    effects.getAddFamilyInformationDialogType$.subscribe((res) => {
      // Assert
      expect(res).toBeUndefined();
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch SaveFamilyInformationInXmlSuccess action on successful SaveFamilyInformationInXml action', () => {
    // Arrange
    const item = {} as IFamilyInformationItem;
    actions$ = of(SaveFamilyInformationInXml({ item: item }));

    const spy = jest.spyOn(familyInformationService, 'saveFamilyInformationInXml');

    // Act
    effects.saveFamilyInformationInXml$.subscribe((res) => {
      // Assert
      expect(res).toEqual(SaveFamilyInformationInXmlSuccess({ response: 'OK' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should not dispatch SaveFamilyInformationInXmlSuccess action on failed SaveFamilyInformationInXml action', () => {
    // Arrange
    const item = {} as IFamilyInformationItem;
    actions$ = of(SaveFamilyInformationInXml({ item: item }));

    const spy = jest.spyOn(familyInformationService, 'saveFamilyInformationInXml');

    // Act
    familyInformationService.saveFamilyInformationInXml = jest.fn(() => of(null));
    effects.saveFamilyInformationInXml$.subscribe((res) => {
      // Assert
      expect(res).toBeUndefined();
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch ChangeFamilyInformationDialogDimensionsSuccess action on successful ChangeFamilyInformationDialogDimensions action', () => {
    // Arrange
    actions$ = of(ChangeFamilyInformationDialogDimensions({ height: 10 }));

    const spy = jest.spyOn(familyInformationService, 'changeDialogDimensions');

    // Act
    effects.changeDialogDimensions$.subscribe((res) => {
      // Assert
      expect(res).toEqual(ChangeFamilyInformationDialogDimensionsSuccess({ response: 'OK' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should not dispatch ChangeFamilyInformationDialogDimensionsSuccess action on failed ChangeFamilyInformationDialogDimensions action', () => {
    // Arrange
    actions$ = of(ChangeFamilyInformationDialogDimensions({ height: 10 }));

    const spy = jest.spyOn(familyInformationService, 'changeDialogDimensions');

    // Act
    familyInformationService.changeDialogDimensions = jest.fn(() => of(null));
    effects.changeDialogDimensions$.subscribe((res) => {
      // Assert
      expect(res).toBeUndefined();
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch GetPdfLocationPathSuccess action on successful GetPdfLocationPath action', () => {
    // Arrange
    actions$ = of(GetPdfLocationPath());

    const spy = jest.spyOn(familyInformationService, 'getPdfLocationPath');

    // Act
    effects.getPdfLocationPath$.subscribe((res) => {
      // Assert
      expect(res).toEqual(GetPdfLocationPathSuccess({ response: 'OK' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch OpenPdfFileSuccess action on successful OpenPdfFile action', () => {
    // Arrange
    actions$ = of(OpenPdfFile({ filePath: 'test' }));

    const spy = jest.spyOn(familyInformationService, 'openPdfFile');

    // Act
    effects.openPdfFile$.subscribe((res) => {
      // Assert
      expect(res).toEqual(OpenPdfFileSuccess({ response: 7 }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch SendClosePopupActionSuccess action on successful SendClosePopupAction action', () => {
    // Arrange
    actions$ = of(SendClosePopupAction());

    const spy = jest.spyOn(familyInformationService, 'sendClosePopupAction');

    // Act
    effects.sendClosePopupAction$.subscribe((res) => {
      // Assert
      expect(res).toEqual(SendClosePopupActionSuccess({ response: 'OK' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch SaveServiceTypeSuccess action on successful SaveServiceType action', () => {
    // Arrange
    actions$ = of(SaveServiceType({ serviceTypeToSave: {} as any }));

    const spy = jest.spyOn(familyInformationService, 'saveServiceType');

    // Act
    effects.saveServiceTypeAction$.subscribe((res) => {
      // Assert
      expect(res).toEqual(SaveServiceTypeSuccess({ response: 'OK' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispach deleteServiceTypeSuccess action on successful deleteServiceType action', () => {
    // Arrange
    actions$ = of(DeleteServiceType({ serviceTypeToDelete: {} as any }));

    const spy = jest.spyOn(familyInformationService, 'deleteServiceType');

    // Act
    effects.deleteServiceTypeAction$.subscribe((res) => {
      // Assert
      expect(res).toEqual(DeleteServiceTypeSuccess({ response: 'OK' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch GetUserCustomImageSuccess action on successful GetUserCustomImage action', () => {
    // Arrange
    actions$ = of(GetUserCustomImage({ systemName: 'test', name: 'test' }));

    const spy = jest.spyOn(familyInformationService, 'getUserCustomImage');

    // Act
    effects.getUserCustomImage$.subscribe((res) => {
      // Assert
      expect(res).toEqual(GetUserCustomImageSuccess({ response: 'OK' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch ValidateAndGetDataSuccess action on successful ValidateAndGetData action', () => {
    // Arrange
    actions$ = of(ValidateAndGetData());

    const spy = jest.spyOn(familyInformationService, 'validateAndGetData');

    // Act
    effects.validateAndGetData$.subscribe((res) => {
      // Assert
      expect(res).toEqual(ValidateAndGetDataSuccess({ response: new DeviceEquipmentDetailsInputData() }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch ApplyDeviceEquipmentDetailsSuccess action on successful ApplyDeviceEquipmentDetails action', () => {
    // Arrange
    actions$ = of(ApplyDeviceEquipmentDetails({ item: {} as any }));

    const spy = jest.spyOn(familyInformationService, 'deviceEquipmentDetailsApplyData');

    // Act
    effects.applyDeviceEquipmentDetails$.subscribe((res) => {
      // Assert
      expect(res).toEqual(ApplyDeviceEquipmentDetailsSuccess({ response: 'OK' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

});
