import { TestBed } from '@angular/core/testing';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import * as EstimateTakeoffSelectors from './estimate-takeoff.selectors';
import { EMPTY, of } from 'rxjs';
import { estimateTakeoffQuery } from './estimate-takeoff.selectors';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';

describe('EstimateTakeoffFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [EstimateTakeoffFacade, provideMockStore()],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(EstimateTakeoffFacade);
    expect(subject).toBeTruthy();
  });

  describe('isAddTakeoffItemSliderOpened$', () => {
    it('should return the toggle status of the add takeoff slider', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === estimateTakeoffQuery.getIsAddTakeoffItemSliderOpened) {
          return of(true);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(EstimateTakeoffFacade);

      const emits = [];
      subject.isAddTakeoffItemSliderOpened$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(true);
    });
  });

  describe('toggleAddTakeoffItemSlider', () => {
    it('should dispatch an action to toggle the Add Takeoff Item Slider', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(EstimateTakeoffFacade);

      subject.toggleAddTakeoffItemSlider(true);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        EstimateTakeoffActions.toggleAddTakeoffItemSlider({ opened: true })
      );
    });
  });

  it('addEstimateLineItem() should dispatch an addEstimateLineItem() action to add a new estimateLineItem', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const estimateItem: EstimateLineItem = <any>{};
    subject.addEstimateLineItem(estimateItem);

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.addEstimateLineItem({ estimateLineItem: estimateItem }));
  });

  it('activated$ should return true if estimateTakeoff has been activated', () => {
    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'select').and.callFake((selector) => {
      if (selector === EstimateTakeoffSelectors.getEstimateTakeoffActivated) {
        return of(true);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(EstimateTakeoffFacade);

    const emits = [];
    subject.activated$.subscribe((result) => emits.push(result));

    expect(emits[0]).toBeTruthy();
  });

  it('isItemAdded$ should return true if an item has been added', () => {
    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'select').and.callFake((selector) => {
      if (selector === EstimateTakeoffSelectors.getIsItemAdded) {
        return of(true);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(EstimateTakeoffFacade);

    const emits = [];
    subject.isItemAdded$.subscribe((result) => emits.push(result));

    expect(emits[0]).toBeTruthy();
  });

  it('setSelectedEstimateLineItem() should dispatch a setSelectedEstimateLineItem() action to set a new estimateLineItem in state so that it can be displayed in the slider', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const estimateItem: EstimateLineItem = <any>{};
    subject.setSelectedEstimateLineItem(estimateItem);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.setSelectedEstimateLineItem({ item: estimateItem })
    );
  });

  it('resetSelectedEstimateLineItem() should dispatch a resetSelectedEstimateLineItem() action to clear the currently displayed item in the slider', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    subject.resetSelectedEstimateLineItem();

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.resetSelectedEstimateLineItem());
  });

  it('fetchLuckinsItemPrice() should dispatch a fetchLuckinsItemPrice() action to update the prince of the selected luckins item retrieved from search', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const estimateItem: EstimateLineItem = <any>{};
    subject.fetchLuckinsItemPrice(estimateItem);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.fetchLuckinsItemPrice({ item: estimateItem })
    );
  });
});
