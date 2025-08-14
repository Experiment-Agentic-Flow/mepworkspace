import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { QuickAddsAssistantUploadsFacade } from './uploads.facade';
import { UploadsPartialState } from './uploads.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import * as UploadsActions from './uploads.actions';

describe('UploadsFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<UploadsPartialState>;
  let uploadsFacade: QuickAddsAssistantUploadsFacade;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [QuickAddsAssistantUploadsFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    uploadsFacade = TestBed.inject(QuickAddsAssistantUploadsFacade);
    store = TestBed.inject(Store) as MockStore<UploadsPartialState>;
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const uploadsFacade = TestBed.inject(QuickAddsAssistantUploadsFacade);
    expect(uploadsFacade).toBeTruthy();
  });

  it('should dispatch uploadCSVFile action', () => {
    const file = new File(['content'], 'test.csv', { type: 'text/csv' });
    uploadsFacade.uploadCSVFile(file);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.uploadCSVFile({ file }));
  });

  it('should dispatch loadUploads action', () => {
    const pageSize = 1;
    const pageNumber = 1;
    uploadsFacade.loadUploads(pageSize, pageNumber);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.loadUploads({ pageSize, pageNumber }));
  });

  it('should dispatch clearCSVUploaded action', () => {
    uploadsFacade.clearCSVUploaded();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.clearCSVUploaded());
  });

  it('should dispatch reloadUploads action', () => {
    uploadsFacade.reloadUploads();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.reloadUploads());
  });

  it('should dispatch resetReloadUploads action', () => {
    uploadsFacade.resetReloadUploads();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.resetReloadUploads());
  });

  it('should dispatch clearUploads action', () => {
    uploadsFacade.clearUploads();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.clearUploads());
  });

  it('should dispatch pause action', () => {
    const fileUploadId = 1;
    const fileName = 'test';
    uploadsFacade.pause(fileUploadId, fileName);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.pause({ fileUploadId, fileName }));
  });

  it('should dispatch resume action', () => {
    const fileUploadId = 1;
    uploadsFacade.resume(fileUploadId);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.resume({ fileUploadId }));
  });

  it('should dispatch cancel action', () => {
    const fileUploadId = 1;
    const fileName = 'test';
    uploadsFacade.cancel(fileUploadId, fileName);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.cancel({ fileUploadId, fileName }));
  });
});
