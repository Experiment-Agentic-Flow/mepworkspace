import { TestBed } from '@angular/core/testing';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store, StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { GraphicalTakeoffFacade } from './graphical-takeoff.facade';

let actions$: ReplaySubject<any>;

describe('ItemManagerFacade', () => {
  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [GraphicalTakeoffFacade, provideMockStore(), provideMockActions(() => actions$)],
    });
  });

  describe('updateAnnotationGroup', () => {
    it('should dispatch an action to update annotations', () => {
      const annotations = <AnnotationGroup>{ id: '1', annotations: [<Annotation>{ id: '123', type: 'circle' }] };

      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(GraphicalTakeoffFacade);
      subject.updateAnnotationGroup(annotations, 12.34);
      expect(dispatchSpy.mock.calls[0][0]).toEqual(
        GraphicalTakeoffActions.updateAnnotationGroup({ annotationGroup: annotations, quantity: 12.34 })
      );
    });
  });

  describe('updateLineItemAnnotationGroup', () => {
    it('should dispatch an action to update annotations', () => {
      const annotations = <AnnotationGroup>{ id: '1', annotations: [<Annotation>{ id: '123', type: 'circle' }] };

      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(GraphicalTakeoffFacade);
      subject.updateLineItemAnnotationGroup(annotations, 12.34, 56.78);
      expect(dispatchSpy.mock.calls[0][0]).toEqual(
        GraphicalTakeoffActions.updateLineItemAnnotationGroup({
          annotationGroup: annotations,
          count: 12.34,
          length: 56.78,
        })
      );
    });
  });

  describe('updateLineItemByChangingAnnotationGroup', () => {
    it('should dispatch an action that updates or deletes line item after annotation is changed or deleted', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(GraphicalTakeoffFacade);

      const annotationDetails = {
        annotationGroup: <any>{},
        countedCount: 5,
        countedLength: 2,
      };

      subject.updateLineItemByChangingAnnotationGroup(['id1', 'id2'], annotationDetails);

      expect(dispatchSpy.mock.calls[0][0]).toEqual(
        GraphicalTakeoffActions.updateLineItemByChangingAnnotationGroup({
          itemIds: ['id1', 'id2'],
          annotationDetails: annotationDetails,
        })
      );
    });
  });

  describe('deleteTakeoff', () => {
    it('should dispatch an action to delete a takeoff', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(GraphicalTakeoffFacade);
      subject.deleteTakeoff('line-item-id', 'description');
      expect(dispatchSpy.mock.calls[0][0]).toEqual(
        GraphicalTakeoffActions.deleteTakeoff({ estimateLineItemId: 'line-item-id', itemDescription: 'description' })
      );
    });
  });

  describe('deleteLineItemsAndAnnotationGroup', () => {
    it('should dispatch an action that deletes line items and annotations', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(GraphicalTakeoffFacade);

      subject.deleteLineItemsByAnnotationGroup(['id1', 'id2'], 'id1');

      expect(dispatchSpy.mock.calls[0][0]).toEqual(
        GraphicalTakeoffActions.deleteLineItemsByAnnotationGroup({ itemIds: ['id1', 'id2'], fittingId: 'id1' })
      );
    });
  });

  describe('deleteLineItemsByAnnotations', () => {
    it('should dispatch an action that deletes line items by annotations', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(GraphicalTakeoffFacade);

      const annotationDetails = {
        annotationGroup: <any>{},
        countedCount: 5,
        countedLength: 2,
      };

      subject.deleteLineItemsByAnnotations(['id1', 'id2'], annotationDetails);

      expect(dispatchSpy.mock.calls[0][0]).toEqual(
        GraphicalTakeoffActions.deleteLineItemsByAnnotations({
          itemIds: ['id1', 'id2'],
          annotationDetails: annotationDetails,
        })
      );
    });
  });

  it('should dispatch an action that initialize state for saga takeoff', () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
    const subject = TestBed.inject(GraphicalTakeoffFacade);

    subject.initializeStateForCreateLineItemsAnnotation();

    expect(dispatchSpy).toHaveBeenCalledWith(GraphicalTakeoffActions.initializeStateForCreateLineItemsAnnotation());
  });
});
