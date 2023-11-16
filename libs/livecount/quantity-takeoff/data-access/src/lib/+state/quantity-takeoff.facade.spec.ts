import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { QuantityTakeoffFacade } from './quantity-takeoff.facade';
import * as QuantityTakeoffQuery from './quantity-takeoff.selectors';
import * as QuantityTakeoffAction from './quantity-takeoff.actions';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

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
      const expectedItemDetails = { id: '1', itemDescription: 'item 1', itemType: QuantityTakeoffItemType.other, estimateId: '1', origin: 'manual' };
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
    it('should dispatch action to activate quantity takeoff panel', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffFacade);
      subject.onAddQuantityTakeoffButtonClick();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffAction.activateQuantityTakeoffPanel());
    });
  });

  describe('commitSuccess', () => {
    it('should dispatch quantity takeoff commit success action', () => {
      const itemDetails = { id: '1', itemDescription: 'item 1', itemType: QuantityTakeoffItemType.other, estimateId: '1', origin: 'manual' };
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

  describe('quantityTakeoffStarted$', () => {
    it('should provide the quantity takeoff when panel is activated', () => {
      const quantityTakeoff = <any>{ count: 1, length: 2 };

      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffQuery.getQuantityTakeoff, quantityTakeoff);
      const subject = TestBed.inject(QuantityTakeoffFacade);
      const emits = [];

      subject.quantityTakeoffStarted$.subscribe((success) => emits.push(success));

      actions$.next(QuantityTakeoffAction.activateQuantityTakeoffPanel());

      expect(emits[0]).toEqual(quantityTakeoff);
    });
  });

  describe('quantityResolved', () => {
    it('should dispatch the action that quantity has been resolved', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffFacade);
      subject.quantityResolved('count');

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffAction.quantityResolved({ quantityName: 'count' }));
    });
  });

  describe('updateQuantityTakeoffCount', () => {
    it('should dispatch the action to update quantity takeoff count', () => {
      const quantity = { quantityTakeoffId: '1', value: 1, annotationId: '1' };
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffFacade);
      subject.updateQuantityTakeoffCount(quantity);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffAction.updateQuantityTakeoffCount({ quantity }));
    });
  });

  describe('updateQuantityTakeoffWidth', () => {
    it('should dispatch the action tp update quantity takeoff width', () => {
      const quantity = { quantityTakeoffId: '1', value: 2, annotationId: '2' };
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffFacade);
      subject.updateQuantityTakeoffWidth(quantity);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffAction.updateQuantityTakeoffWidth({ quantity }));
    });
  });

  describe('updateQuantityTakeoffHeight', () => {
    it('should dispatch the action tp update quantity takeoff height', () => {
      const quantity = { quantityTakeoffId: '1', value: 3, annotationId: '3' };
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffFacade);
      subject.updateQuantityTakeoffHeight(quantity);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffAction.updateQuantityTakeoffHeight({ quantity }));
    });
  });

  describe('updateQuantityTakeoffPerimeter', () => {
    it('should dispatch the action tp update quantity takeoff height', () => {
      const quantity = { quantityTakeoffId: '1', value: 4, annotationId: '4' };
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffFacade);
      subject.updateQuantityTakeoffPerimeter(quantity);

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffAction.updateQuantityTakeoffPerimeter({ quantity }));
    });
  });

  describe('updateQuantityTakeoffElementSurfaceArea', () => {
    it('should dispatch the action tp update quantity takeoff height', () => {
      const quantity = { quantityTakeoffId: '1', value: 5, annotationId: '5' };
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffFacade);
      subject.updateQuantityTakeoffElementSurfaceArea(quantity);

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffAction.updateQuantityTakeoffElementSurfaceArea({ quantity })
      );
    });
  });
});
