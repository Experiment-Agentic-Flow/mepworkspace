/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createReducer, on } from "@ngrx/store";
import { AnnotationSettings, DisplayUnit } from "../../models/annotation-settings";
import { GetAnnotationSettingsFromXMLFileSuccess, GetDisplayUnitsSuccess, GetTagLocationPathSuccess } from "./annotation-settings-actions";

export const AnnotationSettingsKey = "AnnotationSettings";

export interface AnnotationSettingsState {
    annotationSettings?: AnnotationSettings;
    displayUnits?: DisplayUnit;
    tagLocationPath?: string;
}

export const initialAnnotationSettingsState = {
    annotationSettings: new AnnotationSettings(),
    displayUnits: DisplayUnit.Metric,
    tagLocationPath: ''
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
        
);