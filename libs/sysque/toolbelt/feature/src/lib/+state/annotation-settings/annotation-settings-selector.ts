/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createFeatureSelector, createSelector } from "@ngrx/store";
import { AnnotationSettingsKey, AnnotationSettingsState } from "./annotation-settings-reducer";

export const selectAnnotationSettingsState = createFeatureSelector<AnnotationSettingsState>(AnnotationSettingsKey);

export const selectAnnotationSettings = createSelector( selectAnnotationSettingsState, (state) => state.annotationSettings);