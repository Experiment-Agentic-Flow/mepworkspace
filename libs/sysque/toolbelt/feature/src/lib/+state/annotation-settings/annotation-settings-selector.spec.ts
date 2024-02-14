/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from "@angular/core/testing";
import { selectAnnotationSettings } from "./annotation-settings-selector";
import { MockStore, provideMockStore } from "@ngrx/store/testing";
import { AnnotationSettingsState } from "./annotation-settings-reducer";
import { AnnotationSettings } from "../../models/annotation-settings";

describe('AnnotationSettingsSelector', () => {
    let store: MockStore<AnnotationSettingsState>;
    let state: AnnotationSettingsState;
  
    beforeEach(() => {
    TestBed.configureTestingModule({
        providers: [
            provideMockStore({
                initialState: {
                    annotationSettings: {}
                },
            }),
        ]
    });
    store = TestBed.inject(MockStore);
    state = {
        annotationSettings: new AnnotationSettings(),
    };
    store.setState(state);
});
    it('should select the feature state', () => {
        const result = selectAnnotationSettings.projector(state);
    
        expect(result).toEqual(new AnnotationSettings());
    });
});