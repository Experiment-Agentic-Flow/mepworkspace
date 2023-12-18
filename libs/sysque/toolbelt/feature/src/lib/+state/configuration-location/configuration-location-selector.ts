/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createFeatureSelector, createSelector } from "@ngrx/store";
import { ConfigurationLocationState } from "./configuration-location-reducer";
import * as ConfigurationReducer from "./configuration-location-reducer";

export const selectConfigurationLocationState = createFeatureSelector<ConfigurationLocationState>(ConfigurationReducer.ConfigurationLocationKey);

export const selectFolderPath = createSelector(selectConfigurationLocationState, (state) => {return { folderPath : state.folderPath, statusCode : state.statusCode}});
