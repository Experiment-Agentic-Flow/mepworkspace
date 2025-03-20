import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as QuantityTakeoffPanelAction from './quantity-takeoff-panel.actions';
import { QuantityTakeoffPanelFacade } from './quantity-takeoff-panel.facade';
import * as QuantityTakeoffPanelSelector from './quantity-takeoff-panel.selectors';

describe('QuantityTakeoffItemDetailsFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [QuantityTakeoffPanelFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('isQuantityTakeoffPanelOpen$', () => {
    it('should open takeoff panel', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffPanelSelector.getIsQuantityTakeoffPanelOpen, true);

      const subject = TestBed.inject(QuantityTakeoffPanelFacade);
      let isQuantityTakeoffPanelOpen;
      subject.isQuantityTakeoffPanelOpen$.subscribe(
        (takeoffPanelOpen) => (isQuantityTakeoffPanelOpen = takeoffPanelOpen)
      );

      expect(isQuantityTakeoffPanelOpen).toEqual(true);
    });
  });

  describe('quantityTakeoffPanelopened', () => {
    it('should dispatch the takeoff panel opened action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffPanelFacade);
      subject.quantityTakeoffPanelopened();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffPanelAction.quantityTakeoffPanelOpened());
    });
  });

  describe('quantityTakeoffPanelCommitted', () => {
    it('should dispatch the takeoff panel committed action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffPanelFacade);
      subject.quantityTakeoffPanelCommitted();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffPanelAction.quantityTakeoffPanelCommitted());
    });
  });

  describe('quantityTakeoffPanelCancelled', () => {
    it('should dispatch takeoff panel cancelled action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffPanelFacade);
      subject.quantityTakeoffPanelCancelled();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffPanelAction.quantityTakeoffPanelCancelled());
    });
  });

  describe('quantityTakeoffPanelClosed', () => {
    it('should dispatch takeoff panel closed action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffPanelFacade);
      subject.quantityTakeoffPanelClosed();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffPanelAction.quantityTakeoffPanelClosed());
    });
  });

  describe('quantityTakeoffPanelDestroyed', () => {
    it('should dispatch takeoff panel destroyed action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffPanelFacade);
      subject.quantityTakeoffPanelDestroyed();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffPanelAction.quantityTakeoffPanelDestroyed());
    });
  });
});
