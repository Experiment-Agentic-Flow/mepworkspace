import { wbsQuery } from './wbs.selectors';
import { WbsFacade } from './wbs.facade';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { WbsPartialState, WbsState } from './wbs.reducer';
import { EMPTY, of } from 'rxjs';
import * as WbsActions from './wbs.actions';

describe('WbsFacade', () => {
  const initialState: WbsState = {
    customerForest: undefined,
    wbsReferenceDataList: null,
    nodes: [],
    lastCreatedNode: null
  };

  let store: MockStore<WbsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [WbsFacade, provideMockStore({ initialState })],
    });

    store = TestBed.inject(Store) as MockStore<WbsPartialState>;
  });

  it('should be created', () => {
    const subject = TestBed.inject(WbsFacade);
    expect(subject).toBeTruthy();
  });

  it('getWbsByRegionIndustryName should return WbsReferenceData by region, industry and treeName', () => {
    const subject = TestBed.inject(WbsFacade);

    const treeName = 'Wbs test tree';
    const region = 'UK';
    const industry = 'Electrical';
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === wbsQuery.getWbsByRegionIndustryName) {
        return of(<any>{ treeName: treeName, region: region, industry: industry });
      }
      return EMPTY;
    });

    const emits = [];
    subject.getWbsReferenceData(region, industry, treeName).subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(<any>{ treeName: treeName, region: region, industry: industry });
  });

  it('prepareNodeCreation() should dispatch an prepareNodeCreation() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(WbsFacade);

    const newNode = 'Level 43';
    subject.prepareNodeCreation(newNode);

    expect(storeMock.dispatch).toHaveBeenCalledWith(WbsActions.prepareNodeCreation({ nodeName: newNode }));
  });
});
