/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { FamilyInformationService } from "../../../../../utils/src/lib/sysque-backend/family-information.service";
import { FamilyInformationEffects } from "./add-family-information-effects";
import { TestBed } from "@angular/core/testing";
import { provideMockActions } from "@ngrx/effects/testing";
import { Observable, of } from "rxjs";
import { ChangeFamilyInformationDialogDimensions, ChangeFamilyInformationDialogDimensionsSuccess, GetAddFamilyInformationDialogType, GetAddFamilyInformationDialogTypeSuccess, GetPdfLocationPath, GetPdfLocationPathSuccess, OpenPdfFile, OpenPdfFileSuccess, SaveFamilyInformationInXml, SaveFamilyInformationInXmlSuccess, SaveJunctionBoxFamilyInformationInXml, SaveJunctionBoxFamilyInformationInXmlSuccess, SendClosePopupAction, SendClosePopupActionSuccess } from "./add-family-information-actions";
import { InputData } from "../../models/family-information-model";
import { IFamilyInformationItem } from "../../components/add-family-information/add-family-information-types";

describe('FamilyInformationEffects', () => {
    let actions$: Observable<any>;
    let effects: FamilyInformationEffects;
    const familyInformationService = <FamilyInformationService>{};
    familyInformationService.getAddFamilyInformationDialogType = jest.fn(() => of('OK'));
    familyInformationService.saveFamilyInformationInXml = jest.fn(() => of(0));
    familyInformationService.saveJunctionBoxFamilyInformationInXml = jest.fn(() => of('OK'));
    familyInformationService.changeDialogDimensions = jest.fn(() => of('OK'));
    familyInformationService.getPdfLocationPath = jest.fn(() => of('OK'));
    familyInformationService.openPdfFile = jest.fn(() => of(7));
    familyInformationService.sendClosePopupAction = jest.fn(() => of('OK'));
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
    const inputData = new InputData({} as IFamilyInformationItem);
    actions$ = of(GetAddFamilyInformationDialogType({ data: inputData }));
    const spy = jest.spyOn(familyInformationService, 'getAddFamilyInformationDialogType');
    effects.getAddFamilyInformationDialogType$.subscribe((res) => {
      expect(res).toEqual(GetAddFamilyInformationDialogTypeSuccess({ response: 'OK' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should not dispatch GetAddFamilyInformationDialogTypeSuccess action on failed GetAddFamilyInformationDialogType action', () => {
    const inputData = new InputData({} as IFamilyInformationItem);
    actions$ = of(GetAddFamilyInformationDialogType({ data: inputData }));
    const spy = jest.spyOn(familyInformationService, 'getAddFamilyInformationDialogType');
    familyInformationService.getAddFamilyInformationDialogType = jest.fn(() => of(null));
    effects.getAddFamilyInformationDialogType$.subscribe((res) => {
      expect(res).toBeUndefined();
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch SaveFamilyInformationInXmlSuccess action on successful SaveFamilyInformationInXml action', () => {
    const item = {} as IFamilyInformationItem;
    actions$ = of(SaveFamilyInformationInXml({ item: item }));
    const spy = jest.spyOn(familyInformationService, 'saveFamilyInformationInXml');
    effects.saveFamilyInformationInXml$.subscribe((res) => {
      expect(res).toEqual(SaveFamilyInformationInXmlSuccess({ response: 0 }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

    it('should not dispatch SaveFamilyInformationInXmlSuccess action on failed SaveFamilyInformationInXml action', () => {
        const item = {} as IFamilyInformationItem;
        actions$ = of(SaveFamilyInformationInXml({ item: item }));
        const spy = jest.spyOn(familyInformationService, 'saveFamilyInformationInXml');
        familyInformationService.saveFamilyInformationInXml = jest.fn(() => of(null));
        effects.saveFamilyInformationInXml$.subscribe((res) => {
            expect(res).toBeUndefined();
            expect(spy).toHaveBeenCalledTimes(1);
        });
    });

    it('should dispatch SaveJunctionBoxFamilyInformationInXmlSuccess action on successful SaveJunctionBoxFamilyInformationInXml action', () => {
      const item = {} as IFamilyInformationItem;
      actions$ = of(SaveJunctionBoxFamilyInformationInXml({ item: item }));
      const spy = jest.spyOn(familyInformationService, 'saveJunctionBoxFamilyInformationInXml');
      effects.saveJunctionBoxFamilyInformationInXml$.subscribe((res) => {
          expect(res).toEqual(SaveJunctionBoxFamilyInformationInXmlSuccess({ response: 'OK' }));
          expect(spy).toHaveBeenCalledTimes(1);
      });
  });

  it('should not dispatch SaveJunctionBoxFamilyInformationInXmlSuccess action on failed SaveJunctionBoxFamilyInformationInXml action', () => {
      const item = {} as IFamilyInformationItem;
      actions$ = of(SaveJunctionBoxFamilyInformationInXml({ item: item }));
      const spy = jest.spyOn(familyInformationService, 'saveJunctionBoxFamilyInformationInXml');
      familyInformationService.saveJunctionBoxFamilyInformationInXml = jest.fn(() => of(null));
      effects.saveJunctionBoxFamilyInformationInXml$.subscribe((res) => {
          expect(res).toBeUndefined();
          expect(spy).toHaveBeenCalledTimes(1);
      });
  });

  it('should dispatch ChangeFamilyInformationDialogDimensionsSuccess action on successful ChangeFamilyInformationDialogDimensions action', () => {
    actions$ = of(ChangeFamilyInformationDialogDimensions({ height: 10 }));
    const spy = jest.spyOn(familyInformationService, 'changeDialogDimensions');
    effects.changeDialogDimensions$.subscribe((res) => {
      expect(res).toEqual(ChangeFamilyInformationDialogDimensionsSuccess({ response: 'OK' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should not dispatch ChangeFamilyInformationDialogDimensionsSuccess action on failed ChangeFamilyInformationDialogDimensions action', () => {
    actions$ = of(ChangeFamilyInformationDialogDimensions({ height: 10 }));
    const spy = jest.spyOn(familyInformationService, 'changeDialogDimensions');
    familyInformationService.changeDialogDimensions = jest.fn(() => of(null));
    effects.changeDialogDimensions$.subscribe((res) => {
      expect(res).toBeUndefined();
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch GetPdfLocationPathSuccess action on successful GetPdfLocationPath action', () => {
    actions$ = of(GetPdfLocationPath());
    const spy = jest.spyOn(familyInformationService, 'getPdfLocationPath');
    effects.getPdfLocationPath$.subscribe((res) => {
      expect(res).toEqual(GetPdfLocationPathSuccess({ response: 'OK' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch OpenPdfFileSuccess action on successful OpenPdfFile action', () => {
    actions$ = of(OpenPdfFile({ filePath: 'test'}));
    const spy = jest.spyOn(familyInformationService, 'openPdfFile');
    effects.openPdfFile$.subscribe((res) => {
      expect(res).toEqual(OpenPdfFileSuccess({ response: 7}));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch SendClosePopupActionSuccess action on successful SendClosePopupAction action', () => {
    actions$ = of(SendClosePopupAction());
    const spy = jest.spyOn(familyInformationService, 'sendClosePopupAction');
    effects.sendClosePopupAction$.subscribe((res) => {
      expect(res).toEqual(SendClosePopupActionSuccess({ response: 'OK' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });  
});
