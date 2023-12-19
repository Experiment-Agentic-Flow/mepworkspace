/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createReducer, on } from "@ngrx/store";
import { GetFolderPathSuccess } from "./configuration-location-actions";
import { ConfigurationLocationReturnCodes } from "../../models/configuration-location-return-codes";

export const ConfigurationLocationKey = 'ConfigurationLocation';

export interface ConfigurationLocationState {
    folderPath?: string;
    statusCode?: number;
}

export const initialConfigurationLocationState: ConfigurationLocationState = {
    folderPath: '',
    statusCode: ConfigurationLocationReturnCodes.Success
};

export const ConfigurationLocationReducer = createReducer(
    initialConfigurationLocationState,

    on(GetFolderPathSuccess, (state, action) => {
        return ({
            ...state,
            folderPath: action.folderPath,
            statusCode: action.statusCode
        })
    }),
);
