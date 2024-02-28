/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createReducer, on } from "@ngrx/store";
import { AnnotationSettings, CurrentSelectionResult, DisplayUnit } from "../../models/annotation-settings";
import { GetAnnotationSettingsFromXMLFileSuccess, GetDisplayUnitsSuccess, GetTagLocationPathSuccess, IsCurrentSelectionValidSuccess } from "./annotation-settings-actions";

export const AnnotationSettingsKey = "AnnotationSettings";

export interface AnnotationSettingsState {
    annotationSettings?: AnnotationSettings;
    displayUnits?: DisplayUnit;
    tagLocationPath?: string;
    currentSelectionResult?: CurrentSelectionResult;
}

export const initialAnnotationSettingsState = {
    annotationSettings: new AnnotationSettings(),
    displayUnits: DisplayUnit.Metric,
    tagLocationPath: '',
    currentSelectionResult: new CurrentSelectionResult()
};

export const AnnotationSettingsReducer = createReducer(
    initialAnnotationSettingsState,
    on(GetAnnotationSettingsFromXMLFileSuccess, (state, action) => ({
        ...state,
        annotationSettings: action.response,
    })),

    on(GetDisplayUnitsSuccess, (state, action) => ({
        ...state,
        displayUnits: action.response,
    })),
     
    on(GetTagLocationPathSuccess, (state, action) => ({
        ...state,
        tagLocationPath: action.response,
    })),
      
    on(IsCurrentSelectionValidSuccess, (state, action) => ({
        ...state,
        currentSelectionResult: action.response,
    }))
);