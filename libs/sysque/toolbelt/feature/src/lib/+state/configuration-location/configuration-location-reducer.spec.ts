/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ConfigurationLocationReturnCodes } from "../../models/configuration-location-return-codes";
import { initialConfigurationLocationState, ConfigurationLocationState, ConfigurationLocationReducer } from './configuration-location-reducer';
import { GetFolderPathSuccess } from './configuration-location-actions';

describe('ConfigurationLocationReducer', ()=>{
    let state: ConfigurationLocationState;

    beforeEach(() => {
      state = initialConfigurationLocationState;
    });
    
    it('should handle GetFolderPathSuccess', () => {
        const folderPath = '';
        const statusCode = ConfigurationLocationReturnCodes.Success;
        const action = GetFolderPathSuccess({ folderPath: folderPath, statusCode: statusCode });
        const result = ConfigurationLocationReducer(state, action);
        expect(result.folderPath).toEqual(folderPath);
        expect(result.statusCode).toEqual(statusCode);
      });
});