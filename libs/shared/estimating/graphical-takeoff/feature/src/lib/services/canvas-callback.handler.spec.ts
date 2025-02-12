import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  ActionType,
  Annotation,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  CrudOperation,
  LinkedViewAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationSerializer,
  SerializedAnnotationObject,
} from '@hcworkspace/shared/estimating/annotations/util';
import { SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { DeletePreventedCallbackData } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CANVAS_CALLBACK_NAME, CanvasCallback } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MockService } from 'ng-mocks';
import { Subject, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { CanvasCallbackHandler } from './canvas-callback.handler';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('CanvasCallbackHandler', () => {
  let canvasCallbackHandler: CanvasCallbackHandler;
  let annotationsFacade: AnnotationsFacade;
  let annotationSerializer: AnnotationSerializer;
  let annotationObjectInfo: AnnotationObjectInfo;
  let stateService: StateService;

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade, {
      maxOrder$: of(3),
    });
    spyOnAllFunctions(annotationsFacade);
    annotationsFacade.annotationGroups$ = new Subject<AnnotationGroup[]>();

    annotationSerializer = MockService(AnnotationSerializer);
    spyOnAllFunctions(annotationSerializer);

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    stateService = MockService(StateService);
    spyOnAllFunctions(stateService);
    stateService.selectedEstimateId$ = new Subject<string>();
    stateService.selectedSubJob$ = new Subject<SubJob>();

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AnnotationSerializer, useValue: annotationSerializer },
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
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
        } as CanvasCallback;

        canvasCallbackHandler.handleNotifyCallback(event, {});

        expect(annotationsFacade.deleteAnnotationGroupById).toHaveBeenCalledWith('test-groupId');
      });

      it('should delete via callback if linked', () => {
        const event = {
          name: CANVAS_CALLBACK_NAME.deleteAnnotationCallBack,
          data: { takeoffId: 'test-takeoffId', groupId: 'test-groupId' },
        } as CanvasCallback;

        const deleteLinkedAnnotationGroupCallback = jest.fn();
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
              { name: CANVAS_CALLBACK_NAME.deletePreventedCallBack, data } as CanvasCallback,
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

          const cannotDeleteMultiDrawingLinkCallback = jest.fn();
          canvasCallbackHandler.handleNotifyCallback(
            { name: CANVAS_CALLBACK_NAME.deletePreventedCallBack, data } as CanvasCallback,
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

            const deleteLinkedAnnotationGroupCallback = jest.fn();
            canvasCallbackHandler.handleNotifyCallback(
              { name: CANVAS_CALLBACK_NAME.deletePreventedCallBack, data } as CanvasCallback,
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

          const cannotDeleteMultiDrawingLinkCallback = jest.fn();
          canvasCallbackHandler.handleNotifyCallback(
            { name: CANVAS_CALLBACK_NAME.deletePreventedCallBack, data } as CanvasCallback,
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
});
