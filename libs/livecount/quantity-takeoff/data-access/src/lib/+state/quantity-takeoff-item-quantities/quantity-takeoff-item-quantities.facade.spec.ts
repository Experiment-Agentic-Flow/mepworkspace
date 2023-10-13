import { TestBed } from '@angular/core/testing';
import { QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as QuantityTakeoffItemQuantitiesAction from './quantity-takeoff-item-quantities.actions';
import { QuantityTakeoffItemQuantitiesFacade } from './quantity-takeoff-item-quantities.facade';
import * as QuantityTakeoffItemQuantitiesSelector from './quantity-takeoff-item-quantities.selectors';

describe('QuantityTakeoffItemQuantitiesFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [QuantityTakeoffItemQuantitiesFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('takeoffItemQuantitiesCount$', () => {
    it('should provide the takeoff quantity Count in state', () => {
      const expectedResult = { quantityTakeoffId: '1', value: 1 };
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffItemQuantitiesSelector.getItemQuantitiesCount, {
        quantityTakeoffId: '1',
        value: 1,
      });

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      let actualResult;
      subject.takeoffItemQuantitiesCount$.subscribe((count) => (actualResult = count));

      expect(actualResult).toEqual(expectedResult);
    });
  });

  describe('takeoffItemQuantitiesElementSurfaceArea$', () => {
    it('should provide the takeoff quantity element surface area in state', () => {
      const expectedResult = { quantityTakeoffId: '1', value: 1 };
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffItemQuantitiesSelector.getItemQuantitiesElementSurfaceArea, {
        quantityTakeoffId: '1',
        value: 1,
      });

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      let actualResult;
      subject.takeoffItemQuantitiesElementSurfaceArea$.subscribe((sa) => (actualResult = sa));

      expect(actualResult).toEqual(expectedResult);
    });
  });

  describe('takeoffItemQuantitiesHeight$', () => {
    it('should provide the takeoff quantity height in state', () => {
      const expectedResult = { quantityTakeoffId: '1', value: 1 };
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffItemQuantitiesSelector.getItemQuantitiesHeight, {
        quantityTakeoffId: '1',
        value: 1,
      });

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      let actualResult;
      subject.takeoffItemQuantitiesHeight$.subscribe((height) => (actualResult = height));

      expect(actualResult).toEqual(expectedResult);
    });
  });

  describe('takeoffItemQuantitiesPerimeter$', () => {
    it('should provide the takeoff quantity perimeter in state', () => {
      const expectedResult = { quantityTakeoffId: '1', value: 1 };
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffItemQuantitiesSelector.getItemQuantitiesPerimeter, {
        quantityTakeoffId: '1',
        value: 1,
      });

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      let actualResult;
      subject.takeoffItemQuantitiesPerimeter$.subscribe((p) => (actualResult = p));

      expect(actualResult).toEqual(expectedResult);
    });
  });

  describe('takeoffItemQuantitiesWidth$', () => {
    it('should provide the takeoff quantity width in state', () => {
      const expectedResult = { quantityTakeoffId: '1', value: 1 };
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffItemQuantitiesSelector.getItemQuantitiesWidth, {
        quantityTakeoffId: '1',
        value: 1,
      });

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      let actualResult;
      subject.takeoffItemQuantitiesWidth$.subscribe((w) => (actualResult = w));

      expect(actualResult).toEqual(expectedResult);
    });
  });

  describe('countUpdated', () => {
    it('should update count', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      subject.countUpdated({ quantityTakeoffId: '1', value: 1 });

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffItemQuantitiesAction.quantityTakeoffItemCountUpdated({
          value: { quantityTakeoffId: '1', value: 1 },
        })
      );
    });
  });

  describe('widthUpdated', () => {
    it('should update width', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      subject.widthUpdated({ quantityTakeoffId: '1', value: 1 });

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffItemQuantitiesAction.quantityTakeoffItemWidthUpdated({
          value: { quantityTakeoffId: '1', value: 1 },
        })
      );
    });
  });

  describe('elementSurfaceAreaUpdated', () => {
    it('should update element surface area', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      subject.elementSurfaceAreaUpdated({ quantityTakeoffId: '1', value: 1 });

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffItemQuantitiesAction.quantityTakeoffItemElementSurfaceAreaUpdated({
          value: { quantityTakeoffId: '1', value: 1 },
        })
      );
    });
  });

  describe('heightUpdated', () => {
    it('should update height', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      subject.heightUpdated({ quantityTakeoffId: '1', value: 1 });

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffItemQuantitiesAction.quantityTakeoffItemHeightUpdated({
          value: { quantityTakeoffId: '1', value: 1 },
        })
      );
    });
  });

  describe('perimeterUpdated', () => {
    it('should update perimeter', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      subject.perimeterUpdated({ quantityTakeoffId: '1', value: 1 });

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffItemQuantitiesAction.quantityTakeoffItemPerimeterUpdated({
          value: { quantityTakeoffId: '1', value: 1 },
        })
      );
    });
  });

  describe('clearState', () => {
    it('should clear quatities state', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      subject.clearState();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffItemQuantitiesAction.clearState());
    });
  });

  describe('setActiveQuantity', () => {
    it('should set active quantity', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      subject.setActiveQuantity('count', QuantityAnnotationType.count);

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffItemQuantitiesAction.setActiveQuantity({
          quantity: { name: 'count', annotationType: QuantityAnnotationType.count },
        })
      );
    });
  });

  describe('resetQuantityValueByAnnotationId', () => {
    it('should reset quantity value by annotation id', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      subject.resetQuantityValueByAnnotationId('1');

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffItemQuantitiesAction.resetQuantityValueByAnnotationId({ annotationId: '1' })
      );
    });
  });
});
