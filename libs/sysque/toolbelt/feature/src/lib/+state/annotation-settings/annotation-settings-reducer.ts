/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createReducer, on } from "@ngrx/store";
import { AnnotationSettings } from "../../models/annotation-settings";
import { GetAnnotationSettingsFromXMLFileSuccess } from "./annotation-settings-actions";

export const AnnotationSettingsKey = "AnnotationSettings";

export interface AnnotationSettingsState {
    annotationSettings?: AnnotationSettings;
}

export const initialAnnotationSettingsState = {
    annotationSettings: new AnnotationSettings(),
};

export const AnnotationSettingsReducer = createReducer(
    initialAnnotationSettingsState,
    on(GetAnnotationSettingsFromXMLFileSuccess, (state, action) => ({
        ...state,
        annotationSettings: action.response,
    }))
)