import { ImportScheduleReducer, initialImportScheduleState, ImportScheduleState } from './import-schedule-reducer';
import { BrowseClickSuccess } from './import-schedule-actions';
import { ImportScheduleReturnCodes } from '../../models/import-schedule-return-codes';

describe('ImportScheduleReducer', () => {
  it('should return the default state', () => {
    const action = { type: 'NOOP' } as any;
    const result = ImportScheduleReducer(undefined, action);

    expect(result).toEqual(initialImportScheduleState);
  });

  it('should update fileName on BrowseClickSuccess action', () => {
    const action = BrowseClickSuccess({ response: 'fileName.xlsx' });
    const expectedState: ImportScheduleState = {
      ...initialImportScheduleState,
      fileName: 'fileName.xlsx',
    };
    const result = ImportScheduleReducer(initialImportScheduleState, action);

    expect(result).toEqual(expectedState);
  });
});