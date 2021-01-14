import { wbsQuery } from './wbs.selectors';
import { WbsFacade } from './wbs.facade';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { WbsPartialState, WbsState } from './wbs.reducer';
import { EMPTY, of } from 'rxjs';
import { WbsReferenceData } from '../models/wbsReferenceData';

describe('WbsFacade', () => {
  const initialState: WbsState = {
    customerHasWbsForest: false,
    wbsReferenceDataList: null
  };

  let store: MockStore<WbsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [WbsFacade, provideMockStore({ initialState })]
    });

    store = TestBed.inject(Store) as MockStore<WbsPartialState>;
  });

  it('should be created', () => {
    const subject = TestBed.inject(WbsFacade);
    expect(subject).toBeTruthy();
  });

  it('getReferenceDataEntry should return WbsReferenceData by treeName', () => {
    const subject = TestBed.inject(WbsFacade);

    const treeName = 'Wbs test tree';
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === wbsQuery.getReferenceDataEntry) {
        return of(<WbsReferenceData>{ treeName: treeName });
      }
      return EMPTY;
    });

    const emits = [];
    subject.getReferenceDataEntry(treeName).subscribe(data => emits.push(data));
    expect(emits).not.toBeNull();
  });
});
