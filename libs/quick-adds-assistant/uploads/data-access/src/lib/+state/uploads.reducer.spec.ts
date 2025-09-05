import { initialState, uploadsReducer } from './uploads.reducer';
import * as UploadsActions from './uploads.actions';
import { Action } from '@ngrx/store';

const emptyPaginatedState = {
  items: [],
  itemCount: null,
  totalPages: null,
  totalItems: null,
  pageNumber: null,
  pageSize: null,
  loading: false
};

describe('Uploads Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = uploadsReducer(
      {
        isCsvUploading: false,
        isCsvUploaded: false,
        uploadingFileName: null,
        reloadUploads: false,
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
        failedToLoadUploads: false,
        failedToUploadCSVFile: false,
        isResumed: false,
        isPaused: false,
        isCancelled: false,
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
        reloadUploads: false,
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
        failedToLoadUploads: false,
        failedToUploadCSVFile: false,
        isResumed: false,
        isPaused: false,
        isCancelled: false,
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
    const baseUploads = {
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
      pageSize: 50,
      loading: false,
    };

    it('should set lastLoadedAt if it is the first page and no lastLoadedAt exists', () => {
      const uploadsData = { ...baseUploads, pageNumber: 1 };

      const action = UploadsActions.loadUploadsSuccess({ uploads: uploadsData });
      const newState = uploadsReducer({ ...initialState, lastLoadedAt: undefined }, action);

      expect(newState.uploads).toEqual(uploadsData);
      expect(newState.lastLoadedAt).toBeInstanceOf(Date);
    });

    it('should not update lastLoadedAt if pageNumber !== 1 and lastLoadedAt already exists', () => {
      const existingDate = new Date('2023-01-01');
      const uploadsData = { ...baseUploads, pageNumber: 2 };

      const action = UploadsActions.loadUploadsSuccess({ uploads: uploadsData });
      const newState = uploadsReducer({ ...initialState, lastLoadedAt: existingDate }, action);

      expect(newState.uploads).toEqual(uploadsData);
      expect(newState.lastLoadedAt).toBe(existingDate);
    });

    it('should update lastLoadedAt if pageNumber === 1 even if already set', () => {
      const previousDate = new Date('2023-01-01');
      const uploadsData = { ...baseUploads, pageNumber: 1 };

      const action = UploadsActions.loadUploadsSuccess({ uploads: uploadsData });
      const newState = uploadsReducer({ ...initialState, lastLoadedAt: previousDate }, action);

      expect(newState.uploads).toEqual(uploadsData);
      expect(newState.lastLoadedAt).not.toBe(previousDate); // Should be updated
      expect(newState.lastLoadedAt).toBeInstanceOf(Date);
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

  describe('Reload Uploads', () => {
    it('should update the state with the reloadUploads', () => {
      const action = UploadsActions.reloadUploads();

      const newState = uploadsReducer(initialState, action);
      expect(newState.reloadUploads).toBeTruthy();
    });
  });

  describe('Reset Reload Uploads', () => {
    it('should update the state with the resetReloadUploads', () => {
      const action = UploadsActions.resetReloadUploads();

      const newState = uploadsReducer(initialState, action);
      expect(newState.reloadUploads).toBeFalsy();
    });
  });

  describe('Clear Uploads', () => {
    it('should update the state with the clearUploads', () => {
      const action = UploadsActions.clearUploads();

      const newState = uploadsReducer(initialState, action);
      expect(newState.uploads).toEqual(emptyPaginatedState);
    });
  });

  describe('Pause', () => {
    it('should set isPaused to false', () => {
      const action = UploadsActions.pause({  fileUploadId: 1, fileName: 'test' });
      const newState = uploadsReducer(initialState, action);

      expect(newState.isPaused).toBeFalsy();
    });
  });

  describe('Pause Success', () => {
    it('should set isPaused to true', () => {
      const action = UploadsActions.pauseSuccess();
      const newState = uploadsReducer(initialState, action);

      expect(newState.isPaused).toBeTruthy();
    });
  });

  describe('Pause Failure', () => {
    it('should set isPaused to false', () => {
      const action = UploadsActions.pauseFailure({ errorMessage: 'Failed to pause' });
      const newState = uploadsReducer(initialState, action);

      expect(newState.isPaused).toBeFalsy();
    });
  });

  describe('Resume', () => {
    it('should set isResumed to false', () => {
      const action = UploadsActions.resume({  fileUploadId: 1 });
      const newState = uploadsReducer(initialState, action);

      expect(newState.isResumed).toBeFalsy();
    });
  });

  describe('Resume Success', () => {
    it('should set isResumed to true', () => {
      const action = UploadsActions.resumeSuccess();
      const newState = uploadsReducer(initialState, action);

      expect(newState.isResumed).toBeTruthy();
    });
  });

  describe('Resume Failure', () => {
    it('should set isResumed to false', () => {
      const action = UploadsActions.resumeFailure({ errorMessage: 'Failed to resume' });
      const newState = uploadsReducer(initialState, action);

      expect(newState.isResumed).toBeFalsy();
    });
  });

  describe('Cancel', () => {
    it('should set isCancelled to false', () => {
      const action = UploadsActions.cancel({  fileUploadId: 1, fileName: 'test' });
      const newState = uploadsReducer(initialState, action);

      expect(newState.isCancelled).toBeFalsy();
    });
  });

  describe('Cancel Success', () => {
    it('should set isCancelled to true', () => {
      const action = UploadsActions.cancelSuccess();
      const newState = uploadsReducer(initialState, action);

      expect(newState.isCancelled).toBeTruthy();
    });
  });

  describe('Cancel Failure', () => {
    it('should set isCancelled to false', () => {
      const action = UploadsActions.cancelFailure({ errorMessage: 'Failed to cancel' });
      const newState = uploadsReducer(initialState, action);

      expect(newState.isCancelled).toBeFalsy();
    });
  });
});
