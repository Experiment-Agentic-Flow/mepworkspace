import { initialState, uploadsReducer } from './uploads.reducer';
import * as UploadsActions from './uploads.actions';
import { Action } from '@ngrx/store';

describe('Uploads Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = uploadsReducer(
      {
        isCsvUploading: false,
        isCsvUploaded: false,
        uploadingFileName: null,
        lastLoadedAt: null,
        uploads: {
          items: [],
          itemCount: null,
          totalPages: null,
          totalItems: null,
          pageNumber: null,
          pageSize: null,
          loading: false,
        },
      },
      action
    );

    expect(result).toStrictEqual(initialState);
  });

  describe('Update Uploads State', () => {
    it('should update the state with the restored state', () => {
      const restoredState = {
        isCsvUploading: false,
        isCsvUploaded: false,
        uploadingFileName: null,
        lastLoadedAt: null,
        uploads: {
          items: [],
          itemCount: null,
          totalPages: null,
          totalItems: null,
          pageNumber: null,
          pageSize: null,
          loading: false,
        },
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
      const file = new File(['content'], 'test.csv', { type: 'text/csv' });
      const action = UploadsActions.uploadCSVFile({ file });

      const newState = uploadsReducer(initialState, action);

      expect(newState.isCsvUploading).toBeTruthy();
      expect(newState.uploadingFileName).toBe('test.csv');
      expect(newState.isCsvUploaded).toBeFalsy();
    });
  });

  describe('Upload CSV File Success', () => {
    it('should update the state with the isCsvUploading', () => {
      const action = UploadsActions.uploadCSVFileSuccess();

      const newState = uploadsReducer(initialState, action);
      expect(newState.isCsvUploading).toBeFalsy();
      expect(newState.isCsvUploaded).toBeTruthy();
    });
  });

  describe('Upload CSV File Failure', () => {
    it('should update the state with the isCsvUploading', () => {
      const errorMessage = 'Error uploading CSV file';
      const action = UploadsActions.uploadCSVFileFailure({ errorMessage });
      const result = uploadsReducer(initialState, action);

      expect(result.isCsvUploading).toBeFalsy();
      expect(result.isCsvUploaded).toBeFalsy();
    });
  });

  describe('Clear CSV Uploaded', () => {
    it('should update the state with the clearCSVUploaded', () => {
      const action = UploadsActions.clearCSVUploaded();

      const newState = uploadsReducer(initialState, action);
      expect(newState.isCsvUploaded).toBeFalsy();
    });
  });

  describe('Load Uploads', () => {
    it('should set uploads.loading to true', () => {
      const action = UploadsActions.loadUploads({ pageSize: 10, pageNumber: 1 });
      const newState = uploadsReducer(initialState, action);

      expect(newState.uploads.loading).toBeTruthy();
    });
  });

  describe('Load Uploads Success', () => {
    it('should update uploads', () => {
      const uploadsData = {
        items: [
          {
            id: 1,
            fileName: 'test.csv',
            uploadedAt: null,
            status: 'Failed',
            statusDetail: 'test',
            downloadUrl: 'test',
          },
        ],

        itemCount: 100,
        totalPages: 2,
        totalItems: 100,
        pageNumber: 1,
        pageSize: 50,
        loading: false,
      };

      const action = UploadsActions.loadUploadsSuccess({ uploads: uploadsData });
      const newState = uploadsReducer(initialState, action);

      expect(newState.uploads).toEqual(uploadsData);
    });
  });

  describe('Load Uploads Failure', () => {
    it('should set uploads loading to false', () => {
      const previousState = {
        ...initialState,
        uploads: { ...initialState.uploads, loading: true },
      };

      const action = UploadsActions.loadUploadsFailure({ errorMessage: 'Failed to load uploads' });
      const newState = uploadsReducer(previousState, action);

      expect(newState.uploads.loading).toBeFalsy();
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
