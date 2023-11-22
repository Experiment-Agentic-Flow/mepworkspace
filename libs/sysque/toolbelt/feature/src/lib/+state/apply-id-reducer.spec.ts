import { ApplyIdReducer, initialApplyIdState, ApplyIdState } from './apply-id-reducer';
import { ValidateSelectionSuccess, ApplyIdClickSuccess } from './apply-id-actions';
import { ApplyConduitIdReturnCodes } from '../models/apply-id-return-codes';

describe('ApplyIdReducer', () => {
  it('should return the default state', () => {
    const action = { type: 'NOOP' } as any;
    const result = ApplyIdReducer(undefined, action);

    expect(result).toEqual(initialApplyIdState);
  });

  it('should update validSelection on ValidateSelectionSuccess action', () => {
    const action = ValidateSelectionSuccess({ response: ApplyConduitIdReturnCodes.ValidSelection });
    const expectedState: ApplyIdState = {
      ...initialApplyIdState,
      validSelection: ApplyConduitIdReturnCodes.ValidSelection,
    };
    const result = ApplyIdReducer(initialApplyIdState, action);

    expect(result).toEqual(expectedState);
  });

  it('should update applyClickResponse on ApplyIdClickSuccess action', () => {
    const action = ApplyIdClickSuccess({ response: ApplyConduitIdReturnCodes.Success });
    const expectedState: ApplyIdState = {
      ...initialApplyIdState,
      applyClickResponse: ApplyConduitIdReturnCodes.Success,
    };
    const result = ApplyIdReducer(initialApplyIdState, action);

    expect(result).toEqual(expectedState);
  });
});