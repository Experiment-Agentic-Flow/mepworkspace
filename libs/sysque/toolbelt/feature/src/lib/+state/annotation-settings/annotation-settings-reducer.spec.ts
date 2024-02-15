/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AnnotationSettings } from "../../models/annotation-settings";
import { GetAnnotationSettingsFromXMLFileSuccess } from "./annotation-settings-actions";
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
    
});