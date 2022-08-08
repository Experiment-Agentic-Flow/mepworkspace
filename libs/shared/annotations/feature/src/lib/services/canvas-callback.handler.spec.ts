import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import { DeletePreventedCallbackData } from '@hcworkspace/shared/canvas-framework/util';
import { MockService } from 'ng-mocks';
import { CanvasCallbackHandler } from './canvas-callback.handler';

describe('CanvasCallbackHandler', () => {
  let canvasCallbackHandler: CanvasCallbackHandler;
  let annotationsFacade: AnnotationsFacade;
  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);

    TestBed.configureTestingModule({
      imports: [],
      providers: [{ provide: AnnotationsFacade, useValue: annotationsFacade }],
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
});
