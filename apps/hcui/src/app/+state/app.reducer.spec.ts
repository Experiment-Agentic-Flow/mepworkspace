import { MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { createPromiseCapability } from 'pdfjs-dist';
import { clearState } from './app.reducer';

describe('App Reducer', () => {
  describe('clearState', () => {
    it('should set the state to undefined if the actionType is CLEAR_TOKEN_FF and isClearLocalStorageEnabled is false', () => {
      const reducer = (state, action) => {
        console.log(state);
        expect(action).toEqual({
          type: MepAuthenticateActionTypes.CLEAR_TOKEN_FF,
          isClearLocalStorageEnabled: false,
        });
        expect(state).toBeUndefined();
      };

      const originalState = { test: { id: 1234 } };
      const action = {
        type: MepAuthenticateActionTypes.CLEAR_TOKEN_FF,
        isClearLocalStorageEnabled: false,
      };
      const returnedMethod = clearState(reducer);

      returnedMethod(originalState, action);
    });

    it('should set the state keys to undefined if the actionType is CLEAR_TOKEN_FF and isClearLocalStorageEnabled is true', () => {
      const result = {
        mepauthenticate: undefined,
        ipAddress: undefined,
        terms: undefined,
        itemManager: undefined,
        workBreakdownStructures: undefined,
        orchestration: undefined,
        estimateTakeoff: undefined,
        scales: undefined,
        symbolPoints: undefined,
        userSettings: undefined,
        styles: undefined,
        projects: undefined,
        layers: undefined,
      };
      
      const reducer = (state, action) => {
        console.log(state);
        expect(action).toEqual({
          type: MepAuthenticateActionTypes.CLEAR_TOKEN_FF,
          isClearLocalStorageEnabled: true,
        });
        expect(state).toEqual(jasmine.objectContaining(result));
      };

      const originalState = {
        mepauthenticate: true,
        ipAddress: true,
        terms: true,
        itemManager: true,
        workBreakdownStructures: true,
        orchestration: true,
        estimateTakeoff: true,
        scales: true,
        symbolPoints: true,
        userSettings: true,
        styles: true,
        projects: true,
        layers: true,
      };
    
      const action = {
        type: MepAuthenticateActionTypes.CLEAR_TOKEN_FF,
        isClearLocalStorageEnabled: true,
      };
      const returnedMethod = clearState(reducer);

      returnedMethod(originalState, action);
    });
  });
});
