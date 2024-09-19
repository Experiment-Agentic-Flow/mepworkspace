import { TestBed } from '@angular/core/testing';

import * as ImportItemsActions from './import-items.actions';
import * as ImportItemsSelectors from './import-items.selectors';
import { ImportItemsFacade } from './import-items.facade';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ImportItemsStatus } from '../models/import-items-status.enum';

describe('ImportItemsFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ImportItemsFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('selectedFile$', () => {
    it('should provide selected file from state', () => {
      const store = TestBed.inject(MockStore);
      const selectedFile = {
        id: 'id-1',
        file: new File([''], 'filename'),
        progressValue: 0,
        estimatedTimeRemaining: undefined,
        uploadStartTime: new Date().getTime(),
        importStatus: undefined,
        hasError: false
      };
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);

      const subject = TestBed.inject(ImportItemsFacade);
      const emits = [];
      subject.selectedFile$.subscribe((response) => emits.push(response));

      expect(emits[0]).toEqual(selectedFile);
    });
  });

  describe('importStatus$', () => {
    it('should provide import status from state', () => {
      const store = TestBed.inject(MockStore);
      const selectedFile = {
        id: 'id-1',
        file: new File([''], 'filename'),
        progressValue: 0,
        estimatedTimeRemaining: undefined,
        uploadStartTime: new Date().getTime(),
        importStatus: ImportItemsStatus.fileUploadCompleted,
        hasError: false
      };
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);

      const subject = TestBed.inject(ImportItemsFacade);
      const emits = [];
      subject.importStatus$.subscribe((response) => emits.push(response));

      expect(emits[0]).toEqual(selectedFile.importStatus);
    });
  });

  describe('fileSelected', () => {
    it('should dispatch the file selected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const file = new File([''], 'filename');
      const subject = TestBed.inject(ImportItemsFacade);
      subject.startImport(file);

      expect(dispatchSpy).toHaveBeenCalledWith(ImportItemsActions.startImport({ file }));
    });
  });

  describe('fileUploadCancelled', () => {
    it('should dispatch the file upload cancelled action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(ImportItemsFacade);
      subject.fileUploadCancelled();

      expect(dispatchSpy).toHaveBeenCalledWith(ImportItemsActions.fileUploadCancelled());
    });
  });

  describe('importCancelRequested', () => {
    it('should dispatch the file import cancel action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(ImportItemsFacade);
      subject.fileImportCancelled();

      expect(dispatchSpy).toHaveBeenCalledWith(ImportItemsActions.importCancelRequested());
    });
  });

  describe('retryImport', () => {
    it('should dispatch the retry import action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(ImportItemsFacade);
      subject.retryImport();

      expect(dispatchSpy).toHaveBeenCalledWith(ImportItemsActions.retryImport());
    });
  });

  describe('confirmImport', () => {
    it('should dispatch the confirm import action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(ImportItemsFacade);
      subject.confirmImport();

      expect(dispatchSpy).toHaveBeenCalledWith(ImportItemsActions.confirmImport());
    });
  });
});
