import { Action } from '@ngrx/store';

import {
  initialProtectivedeviceState,
  protectivedeviceReducer,
} from './protectivedevice.reducer';

describe('Protectivedevice Reducer', () => {
  
  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = protectivedeviceReducer(initialProtectivedeviceState, action);

      expect(result).toBe(initialProtectivedeviceState);
    });
  });
});
