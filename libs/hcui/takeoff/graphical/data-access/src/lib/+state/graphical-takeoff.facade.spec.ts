import { TestBed } from '@angular/core/testing';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import { AnnotationGroup, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store, StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { GraphicalTakeoffFacade } from './graphical-takeoff.facade';

let actions$: ReplaySubject<any>;

describe('GraphicalTakeoffFacade', () => {
  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [GraphicalTakeoffFacade, provideMockStore(), provideMockActions(() => actions$)],
    });
  });

  describe('selectors', () => {
    it('should expose saveAnnotationsSuccess$ observable', () => {
      const subject = TestBed.inject(GraphicalTakeoffFacade);
      expect(subject.saveAnnotationsSuccess$).toBeDefined();
    });

    it('should expose saveAnnotationsFailure$ observable', () => {
      const subject = TestBed.inject(GraphicalTakeoffFacade);
      expect(subject.saveAnnotationsFailure$).toBeDefined();
    });
  });

  describe('updateTakeoff', () => {
    it('should dispatch an action to update takeoff', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(GraphicalTakeoffFacade);

      const annotationGroup: AnnotationGroup = {
        id: 'test-group-id',
        annotations: [],
        drawingId: 'test-drawing-id',
        estimateId: 'test-estimate-id',
        estimateLineItemId: 'test-line-item-id',
        order: 1,
      } as AnnotationGroup;

      const updateTakeoffInformation: UpdateTakeoffSagaRequest = {
        estimateId: 'test-estimate-id',
        estimateLineItemQuantityUpdates: [
          {
            estimateLineItemId: 'test-line-item-id',
            length: 100,
            count: 100,
          },
        ],
        annotationGroups: [
          {
            annotationGroup: annotationGroup,
            crudOperation: CrudOperation.save,
          },
        ],
      } as UpdateTakeoffSagaRequest;

      subject.updateTakeoff(updateTakeoffInformation);

      expect(dispatchSpy.mock.calls[0][0]).toEqual(
        GraphicalTakeoffActions.updateTakeoff({
          updateTakeoffInformation,
        })
      );
    });
  });

  describe('initializeStateForCreateLineItemsAnnotation', () => {
    it('should dispatch an action that initialize state for saga takeoff', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(GraphicalTakeoffFacade);

      subject.initializeStateForCreateLineItemsAnnotation();

      expect(dispatchSpy).toHaveBeenCalledWith(GraphicalTakeoffActions.initializeStateForCreateLineItemsAnnotation());
    });
  });
});
