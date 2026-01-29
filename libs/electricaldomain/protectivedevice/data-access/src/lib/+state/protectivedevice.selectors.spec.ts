import {
  ProtectivedevicePartialState,
  initialProtectivedeviceState,
} from './protectivedevice.reducer';
import * as ProtectivedeviceSelectors from './protectivedevice.selectors';

jest.mock('../../../../../../shared/platform/gainsight/model/src/lib/models/gainsight-user', () => ({
  GainsightUser: jest.fn().mockImplementation(() => ({}))
}));

describe('Protectivedevice Selectors', () => {
  const ERROR_MSG = 'No Error Available';

  let state: ProtectivedevicePartialState;

  beforeEach(() => {
    state = {
      protectivedevice: { ...initialProtectivedeviceState, loaded: true }
    };
  });
 
  it('loaded() should return the current "loaded" status', () => {
    const result = ProtectivedeviceSelectors.loaded(state);

    expect(result).toBe(true);
  });
});
