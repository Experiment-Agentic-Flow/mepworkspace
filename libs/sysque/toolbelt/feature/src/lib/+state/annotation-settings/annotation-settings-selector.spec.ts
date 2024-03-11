/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from "@angular/core/testing";
import { selectAnnotationSettings, selectCurrentSelectionResult, selectDisplayUnits, selectTagLocationPath } from "./annotation-settings-selector";
import { MockStore, provideMockStore } from "@ngrx/store/testing";
import { AnnotationSettingsState } from "./annotation-settings-reducer";
import { AnnotationSettings, CurrentSelectionResult, DisplayUnit } from "../../models/annotation-settings";

describe('AnnotationSettingsSelector', () => {
    let store: MockStore<AnnotationSettingsState>;
    let state: AnnotationSettingsState;
  
    beforeEach(() => {
    TestBed.configureTestingModule({
        providers: [
            provideMockStore({
                initialState: {
                    annotationSettings: {},
                    displayUnits: DisplayUnit.Metric,
                    tagLocationPath: '',
                    currentSelectionResult: new CurrentSelectionResult(),
                },
            }),
        ]
    });
    store = TestBed.inject(MockStore);
    state = {
        annotationSettings: new AnnotationSettings(),
        displayUnits: DisplayUnit.Metric,
        tagLocationPath: 'testPath',
        currentSelectionResult: new CurrentSelectionResult(),
    };
    store.setState(state);
});
    it('should select the feature state', () => {
        const result = selectAnnotationSettings.projector(state);
    
        expect(result).toEqual(new AnnotationSettings());
    });

    it('should select the feature state', () => {
        const result = selectDisplayUnits.projector(state);
    
        expect(result).toEqual(DisplayUnit.Metric);
    });

    it('should select the feature state', () => {
        const result = selectTagLocationPath.projector(state);
    
        expect(result).toEqual('testPath');
    });

    it('should select the feature state', () => {
        const result = selectCurrentSelectionResult.projector(state);
    
        expect(result).toEqual(new CurrentSelectionResult());
    });

});