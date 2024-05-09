/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AddFamilyInformationReturnCodes } from "../../models/family-information-model";
import { SaveFamilyInformationInXmlSuccess } from "./add-family-information-actions";
import { AddFamilyInformationReducer, addFamilyInformationStateInitialState } from "./add-family-information-reducer";

describe('AddFamilyInformationReducer', () => {
    it('should return default state', () => {
        const action = { type: 'NOOP' } as any;
        const result = AddFamilyInformationReducer(undefined, action);

        expect(result).toEqual(addFamilyInformationStateInitialState);
    }); 

    it('should update saveResponse on SaveFamilyInformationInXmlSuccess action', () => {
        const action = SaveFamilyInformationInXmlSuccess({ response: 2  as AddFamilyInformationReturnCodes});
        const expectedState = {
            ...addFamilyInformationStateInitialState,
            saveResponse: 2 as AddFamilyInformationReturnCodes
        };
        const result = AddFamilyInformationReducer(addFamilyInformationStateInitialState, action);

        expect(result).toEqual(expectedState);
    });




});