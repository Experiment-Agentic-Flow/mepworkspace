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
    const fileName = 'test';
    uploadsFacade.uploadCSVFile(fileName);
    expect(store.dispatch).toHaveBeenCalledWith(UploadsActions.uploadCSVFile({ fileName }));
  });
});
