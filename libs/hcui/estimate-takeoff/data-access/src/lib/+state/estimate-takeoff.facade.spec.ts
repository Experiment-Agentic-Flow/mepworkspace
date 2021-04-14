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

  it('setSelectedEstimateLineItemMeasureType() should dispatch a setSelectedEstimateLineItemMeasureType() action to set the measureType in state so that it can be displayed in the slider', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const mockMeasureType = 'length';
    subject.setSelectedEstimateLineItemMeasureType(mockMeasureType);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.setSelectedEstimateLineItemMeasureType({ measureType: mockMeasureType })
    );
  });

  it('clearSelectedEstimateLineItem() should dispatch a clearSelectedEstimateLineItem() action to clear the currently displayed item in the slider', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    subject.clearSelectedEstimateLineItem();

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.clearSelectedEstimateLineItem());
  });

  it('createEstimateLineItem() should dispatch a createEstimateLineItem() action to create the EstimateLineItem', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const estimateItem: EstimateLineItem = <any>{};
    subject.createEstimateLineItem(estimateItem);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.createEstimateLineItem({ item: estimateItem })
    );
  });

  it('updateEstimateLineItemQuantity() should dispatch a updateEstimateLineItemQuantity() action to update the EstimateLineItem', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const estimateItem: EstimateLineItem = <any>{};
    subject.updateEstimateLineItemQuantity("123456", 194.34);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.updateEstimateLineItemQuantity({ itemId: "123456", quantity: 194.34 })
    );
  });

  it('deleteEstimateLineItem() should dispatch a deleteEstimateLineItem() action to update the EstimateLineItem', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const estimateItem: EstimateLineItem = <any>{};
    subject.deleteEstimateLineItem("123456");

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.deleteEstimateLineItem({ itemId: "123456" })
    );
  });

  it('isEstimateItemCreated$ should return true if estimateLineItem has been created', () => {
    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'select').and.callFake((selector) => {
      if (selector === EstimateTakeoffSelectors.getIsEstimateItemCreated) {
        return of(true);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(EstimateTakeoffFacade);

    const emits = [];
    subject.isEstimateItemCreated$.subscribe((result) => emits.push(result));

    expect(emits[0]).toBeTruthy();
  });

  it('isEstimateItemQuantityUpdated$ should return true if estimateLineItem has been updated', () => {
    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'select').and.callFake((selector) => {
      if (selector === EstimateTakeoffSelectors.getIsEstimateItemQuantityUpdated) {
        return of(true);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(EstimateTakeoffFacade);

    const emits = [];
    subject.isEstimateItemQuantityUpdated$.subscribe((result) => emits.push(result));

    expect(emits[0]).toBeTruthy();
  });

  it('isEstimateItemError$ should return true if an error occurs', () => {
    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'select').and.callFake((selector) => {
      if (selector === EstimateTakeoffSelectors.getIsEstimateItemError) {
        return of(true);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(EstimateTakeoffFacade);

    const emits = [];
    subject.isEstimateItemError$.subscribe((result) => emits.push(result));

    expect(emits[0]).toBeTruthy();
  });

  it('takeoffQuantityChanged should dispatch an action with the quantity that was updated', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    subject.takeoffQuantityChanged(3);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.takeoffQuantityChanged({ quantity: 3 })
    );
  });
});
