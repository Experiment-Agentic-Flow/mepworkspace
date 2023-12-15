import { TestBed } from '@angular/core/testing';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store, StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { GraphicalTakeoffFacade } from './graphical-takeoff.facade';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

let actions$: ReplaySubject<any>;

describe('ItemManagerFacade', () => {
  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [GraphicalTakeoffFacade, provideMockStore(), provideMockActions(() => actions$)],
    });
  });

  describe('updateScale', () => {
    it('should dispatch an action to update scale', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(GraphicalTakeoffFacade);
      subject.updateScale('drawing-id', 0.75);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(
        GraphicalTakeoffActions.updateScale({ drawingId: 'drawing-id', scaleMultiplierRatio: 0.75 })
      );
    });
  });

  describe('updateAnnotationGroup', () => {
    it('should dispatch an action to update annotations', () => {
      const annotations = <AnnotationGroup>{ id: '1', annotations: [<Annotation>{ id: '123', type: 'circle' }] };

      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(GraphicalTakeoffFacade);
      subject.updateAnnotationGroup(annotations, 12.34);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(
        GraphicalTakeoffActions.updateAnnotationGroup({ annotationGroup: annotations, quantity: 12.34 })
      );
    });
  });

  describe('updateLineItemAnnotationGroup', () => {
    it('should dispatch an action to update annotations', () => {
      const annotations = <AnnotationGroup>{ id: '1', annotations: [<Annotation>{ id: '123', type: 'circle' }] };

      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(GraphicalTakeoffFacade);
      subject.updateLineItemAnnotationGroup(annotations, 12.34, 56.78);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(
        GraphicalTakeoffActions.updateLineItemAnnotationGroup({
          annotationGroup: annotations,
          count: 12.34,
          length: 56.78,
        })
      );
    });
  });

  describe('deleteTakeoff', () => {
    it('should dispatch an action to delete a takeoff', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(GraphicalTakeoffFacade);
      subject.deleteTakeoff('line-item-id', 'description');
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(
        GraphicalTakeoffActions.deleteTakeoff({ estimateLineItemId: 'line-item-id', itemDescription: 'description' })
      );
    });
  });

  describe('deleteLineItemsAndAnnotationGroup', () => {
    it('should dispatch an action that deletes line items and annotations', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(GraphicalTakeoffFacade);

      subject.deleteLineItemsByAnnotationGroup(['id1', 'id2'], 'id1');

      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(
        GraphicalTakeoffActions.deleteLineItemsByAnnotationGroup({ itemIds: ['id1', 'id2'], fittingId: 'id1' })
      );
    });
  });

  describe('deleteLineItemsByAnnotations', () => {
    it('should dispatch an action that deletes line items by annotations', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(GraphicalTakeoffFacade);

      const annotationDetails = {
        annotationGroup: <any>{},
        countedCount: 5,
        countedLength: 2,
      };

      subject.deleteLineItemsByAnnotations(['id1', 'id2'], annotationDetails);

      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(
        GraphicalTakeoffActions.deleteLineItemsByAnnotations({
          itemIds: ['id1', 'id2'],
          annotationDetails: annotationDetails,
        })
      );
    });
  });

  it('should dispatch an action that initialize state for saga takeoff', () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = spyOn(storeStub, 'dispatch');
    const subject = TestBed.inject(GraphicalTakeoffFacade);

    subject.initializeStateForCreateLineItemsAnnotation();

    expect(dispatchSpy).toHaveBeenCalledWith(GraphicalTakeoffActions.initializeStateForCreateLineItemsAnnotation());
  });

  describe('showDrawingSnackbarInPrimaryDrawingWindow', () => {
    it('should dispatch an action that show drawing snackbar in primary drawing window', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(GraphicalTakeoffFacade);

      const takeoffTool = {
        id: 'manualCountTakeoff',
        executeImmediately: true,
        name: 'manualCountTakeoff',
        tool: {
          isAddition: false,
          groupId: '',
          takeoffId: null,
        },
        svgIcon: '',
        enabled: true,
        active: false,
      } as CanvasCommand;

      subject.showDrawingSnackbarInPrimaryDrawingWindow('id1', 'description', takeoffTool);

      expect(dispatchSpy).toHaveBeenCalledWith(
        GraphicalTakeoffActions.showDrawingSnackbarInPrimaryDrawingWindow({
          selectedLineItemId: 'id1',
          itemDescription: 'description',
          takeoffTool: takeoffTool,
        })
      );
    });
  });
  
  describe('startDrawingTakeoffInSplitWindow', () => {
    it('should dispatch an action to start drawing takeoff in split window', () => {
      const takeoffTool = <CanvasCommand>{ id: 'test-id' };
      const estimateLineItemId = 'test-id';

      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(GraphicalTakeoffFacade);

      subject.startDrawingTakeoffInSplitWindow(takeoffTool, estimateLineItemId);

      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(
        GraphicalTakeoffActions.startDrawingTakeoffInSplitWindow({
          takeoffTool: takeoffTool,
          estimateLineItemId: estimateLineItemId,
        })
      );
    });
  });
});
