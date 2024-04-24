/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { FamilyInformationService } from "../../../../../utils/src/lib/sysque-backend/family-information.service";
import { FamilyInformationEffects } from "./add-family-information-effects";
import { TestBed } from "@angular/core/testing";
import { provideMockActions } from "@ngrx/effects/testing";
import { Observable, of } from "rxjs";
import { GetAddFamilyInformationDialogType, GetAddFamilyInformationDialogTypeSuccess } from "./add-family-information-actions";
import { InputData } from "../../models/family-information-model";
import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";

describe('FamilyInformationEffects', () => {
    let actions$: Observable<any>;
    let effects: FamilyInformationEffects;
    const familyInformationService = <FamilyInformationService>{};
    familyInformationService.getAddFamilyInformationDialogType = jest.fn(() => of('OK'));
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
        const inputData = new InputData({} as Item);
        actions$ = of(GetAddFamilyInformationDialogType({ data: inputData }));
        const spy = jest.spyOn(familyInformationService, 'getAddFamilyInformationDialogType');
        effects.getAddFamilyInformationDialogType$.subscribe((res) => {
            expect(res).toEqual(GetAddFamilyInformationDialogTypeSuccess({ response: 'OK' }));
            expect(spy).toHaveBeenCalledTimes(1);
        });
    });
});
