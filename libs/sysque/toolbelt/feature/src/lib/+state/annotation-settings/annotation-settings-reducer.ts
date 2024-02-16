/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createReducer, on } from "@ngrx/store";
import { AnnotationSettings, DisplayUnit } from "../../models/annotation-settings";
import { GetAnnotationSettingsFromXMLFileSuccess, GetDisplayUnitsSuccess } from "./annotation-settings-actions";

export const AnnotationSettingsKey = "AnnotationSettings";

export interface AnnotationSettingsState {
    annotationSettings?: AnnotationSettings;
    displayUnits?: DisplayUnit;
}

export const initialAnnotationSettingsState = {
    annotationSettings: new AnnotationSettings(),
    displayUnits: DisplayUnit.Metric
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
    }))
);