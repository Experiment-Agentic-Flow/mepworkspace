import { TestBed } from '@angular/core/testing';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { EstimateLineItem } from '../models/estimate-line-item';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import * as EstimateTakeoffSelectors from './estimate-takeoff.selectors';
import { EMPTY, of } from 'rxjs';

describe('EstimateTakeoffFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [EstimateTakeoffFacade, provideMockStore()]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(EstimateTakeoffFacade);
    expect(subject).toBeTruthy();
  });

  it('addItem() should dispatch an addItem() action to add a new estimateLineItem', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const estimateItem: EstimateLineItem = <any>{};
    subject.addItem(estimateItem);

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.addItem({ estimateLineItem: estimateItem }));
  });

  it('activated$ should return true if estimateTakeoff has been activated', () => {
    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'select').and.callFake(selector => {
      if (selector === EstimateTakeoffSelectors.getEstimateTakeoffActivated) {
        return of(true);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(EstimateTakeoffFacade);

    const emits = [];
    subject.activated$.subscribe(result => emits.push(result));

    expect(emits[0]).toBeTruthy();
  });
});
