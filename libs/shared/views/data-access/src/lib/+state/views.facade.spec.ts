import { TestBed } from '@angular/core/testing';
import { View } from '@hcworkspace/shared/views/model';
import {  Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';

import * as ViewsActions from './views.actions';
import { ViewsFacade } from './views.facade';
import { VIEWS_FEATURE_KEY, ViewsState, initialState, reducer } from './views.reducer';
import { viewsQuery } from './views.selectors';

interface TestSchema {
  views: ViewsState;
}

describe('ViewsFacade', () => {
  let facade: ViewsFacade;
  let store: MockStore<ViewsState>;
  let testViews: View[];
  
  beforeEach(() => {
    testViews = [
      { 
        id: 'view-1', 
        name: 'view-1',
        viewport: null,
        estimateJobId: 'estimate-1',
        companyId: 'company-1',
        creationDate: null,
        drawingId: 'drawing-1',
        userId: 'user-id',
        userName: 'user-name',
        linkedViewId: null,
        annotationGroupId: null
      },
      { 
        id: 'view-2', 
        name: 'view-2',
        viewport: null,
        estimateJobId: 'estimate-1',
        companyId: 'company-1',
        creationDate: null,
        drawingId: 'drawing-1',
        userId: 'user-id',
        userName: 'user-name',
        linkedViewId: null,
        annotationGroupId: null
      },
    ];

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ViewsFacade,
        provideMockStore(),
      ],
    });
    store = TestBed.inject(Store) as MockStore<ViewsState>;
  });

  it('allViews$ should return the views loaded', () => {
    const dummyViews: View[] = testViews;
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === viewsQuery.getAllViews) {
        return of(dummyViews); 
      }
      return EMPTY;
    });
    const facade = new ViewsFacade(store);
    let views = [];
    facade.allViews$.subscribe((receivedViews) => (views = receivedViews));
    expect(views).toEqual(dummyViews);
  });

  it('loaded$ should return the loaded value', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === viewsQuery.getViewsLoaded) {
        return of(true);
      }
      return EMPTY;
    });
    const facade = new ViewsFacade(store);
    let returnVal = false;
    facade.loaded$.subscribe((isLoaded) => (returnVal = isLoaded));
    expect(returnVal).toEqual(true);
  });

  it('loadViewsForEstimate should dispatch a LoadViews action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const facade = new ViewsFacade(store);

    facade.loadViewsForEstimate('estimate-1');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(ViewsActions.loadViews({estimateJobId: 'estimate-1'}));
  });

  it('createPinnedView should dispatch a CreatePinnedView action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const facade = new ViewsFacade(store);

    facade.createPinnedView(testViews[0]);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(ViewsActions.createPinnedView({view: testViews[0]}));
  });

  it('createLinkedView should dispatch a CreateLinkedView action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const facade = new ViewsFacade(store);

    facade.createLinkedView(testViews[0], testViews[1]);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(ViewsActions.createLinkedView({openingLink: testViews[0], closingLink: testViews[1]}));
  });

  it('deletePinnedView should dispatch a DeletePinnedView action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const facade = new ViewsFacade(store);

    facade.deletePinnedView(testViews[0]);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(ViewsActions.deletePinnedView({view: testViews[0]}));
  });
});
