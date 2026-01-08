import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { QuickAddsAssistantUploadsFacade } from './uploads.facade';
import { UploadsPartialState } from './uploads.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import * as UploadsActions from './uploads.actions';

describe('QuickAddsAssistantUploadsFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<UploadsPartialState>;
  let facade: QuickAddsAssistantUploadsFacade;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [QuickAddsAssistantUploadsFacade, provideMockStore(), provideMockActions(() => actions$)],
    });
    facade = TestBed.inject(QuickAddsAssistantUploadsFacade);
    store = TestBed.inject(Store) as MockStore<UploadsPartialState>;
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('should dispatch uploadFile action', () => {
    const file = new File(['content'], 'test.txt', { type: 'text/plain' });
    facade.uploadFile(file);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.uploadFile({ file }));
  });

  it('should dispatch uploadResult action', () => {
    const files = [new File(['a'], 'a.txt'), new File(['b'], 'b.txt')];
    const isTrainingData = true;
    facade.uploadResult(files, isTrainingData);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.uploadResult({ files, isTrainingData }));
  });

  it('should dispatch loadFileUploads action', () => {
    facade.loadFileUploads(10, 2);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.loadFileUploads({ pageSize: 10, pageNumber: 2 }));
  });

  it('should dispatch loadResultUploads action', () => {
    facade.loadResultUploads(5, 1);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.loadResultUploads({ pageSize: 5, pageNumber: 1 }));
  });

  it('should dispatch clearFileUploaded action', () => {
    facade.clearFileUploaded();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.clearFileUploaded());
  });

  it('should dispatch reloadFileUploadsGrid action', () => {
    facade.reloadFileUploadsGrid();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.reloadFileUploadsGrid());
  });

  it('should dispatch resetReloadFileUploads action', () => {
    facade.resetReloadFileUploads();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.resetReloadFileUploads());
  });

  it('should dispatch clearFileUploads action', () => {
    facade.clearFileUploads();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.clearFileUploads());
  });

  it('should dispatch reloadResultUploadsGrid action', () => {
    facade.reloadResultUploadsGrid();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.reloadResultUploadsGrid());
  });

  it('should dispatch resetReloadResultUploads action', () => {
    facade.resetReloadResultUploads();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.resetReloadResultUploads());
  });

  it('should dispatch clearResultUploads action', () => {
    facade.clearResultUploads();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.clearResultUploads());
  });

  it('should dispatch pauseFileUpload action', () => {
    facade.pauseFileUpload(1, 'file.txt');
    expect(store.dispatch).toHaveBeenCalledWith(
      UploadsActions.pauseFileUpload({ fileUploadId: 1, fileName: 'file.txt' })
    );
  });

  it('should dispatch resumeFileUpload action', () => {
    facade.resumeFileUpload(2);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.resumeFileUpload({ fileUploadId: 2 }));
  });

  it('should dispatch cancelFileUpload action', () => {
    facade.cancelFileUpload(3, 'cancel.txt');
    expect(store.dispatch).toHaveBeenCalledWith(
      UploadsActions.cancelFileUpload({ fileUploadId: 3, fileName: 'cancel.txt' })
    );
  });

  it('should dispatch cancelResultUpload action', () => {
    facade.cancelResultUpload(4, 'result.txt');
    expect(store.dispatch).toHaveBeenCalledWith(
      UploadsActions.cancelResultUpload({ resultUploadId: 4, fileName: 'result.txt' })
    );
  });

  it('should dispatch selectResultUploads action', () => {
    const resultUploadIds = ['id1', 'id2', 'id3'];
    facade.selectResultUploads(resultUploadIds);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.selectedResultUploadIds({ resultUploadIds }));
  });

  it('should dispatch clearSelectedResultUploads action', () => {
    facade.clearSelectedResultUploads();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.clearSelectedResultUploads());
  });

  it('should dispatch generateAnalyticsReport action', () => {
    const resultUploadIds = ['id1', 'id2'];
    facade.generateAnalyticsReport(resultUploadIds);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.generateAnalyticsReport({ resultUploadIds }));
  });

  it('should dispatch clearAnalyticsReportDownloadUrl action', () => {
    facade.clearAnalyticsReportDownloadUrl();
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.clearAnalyticsReportDownloadUrl());
  });

  it('should dispatch deleteFromTrainingData action', () => {
    const reportId = 1;
    const reportName = 'test';
    facade.deleteFromTrainingData(reportId, reportName);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.deleteFromTrainingData({ reportId, reportName }));
  });
});
