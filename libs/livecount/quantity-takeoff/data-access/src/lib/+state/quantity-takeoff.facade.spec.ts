import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { QuantityTakeoffFacade } from './quantity-takeoff.facade';
import * as QuantityTakeoffQuery from './quantity-takeoff.selectors';
import * as QuantityTakeoffAction from './quantity-takeoff.actions';
import { OriginType, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('QuantityTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [QuantityTakeoffFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('quantityTakeoffItem$', () => {
    it('should provide the quantity takeoff item in state', () => {
      const expectedItemDetails = { id: '1', itemDescription: 'item 1', itemType: QuantityTakeoffItemType.other, estimateId: '1', origin: OriginType.manual };
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffQuery.getQuantityTakeoff, expectedItemDetails);

      const subject = TestBed.inject(QuantityTakeoffFacade);
      let actualItemDetails;
      subject.quantityTakeoffItem$.subscribe((itemDetails) => (actualItemDetails = itemDetails));

      expect(actualItemDetails).toEqual(expectedItemDetails);
    });
  });

  describe('cancelQuantityTakeoff', () => {
    it('should cancel the takeoff', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffFacade);
      subject.cancelQuantityTakeoff();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffAction.cancelQuantityTakeoff());
    });
  });

  describe('commitQuantityTakeoff', () => {
    it('should dispatch the itemType updated action containing the item type', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffFacade);
      subject.commitQuantityTakeoff();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffAction.commitQuantityTakeoff());
    });

  });

  describe('onAddQuantityTakeoffButtonClick', () => {
    it('should dispatch action to activate quantity takeoff panel', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffFacade);
      subject.onAddQuantityTakeoffButtonClick();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffAction.activateQuantityTakeoffPanel());
    });
  });

  describe('commitSuccess', () => {
    it('should dispatch quantity takeoff commit success action', () => {
      const itemDetails = { id: '1', itemDescription: 'item 1', itemType: QuantityTakeoffItemType.other, estimateId: '1', origin: OriginType.manual };
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffQuery.getQuantityTakeoff, itemDetails);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffFacade);
      subject.commitSuccess(itemDetails);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffAction.quantityTakeoffCommitSuccess({payload: itemDetails}));
    });
  });

  describe('quantityTakeoffPanelOpened$', () => {
    it('should provide the quantity takeoff panel state', () => {
      const isOpened = true;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffQuery.getPanelState, isOpened);

      const subject = TestBed.inject(QuantityTakeoffFacade);
      let panelState;
      subject.quantityTakeoffPanelOpened$.subscribe((isOpen) => (panelState = isOpen));

      expect(panelState).toEqual(isOpened);
    });
  });

  describe('quantityTakeoffStarted$', () => {
  it('should emit the boolean value from the set3DView action', () => {
    const subject = TestBed.inject(QuantityTakeoffFacade);
    const emits = [];

    subject.quantityTakeoffStarted$.subscribe((is3DVisible) => emits.push(is3DVisible));

    // Dispatch the set3DView action with value: false
    actions$.next({ type: '[Quantity Takeoff Manager] Set 3D View', value: false });

    expect(emits[0]).toBe(false);

    // Dispatch another set3DView action with value: true
    actions$.next({ type: '[Quantity Takeoff Manager] Set 3D View', value: true });

    expect(emits[1]).toBe(true);
  });
});

  describe('quantityResolved', () => {
    it('should dispatch the action that quantity has been resolved', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffFacade);
      subject.quantityResolved('count');

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffAction.quantityResolved({ quantityName: 'count' }));
    });
  });

  describe('updateTakeoffQuantitiesInfo', () => {
    it('should dispatch the action to update Takeoff Quantities Info', () => {
      let quantity = { quantityTakeoffId: '1', value: 1, annotationId: '1' };
      let storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      let subject = TestBed.inject(QuantityTakeoffFacade);
      subject.updateTakeoffQuantity("count", quantity);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffAction.updateTakeoffQuantity({quantityName: "count", quantity }));

      quantity = { quantityTakeoffId: '1', value: 2, annotationId: '2' };
      storeMock = TestBed.inject(MockStore);

      subject = TestBed.inject(QuantityTakeoffFacade);
      subject.updateTakeoffQuantity("length", quantity);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffAction.updateTakeoffQuantity({quantityName: "length", quantity }));
    });
  });
});
