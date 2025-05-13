import { initialState, uploadsReducer } from './uploads.reducer';
import * as UploadsActions from './uploads.actions';
import { Action } from '@ngrx/store';

describe('Uploads Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = uploadsReducer(
      {
        isCsvUploading: false,
        lastLoadedAt: null,
      },
      action
    );

    expect(result).toStrictEqual(initialState);
  });

  describe('Update Uploads State', () => {
    it('should update the state with the restored state', () => {
      const restoredState = {
        isCsvUploading: false,
        lastLoadedAt: null,
      };

      const action = UploadsActions.updateUploadsState({ restoredState });
      const currentState = {
        ...initialState,
        isCsvUploading: true,
        lastLoadedAt: null,
      };

      const newState = uploadsReducer(currentState, action);

      expect(newState).toEqual({
        ...currentState,
        ...restoredState,
      });
    });

    it('should preserve state properties not included in the restored state', () => {
      const restoredState = {
        ...initialState,
        downloadCSV: 'test1.csv',
      };

      const action = UploadsActions.updateUploadsState({ restoredState });
      const currentState = {
        ...initialState,
        downloadCSV: 'test1.csv',
      };

      const newState = uploadsReducer(currentState, action);

      expect(newState).toEqual({
        ...currentState,
        ...restoredState,
      });
      expect(newState.isCsvUploading).toEqual(currentState.isCsvUploading);
    });
  });

  describe('Upload CSV File', () => {
    it('should update the state with the isCsvUploading', () => {
      const fileName = 'test';
      const action = UploadsActions.uploadCSVFile({ fileName });

      const newState = uploadsReducer(initialState, action);

      expect(newState.isCsvUploading).toBeTruthy();
    });
  });

  describe('Upload CSV File Success', () => {
    it('should update the state with the isCsvUploading', () => {
      const action = UploadsActions.uploadCSVFileSuccess();

      const newState = uploadsReducer(initialState, action);
      expect(newState.isCsvUploading).toBeFalsy();
    });
  });

  describe('Upload CSV File Failure', () => {
    it('should update the state with the isCsvUploading', () => {
      const errorMessage = 'Error uploading CSV file';
      const action = UploadsActions.uploadCSVFileFailure({ errorMessage });
      const result = uploadsReducer(initialState, action);

      expect(result.isCsvUploading).toBeFalsy();
    });
  });

  describe('resetState', () => {
    it('should reset current state to initial', () => {
      const expectedResult = { ...initialState };
      const action = UploadsActions.resetState();
      const result = uploadsReducer(initialState, action);

      expect(result).toEqual(expectedResult);
    });
  });
});
