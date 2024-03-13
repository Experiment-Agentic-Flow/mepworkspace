/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AnnotationSettings, CurrentSelectionResult, DisplayUnit } from "../../models/annotation-settings";
import { GetAnnotationSettingsFromXMLFileSuccess, GetDisplayUnitsSuccess, GetTagLocationPathSuccess, IsCurrentSelectionValidSuccess } from "./annotation-settings-actions";
import { AnnotationSettingsReducer, AnnotationSettingsState, initialAnnotationSettingsState } from "./annotation-settings-reducer";

describe('AnnotationSettingsReducer', () => {

    it('should return the default state', () => {
        const action = { type: 'NOOP' } as any;
        const result = AnnotationSettingsReducer(undefined, action);
    
        expect(result).toEqual(initialAnnotationSettingsState);
    });
    
    it('should update annotationSettings on GetAnnotationSettingsFromXMLFile action', () => {
        const annotationSettings = new AnnotationSettings();
        const action = GetAnnotationSettingsFromXMLFileSuccess( { response: annotationSettings });
        const expectedState: AnnotationSettingsState = {
        ...initialAnnotationSettingsState,
        annotationSettings: new AnnotationSettings(),
        };
        const result = AnnotationSettingsReducer(initialAnnotationSettingsState, action);
        expect(result).toEqual(expectedState);
    });

    it('should update displayUnits on GetDisplayUnitsSuccess action', () => {
       const action = GetDisplayUnitsSuccess({ response: DisplayUnit.Metric });
       const expectedState: AnnotationSettingsState = {
         ...initialAnnotationSettingsState,
            displayUnits: DisplayUnit.Metric,
         };
            const result = AnnotationSettingsReducer(initialAnnotationSettingsState, action);
            expect(result).toEqual(expectedState);
    });

    it('should update tagLocationPath on GetTagLocationPathSuccess action', () => {
        const action = GetTagLocationPathSuccess({ response: 'C:\\ProgramData\\Building Data\\Support' });
        const expectedState: AnnotationSettingsState = {
            ...initialAnnotationSettingsState,
            tagLocationPath: 'C:\\ProgramData\\Building Data\\Support',
        };
        const result = AnnotationSettingsReducer(initialAnnotationSettingsState, action);
        expect(result).toEqual(expectedState);
    });

    it('should return the default state', () => {
        const action = IsCurrentSelectionValidSuccess ({ response: new CurrentSelectionResult() });
        const expectedState: AnnotationSettingsState = {
            ...initialAnnotationSettingsState,
            currentSelectionResult: new CurrentSelectionResult(),
        };
        const result = AnnotationSettingsReducer(initialAnnotationSettingsState, action);
        expect(result).toEqual(expectedState);
    });
    
});