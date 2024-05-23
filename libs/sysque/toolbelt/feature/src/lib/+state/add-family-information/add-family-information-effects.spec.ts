/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { FamilyInformationService } from "../../../../../utils/src/lib/sysque-backend/family-information.service";
import { FamilyInformationEffects } from "./add-family-information-effects";
import { TestBed } from "@angular/core/testing";
import { provideMockActions } from "@ngrx/effects/testing";
import { Observable, of } from "rxjs";
import { ChangeFamilyInformationDialogDimensions, ChangeFamilyInformationDialogDimensionsSuccess, ClickedToOpenProjectData, ClickedToOpenProjectDataSuccess, GetAddFamilyInformationDialogType, GetAddFamilyInformationDialogTypeSuccess, SaveFamilyInformationInXml, SaveFamilyInformationInXmlSuccess, SendClosePopupAction, SendClosePopupActionSuccess } from "./add-family-information-actions";
import { InputData } from "../../models/family-information-model";
import { IFamilyInformationItem } from "../../components/add-family-information/add-family-information-types";

describe('FamilyInformationEffects', () => {
    let actions$: Observable<any>;
    let effects: FamilyInformationEffects;
    const familyInformationService = <FamilyInformationService>{};
    familyInformationService.getAddFamilyInformationDialogType = jest.fn(() => of('OK'));
    familyInformationService.saveFamilyInformationInXml = jest.fn(() => of(0));
    familyInformationService.changeDialogDimensions = jest.fn(() => of('OK'));
    familyInformationService.sendClosePopupAction = jest.fn(() => of('OK'));
    familyInformationService.onClickedToOpenProjectData = jest.fn(() => of('OK'));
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

    it('should dispatch SendClosePopupActionSuccess action on successful SendClosePopupAction action', () => {
        actions$ = of(SendClosePopupAction());
        const spy = jest.spyOn(familyInformationService, 'sendClosePopupAction');
        effects.sendClosePopupAction$.subscribe((res) => {
            expect(res).toEqual(SendClosePopupActionSuccess({ response: 'OK' }));
            expect(spy).toHaveBeenCalledTimes(1);
        });
    });
    
    it('should dispatch ClickedToOpenProjectDataSuccess action on successful ClickedToOpenProjectData action', () => {
        const routePath = 'example-route';
        const width = 100;
        const height = 200;
        actions$ = of(ClickedToOpenProjectData({ routePath, width, height }));
        const spy = jest.spyOn(familyInformationService, 'onClickedToOpenProjectData');
        effects.onClickedToOpenProjectData$.subscribe((res) => {
            expect(res).toEqual(ClickedToOpenProjectDataSuccess({ response: 'OK' }));
            expect(spy).toHaveBeenCalledTimes(1);
            expect(spy).toHaveBeenCalledWith(routePath, width, height);
        });
    });
    
    it('should not dispatch ClickedToOpenProjectDataSuccess action on failed ClickedToOpenProjectData action', () => {
        const routePath = 'example-route';
        const width = 100;
        const height = 200;
        actions$ = of(ClickedToOpenProjectData({ routePath, width, height }));
        const spy = jest.spyOn(familyInformationService, 'onClickedToOpenProjectData');
        familyInformationService.onClickedToOpenProjectData = jest.fn(() => of(null));
        effects.onClickedToOpenProjectData$.subscribe((res) => {
            expect(res).toBeUndefined();
            expect(spy).toHaveBeenCalledTimes(1);
            expect(spy).toHaveBeenCalledWith(routePath, width, height);
        });
    });
});
