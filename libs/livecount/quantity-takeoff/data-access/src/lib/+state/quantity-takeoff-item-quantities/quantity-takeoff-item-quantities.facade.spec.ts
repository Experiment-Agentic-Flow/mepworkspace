import { TestBed } from '@angular/core/testing';
import { QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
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

  describe('quantityValueUpdated', () => {
    it('should update perimeter', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      subject.quantityValueUpdated('count', { quantityTakeoffId: '1', value: 1 });

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffItemQuantitiesAction.quantityValueUpdated({
          quantity: 'count',
          value: { quantityTakeoffId: '1', value: 1 },
        })
      );
    });
  });

  describe('clearState', () => {
    it('should clear quatities state', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      subject.clearState();

      expect(dispatchSpy).toHaveBeenCalledWith(QuantityTakeoffItemQuantitiesAction.clearState());
    });
  });

  describe('setActiveQuantity', () => {
    it('should set active quantity', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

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
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      subject.resetQuantityValueByAnnotationId('1');

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffItemQuantitiesAction.resetQuantityValueByAnnotationId({ annotationId: '1' })
      );
    });
  });

  describe('quantityValueCleared', () => {
    it('should update on quantity Value Cleared', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      subject.quantityValueCleared('count');

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffItemQuantitiesAction.quantityValueCleared({
          quantityName: 'count',
        })
      );
    });
  });

  describe('annotationGroups$', () => {
    it('should get annotation groups', () => {
      const expectedAnnotationGroups = <any>[{ id: '1', name: 'test', annotations: [] }];
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(QuantityTakeoffItemQuantitiesSelector.getAnnotationGroups, expectedAnnotationGroups);

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      let actualAnnotationGroups: AnnotationGroup[];
      subject.annotationGroups$.subscribe((annotationGroups) => (actualAnnotationGroups = annotationGroups));

      expect(actualAnnotationGroups).toEqual(expectedAnnotationGroups);
    });
  });

  describe('commitAnnotationGroup', () => {
    it('should commit annotation group', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      const annotationGroup = <any>{ id: '1', name: 'test', annotations: [] };

      subject.commitAnnotationGroup(annotationGroup);

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffItemQuantitiesAction.commitAnnotationGroup({
          annotationGroup,
        })
      );
    });
  });

  describe('removeCommittedAnnotationGroup', () => {
    it('should remove committed annotation group', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(QuantityTakeoffItemQuantitiesFacade);
      subject.removeCommittedAnnotationGroup('1');

      expect(dispatchSpy).toHaveBeenCalledWith(
        QuantityTakeoffItemQuantitiesAction.removeCommittedAnnotationGroup({ annotationGroupId: '1' })
      );
    });
  });
});
