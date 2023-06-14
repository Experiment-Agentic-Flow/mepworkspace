import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { QuantityTakeoffFacade } from './quantity-takeoff.facade';
import * as QuantityTakeoffQuery from './quantity-takeoff.selectors';
import * as QuantityTakeoffAction from './quantity-takeoff.actions';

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
      const expectedItemDetails = { id: '1', itemDescription: 'item 1', itemType: 1, estimateId: '1' };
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
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffFacade);
      subject.cancelQuantityTakeoff();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffAction.cancelQuantityTakeoff());
    });
  });

  describe('commitQuantityTakeoff', () => {
    it('should dispatch the itemType updated action containing the item type', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffFacade);
      subject.commitQuantityTakeoff();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffAction.commitQuantityTakeoff());
    });

  });

  describe('onAddQuantityTakeoffButtonClick', () => {
    it('should dispatch action to set item decsription unique error', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffFacade);
      subject.onAddQuantityTakeoffButtonClick();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffAction.activateQuantityTakeoffPanel());
    });
  });

  describe('commitSuccess', () => {
    it('should dispatch action to set item decsription unique error', () => {
      const itemDetails = { id: '1', itemDescription: 'item 1', itemType: 1, estimateId: '1' };
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffQuery.getQuantityTakeoff, itemDetails);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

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

});
