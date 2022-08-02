import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationObjectInfo, AnnotationSerializer } from '@hcworkspace/shared/annotations/util';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import { DeletePreventedCallbackData } from '@hcworkspace/shared/canvas-framework/util';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { MockService } from 'ng-mocks';
import { CanvasCallbackHandler, DataHandlerOptions } from './canvas-callback.handler';
import { DrawingFiltersService } from './drawing-filters.service';
import { StateService } from '../application-services/state.service';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { EMPTY, Subject, of } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { SubJob } from '@hcworkspace/shared/estimates/model';

fdescribe('CanvasCallbackHandler', () => {
  let canvasCallbackHandler: CanvasCallbackHandler;
  let annotationsFacade: AnnotationsFacade;
  let annotationSerializer: AnnotationSerializer;
  let annotationObjectInfo: AnnotationObjectInfo;
  let drawingFiltersService: DrawingFiltersService;
  let estimateFacade: EstimatesFacade;
  let stateService: StateService;
  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);
    annotationsFacade.annotationGroups$ = new Subject<AnnotationGroup[]>();

    annotationSerializer = MockService(AnnotationSerializer);
    spyOnAllFunctions(annotationSerializer);

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    drawingFiltersService = MockService(DrawingFiltersService);
    spyOnAllFunctions(drawingFiltersService);

    estimateFacade = MockService(EstimatesFacade);
    spyOnAllFunctions(estimateFacade);
    estimateFacade.selectedSubJob$ = new Subject<SubJob>();

    stateService = MockService(StateService);
    spyOnAllFunctions(stateService);
    stateService.selectedDrawing$ = new Subject<Drawing>();
    stateService.selectedEstimateId$ = new Subject<string>();

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AnnotationSerializer, useValue: annotationSerializer },
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: DrawingFiltersService, useValue: drawingFiltersService },
        { provide: EstimatesFacade, useValue: estimateFacade },
        { provide: StateService, useValue: stateService },
      ],
    });
    canvasCallbackHandler = TestBed.inject(CanvasCallbackHandler);
  });

  describe('handleNotifyCallback', () => {
    describe('on deleteAnnotationCallBack', () => {
      it('should delete group by id if NOT linked', () => {
        const event = {
          name: CANVAS_CALLBACK_NAME.deleteAnnotationCallBack,
          data: { takeoffId: null, groupId: 'test-groupId' },
        };

        canvasCallbackHandler.handleNotifyCallback(event, {});

        expect(annotationsFacade.deleteAnnotationGroupById).toHaveBeenCalledWith('test-groupId');
      });

      it('should delete via callback if linked', () => {
        const event = {
          name: CANVAS_CALLBACK_NAME.deleteAnnotationCallBack,
          data: { takeoffId: 'test-takeoffId', groupId: 'test-groupId' },
        };

        const deleteLinkedAnnotationGroupCallback = jasmine.createSpy('deleteLinkedAnnotationGroupCallback');
        canvasCallbackHandler.handleNotifyCallback(event, {
          deleteLinkedAnnotationGroupCallback,
        });

        expect(deleteLinkedAnnotationGroupCallback).toHaveBeenCalledWith({
          takeoffId: 'test-takeoffId',
          groupId: 'test-groupId',
        });
      });
    });

    describe('on deletePreventedCallBack', () => {
      describe('if object is NOT linked', () => {
        const reasonsToStillDelete: DeletePreventedCallbackData['reason'][] = [
          'cannotDeleteAnyMoreIndividualPoints',
          'cannotDeleteLastLinkedPoint',
          'cannotDeleteLine',
        ];
        reasonsToStillDelete.forEach((reason) =>
          it(`should still delete if the reason is "${reason}"`, () => {
            const data: DeletePreventedCallbackData = {
              object: { groupId: 'test-group-id' },
              reason,
            };

            canvasCallbackHandler.handleNotifyCallback(
              { name: CANVAS_CALLBACK_NAME.deletePreventedCallBack, data },
              {}
            );

            expect(annotationsFacade.deleteAnnotationGroupById).toHaveBeenCalledWith('test-group-id');
          })
        );

        it('should NOT delete if the reason is "$cannotDeleteMultiDrawingLink", but use the callback instead', () => {
          const data: DeletePreventedCallbackData = {
            object: { groupId: 'test-group-id' },
            reason: 'cannotDeleteMultiDrawingLink',
          };

          const cannotDeleteMultiDrawingLinkCallback = jasmine.createSpy('cannotDeleteMultiDrawingLinkCallback');
          canvasCallbackHandler.handleNotifyCallback(
            { name: CANVAS_CALLBACK_NAME.deletePreventedCallBack, data },
            {
              cannotDeleteMultiDrawingLinkCallback,
            }
          );

          expect(annotationsFacade.deleteAnnotationGroupById).not.toHaveBeenCalled();
          expect(cannotDeleteMultiDrawingLinkCallback).toHaveBeenCalled();
        });
      });

      describe('if the object IS linked', () => {
        const reasonsToStillDelete: DeletePreventedCallbackData['reason'][] = [
          'cannotDeleteAnyMoreIndividualPoints',
          'cannotDeleteLastLinkedPoint',
          'cannotDeleteLine',
        ];
        reasonsToStillDelete.forEach((reason) =>
          it(`should NOT delete if the reason is "${reason}", but use the callback instead`, () => {
            const data: DeletePreventedCallbackData = {
              object: { takeoffId: 'test-takeoffId', groupId: 'test-group-id' },
              reason,
            };

            const deleteLinkedAnnotationGroupCallback = jasmine.createSpy('deleteLinkedAnnotationGroupCallback');
            canvasCallbackHandler.handleNotifyCallback(
              { name: CANVAS_CALLBACK_NAME.deletePreventedCallBack, data },
              { deleteLinkedAnnotationGroupCallback }
            );

            expect(annotationsFacade.deleteAnnotationGroupById).not.toHaveBeenCalled();
            expect(deleteLinkedAnnotationGroupCallback).toHaveBeenCalledWith({
              takeoffId: 'test-takeoffId',
              groupId: 'test-group-id',
            });
          })
        );

        it('should NOT delete if the reason is "$cannotDeleteMultiDrawingLink", but use the callback instead', () => {
          const data: DeletePreventedCallbackData = {
            object: { takeoffId: 'test-takeoffId', groupId: 'test-group-id' },
            reason: 'cannotDeleteMultiDrawingLink',
          };

          const cannotDeleteMultiDrawingLinkCallback = jasmine.createSpy('cannotDeleteMultiDrawingLinkCallback');
          canvasCallbackHandler.handleNotifyCallback(
            { name: CANVAS_CALLBACK_NAME.deletePreventedCallBack, data },
            {
              cannotDeleteMultiDrawingLinkCallback,
            }
          );

          expect(annotationsFacade.deleteAnnotationGroupById).not.toHaveBeenCalled();
          expect(cannotDeleteMultiDrawingLinkCallback).toHaveBeenCalled();
        });
      });
    });
  });

  describe('handleDataCallback', () => {
    let saveNewIsometricCallback;
    let saveAnnotationGroupsCallBack;
    let updateLinkedAnnotationsCallback;
    let endRunCallBack;
    let dataHandlerOptions: DataHandlerOptions;
    beforeEach(() => {
      saveNewIsometricCallback = jasmine.createSpy('saveNewIsometricCallback');
      saveAnnotationGroupsCallBack = jasmine.createSpy('saveAnnotationGroupsCallBack');
      updateLinkedAnnotationsCallback = jasmine.createSpy('updateLinkedAnnotationsCallback');
      endRunCallBack = jasmine.createSpy('endRunCallBack');

      dataHandlerOptions = {
        saveNewIsometricCallback,
        saveAnnotationGroupsCallBack,
        updateLinkedAnnotationsCallback,
        endRunCallBack,
      };
    });

    it('should do nothing if invalid event action', () => {
      const fakeEvent = { action: null };

      canvasCallbackHandler.handleDataCallback(fakeEvent, dataHandlerOptions);

      expect(saveNewIsometricCallback).not.toHaveBeenCalled();
      expect(endRunCallBack).not.toHaveBeenCalled();
      expect(updateLinkedAnnotationsCallback).not.toHaveBeenCalled();
      expect(saveAnnotationGroupsCallBack).not.toHaveBeenCalled();

      expect(annotationsFacade.saveNonTakeoffAnnotations).not.toHaveBeenCalled();
      expect(annotationsFacade.splitSaveAnnotationGroups).not.toHaveBeenCalled();
      expect(annotationsFacade.mergeSaveAnnotationGroups).not.toHaveBeenCalled();
      expect(annotationsFacade.saveAnnotationGroups).not.toHaveBeenCalled();
    });

    describe('on "save" action', () => {});
  });

  describe('saveAnnotationObjects', () => {
    let saveAnnotationGroupsCallBack;
    let updateLinkedAnnotationsCallback;
    let endRunCallBack;
    let dataHandlerOptions: DataHandlerOptions;
    beforeEach(() => {
      saveAnnotationGroupsCallBack = jasmine.createSpy('saveAnnotationGroupsCallBack');
      updateLinkedAnnotationsCallback = jasmine.createSpy('updateLinkedAnnotationsCallback');
      endRunCallBack = jasmine.createSpy('endRunCallBack');

      dataHandlerOptions = {
        saveAnnotationGroupsCallBack,
        updateLinkedAnnotationsCallback,
        endRunCallBack,
      };
    });

    it('should do nothing if there are no annotation objects passed in', () => {
      const options = { runEnded: false, isNew: false };
      const groupCount = { countedLength: 5, countedCount: 20 };
      //  (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([]);

      canvasCallbackHandler.saveAnnotationObjects([], groupCount, options, [], dataHandlerOptions);

      expect(endRunCallBack).not.toHaveBeenCalled();
      expect(updateLinkedAnnotationsCallback).not.toHaveBeenCalled();
      expect(annotationsFacade.saveNonTakeoffAnnotations).not.toHaveBeenCalled();
    });

    describe('if annotations are unlinked', () => {
      let takeoffId: string;

      beforeEach(() => {
        takeoffId = null;
      });

      it(`should use a new annotation group when creating non-takeoff annotations`, () => {
        const mockObject = {
          groupType: 'shapeName',
          groupId: 'a1',
          id: 'foo42',
          takeoffId,
          multiPageId: null,
        } as Annotation;
        const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }] as (Annotation & { rawShape: string })[];
        (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
          annotations: mockCanvasObjects,
        });
        (stateService.selectedEstimateId$ as Subject<string>).next('b2');
        (stateService.selectedDrawing$ as Subject<Drawing>).next({ id: 'c3' } as Drawing);
        (annotationsFacade.annotationGroups$ as Subject<AnnotationGroup[]>).next([]);
        (estimateFacade.selectedSubJob$ as Subject<SubJob>).next(null);

        const options = { runEnded: false, isNew: false };
        const groupCount = { countedLength: 5, countedCount: 20 };

        canvasCallbackHandler.saveAnnotationObjects(mockCanvasObjects, groupCount, options, [], dataHandlerOptions);

        expect(annotationsFacade.saveNonTakeoffAnnotations).toHaveBeenCalledWith({
          id: 'a1',
          drawingId: 'c3',
          estimateId: 'b2',
          estimateLineItemId: null,
          annotations: mockCanvasObjects,
          multiPageId: null,
          subJobId: undefined,
          totalIsoLength: null,
        });
        expect(annotationSerializer.groupObjects).toHaveBeenCalledWith(mockCanvasObjects);
      });
    });
  });
});
