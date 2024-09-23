import { TestBed } from '@angular/core/testing';

import * as ImportItemsActions from './import-items.actions';
import * as ImportItemsSelectors from './import-items.selectors';
import { ImportItemsFacade } from './import-items.facade';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ImportItemsStatus } from '../models/import-items-status.enum';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';

describe('ImportItemsFacade', () => {
  let actions$: ReplaySubject<any>;
  
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [ImportItemsFacade, provideMockStore({}), provideMockActions(() => actions$)],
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

  describe('Confirm import', () => {
    it('should dispatch a confirm import action when import confirmation requested', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(ImportItemsFacade);
      subject.confirmImport();

      expect(dispatchSpy).toHaveBeenCalledWith(ImportItemsActions.confirmImport());
    });

    it('should publish an event when confirming import fails', () => {
      const subject = TestBed.inject(ImportItemsFacade);
      const emits = [];

      subject.confirmImportFailed$.subscribe((e) => emits.push(e));

      actions$.next(ImportItemsActions.confirmingImportFailed());

      expect(emits.length).toEqual(1);
    });
  });
});
