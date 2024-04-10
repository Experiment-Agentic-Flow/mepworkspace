import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { NextTakeoff, SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { ActiveCanvasService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MultiPageRunInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MockService } from 'ng-mocks';
import { NEVER, Subject, of } from 'rxjs';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { NotificationsSender } from './notifications.sender';

describe('NotificationsSender', () => {
  let activeCanvasService: ActiveCanvasService;
  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let annotationsFacade: AnnotationsFacade;
  let drawingsFacade: DrawingsFacade;
  let notificationsSender: NotificationsSender;
  let detachedWindowService: DetachedWindowService;
  let graphicalTakeoffApi: SharedGraphicalTakeoffApi;

  beforeEach(() => {
    activeCanvasService = MockService(ActiveCanvasService);
    activeCanvasService.cancelRun$ = new Subject();
    spyOnAllFunctions(activeCanvasService);

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor);
    spyOnAllFunctions(annotationQuantityProcessor);

    annotationsFacade = MockService(AnnotationsFacade, {
      annotationGroups$: NEVER,
      selectionFromExternal$: of(false),
      selectedAnnotationGroup$: NEVER,
      annotationQtyOrLinkChanged$: NEVER,
    });
    spyOnAllFunctions(annotationsFacade);

    drawingsFacade = MockService(DrawingsFacade);
    drawingsFacade.selectedId$ = NEVER;
    spyOnAllFunctions(drawingsFacade);

    detachedWindowService = MockService(DetachedWindowService);
    spyOnAllFunctions(detachedWindowService);
    (detachedWindowService.isThisWindowDetached as jasmine.Spy).and.returnValue(false);

    graphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get nextTakeoff() {
        return undefined;
      },
      clearNextTakeoff: jasmine.createSpy('clearNextTakeoff'),
    });

    notificationsSender = TestBed.configureTestingModule({
      providers: [
        {
          provide: ActiveCanvasService,
          useValue: activeCanvasService,
        },
        {
          provide: AnnotationQuantityProcessor,
          useValue: annotationQuantityProcessor,
        },
        {
          provide: AnnotationsFacade,
          useValue: annotationsFacade,
        },
        {
          provide: DrawingsFacade,
          useValue: drawingsFacade,
        },
        { provide: DetachedWindowService, useValue: detachedWindowService },
        {
          provide: SharedGraphicalTakeoffApi,
          useValue: graphicalTakeoffApi,
        },
      ],
    }).inject(NotificationsSender);
  });

  describe('initialize', () => {
    let sendMessage: jasmine.Spy;
    beforeEach(() => {
      sendMessage = jasmine.createSpy('sendMessage');
    });

    it('should send "setDrawingActive" if selected drawing id changes', () => {
      const selectedIdSubject = new Subject<string>();
      drawingsFacade.selectedId$ = selectedIdSubject;

      notificationsSender.initialize(sendMessage);
      expect(sendMessage).not.toHaveBeenCalled();

      selectedIdSubject.next('drawing-id1');
      expect(sendMessage).toHaveBeenCalledWith({
        action: NOTIFICATION_COMMANDS.setDrawingActive,
        actionParams: { drawingId: 'drawing-id1' },
      });

      sendMessage.calls.reset();
      selectedIdSubject.next('drawing-id2');
      expect(sendMessage).toHaveBeenCalledWith({
        action: NOTIFICATION_COMMANDS.setDrawingActive,
        actionParams: { drawingId: 'drawing-id2' },
      });

      notificationsSender.ngOnDestroy();
      sendMessage.calls.reset();
      selectedIdSubject.next('drawing-id3');
      expect(sendMessage).not.toHaveBeenCalled();
    });

    it('should NOT send "setDrawingActive" if NO drawing is selected', () => {
      const selectedIdSubject = new Subject<string>();
      drawingsFacade.selectedId$ = selectedIdSubject;

      notificationsSender.initialize(sendMessage);
      expect(sendMessage).not.toHaveBeenCalled();

      selectedIdSubject.next(null);
      expect(sendMessage).not.toHaveBeenCalled();

      sendMessage.calls.reset();
      selectedIdSubject.next('drawing-id2');
      expect(sendMessage).toHaveBeenCalledWith({
        action: NOTIFICATION_COMMANDS.setDrawingActive,
        actionParams: { drawingId: 'drawing-id2' },
      });

      sendMessage.calls.reset();
      selectedIdSubject.next(null);
      expect(sendMessage).not.toHaveBeenCalled();
    });

    it('should send "cancelTakeoff" signalR message on cancel run', () => {
      const cancelRunSubject = new Subject<boolean>();
      activeCanvasService.cancelRun$ = cancelRunSubject;

      notificationsSender.initialize(sendMessage);
      expect(sendMessage).not.toHaveBeenCalled();

      cancelRunSubject.next(false);

      expect(sendMessage).toHaveBeenCalledWith({
        action: NOTIFICATION_COMMANDS.cancelTakeoff,
        actionParams: {},
      });
    });

    describe('updateTakeoffData', () => {
      it('should be sent when a linked group is saved', () => {
        const annotationsSavedSubject = new Subject<{
          changedAnnotationGroupIds: string[];
        }>();
        annotationsFacade.annotationQtyOrLinkChanged$ = annotationsSavedSubject;

        notificationsSender.initialize(sendMessage);
        expect(sendMessage).not.toHaveBeenCalled();

        (annotationQuantityProcessor.getGroupQuantities as jasmine.Spy).and.returnValue({
          countedSegments: 1,
          countedCount: 2,
          countedLength: 12.34,
          totalArea: 32.45,
        });
        annotationsFacade.annotationGroups$ = of([
          {
            id: 'test-group-id',
            estimateLineItemId: 'test-takeoff-id',
            annotations: [],
          } as AnnotationGroup,
        ]);
        drawingsFacade.activeDrawingScale$ = of({
          drawingUoM: {
            abbreviation: 'ft',
          },
        } as Scale);

        annotationsSavedSubject.next({
          changedAnnotationGroupIds: ['test-group-id'],
        });

        expect(sendMessage).toHaveBeenCalledWith({
          action: NOTIFICATION_COMMANDS.updateTakeoffData,
          actionParams: [
            {
              takeoffId: 'test-takeoff-id',
              measurements: [
                {
                  measurementId: 'test-group-id',
                  pointCount: 2,
                  segmentCount: 1,
                  length: 12.34,
                  uom: 'ft',
                  area: 32.45,
                },
              ],
            },
          ],
        });
      });

      it('should be sent when a multi page linked group is saved using multi page id ', () => {
        const annotationsSavedSubject = new Subject<{
          changedAnnotationGroupIds: string[];
        }>();
        annotationsFacade.annotationQtyOrLinkChanged$ = annotationsSavedSubject;

        notificationsSender.initialize(sendMessage);
        expect(sendMessage).not.toHaveBeenCalled();

        (annotationQuantityProcessor.getGroupQuantities as jasmine.Spy).and.returnValue({
          countedSegments: 1,
          countedCount: 2,
          countedLength: 12.34,
          totalArea: 32.45,
        });
        annotationsFacade.annotationGroups$ = of([
          {
            id: 'test-group-id',
            multiPageId: 'multiPageId',
            estimateLineItemId: 'test-takeoff-id',
            annotations: [
              {
                id: 'annotation-1',
                multiDrawingLink: {
                  linkGroupId: 'test-group-id1',
                },
              },
            ],
          } as AnnotationGroup,
          {
            id: 'test-group-id1',
            multiPageId: 'multiPageId',
            estimateLineItemId: 'test-takeoff-id',
          } as AnnotationGroup,
        ]);
        drawingsFacade.activeDrawingScale$ = of({
          drawingUoM: {
            abbreviation: 'ft',
          },
        } as Scale);

        annotationsSavedSubject.next({
          changedAnnotationGroupIds: ['test-group-id'],
        });

        expect(sendMessage).toHaveBeenCalledWith({
          action: NOTIFICATION_COMMANDS.updateTakeoffData,
          actionParams: [
            {
              takeoffId: 'test-takeoff-id',
              measurements: [
                {
                  measurementId: 'multiPageId',
                  pointCount: 2,
                  segmentCount: 1,
                  length: 12.34,
                  uom: 'ft',
                  area: 32.45,
                },
              ],
            },
          ],
        });
      });

      it('should clear next takeoff id if it is saved', () => {
        annotationsFacade.annotationQtyOrLinkChanged$ = of({
          changedAnnotationGroupIds: ['test-group-id'],
        });
        (annotationQuantityProcessor.getGroupQuantities as jasmine.Spy).and.returnValue({});
        annotationsFacade.annotationGroups$ = of([
          {
            id: 'test-group-id',
            estimateLineItemId: 'test-takeoff-id',
            annotations: [],
          } as AnnotationGroup,
        ]);
        drawingsFacade.activeDrawingScale$ = of({
          drawingUoM: {
            abbreviation: 'ft',
          },
        } as Scale);
        spyOnProperty(graphicalTakeoffApi, 'nextTakeoff').and.returnValue({
          takeoffId: 'test-takeoff-id',
        } as NextTakeoff);

        notificationsSender.initialize(() => {});

        expect(graphicalTakeoffApi.clearNextTakeoff).toHaveBeenCalled();
      });

      it('should not be sent when an unlinked group is saved', () => {
        const annotationsSavedSubject = new Subject<{
          changedAnnotationGroupIds: string[];
        }>();
        annotationsFacade.annotationQtyOrLinkChanged$ = annotationsSavedSubject;

        notificationsSender.initialize(sendMessage);
        expect(sendMessage).not.toHaveBeenCalled();

        (annotationQuantityProcessor.getGroupQuantities as jasmine.Spy).and.returnValue({
          countedSegments: 1,
          countedCount: 2,
          countedLength: 12.34,
        });
        annotationsFacade.annotationGroups$ = of([
          {
            id: 'test-group-id',
            estimateLineItemId: null,
            annotations: [],
          } as AnnotationGroup,
        ]);
        drawingsFacade.activeDrawingScale$ = of({
          drawingUoM: {
            abbreviation: 'ft',
          },
        } as Scale);

        annotationsSavedSubject.next({
          changedAnnotationGroupIds: ['test-group-id'],
        });

        expect(sendMessage).not.toHaveBeenCalled();
      });

      it('should not be sent when a linked group is saved and there is a new multi page info', () => {
        const annotationsSavedSubject = new Subject<{
          changedAnnotationGroupIds: string[];
        }>();
        annotationsFacade.annotationQtyOrLinkChanged$ = annotationsSavedSubject;

        notificationsSender.initialize(sendMessage);
        expect(sendMessage).not.toHaveBeenCalled();

        (annotationQuantityProcessor.getGroupQuantities as jasmine.Spy).and.returnValue({
          countedSegments: 1,
          countedCount: 2,
          countedLength: 12.34,
        });
        annotationsFacade.annotationGroups$ = of([
          {
            id: 'test-group-id',
            estimateLineItemId: 'test-takeoff-id',
            multiPageId: 'multiPageIdTest',
            annotations: [
              {
                id: 'annotation-1',
                multiDrawingLink: {
                  linkGroupId: 'PENDING',
                },
              },
            ],
          } as AnnotationGroup,
        ]);
        drawingsFacade.activeDrawingScale$ = of({
          drawingUoM: {
            abbreviation: 'ft',
          },
        } as Scale);

        const multiPageRunInfo: MultiPageRunInfo = {
          isNew: true,
          multiPageId: 'multiPageIdTest',
        } as MultiPageRunInfo;
        spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo').and.returnValue(multiPageRunInfo);

        annotationsSavedSubject.next({
          changedAnnotationGroupIds: ['test-group-id'],
        });

        expect(sendMessage).not.toHaveBeenCalled();
      });

      it('should be sent when a linked group is saved and there is a multi page info not new', () => {
        const annotationsSavedSubject = new Subject<{
          changedAnnotationGroupIds: string[];
        }>();
        annotationsFacade.annotationQtyOrLinkChanged$ = annotationsSavedSubject;

        notificationsSender.initialize(sendMessage);
        expect(sendMessage).not.toHaveBeenCalled();

        (annotationQuantityProcessor.getGroupQuantities as jasmine.Spy).and.returnValue({
          countedSegments: 1,
          countedCount: 2,
          countedLength: 12.34,
          totalArea: 32.45,
        });
        annotationsFacade.annotationGroups$ = of([
          {
            id: 'test-group-id',
            estimateLineItemId: 'test-takeoff-id',
            multiPageId: 'multiPageIdTest',
            annotations: [
              {
                id: 'annotation-1',
              },
            ],
          } as AnnotationGroup,
        ]);
        drawingsFacade.activeDrawingScale$ = of({
          drawingUoM: {
            abbreviation: 'ft',
          },
        } as Scale);

        const multiPageRunInfo: MultiPageRunInfo = {
          isNew: false,
          multiPageId: 'multiPageIdTest',
        } as MultiPageRunInfo;
        spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo').and.returnValue(multiPageRunInfo);

        annotationsSavedSubject.next({
          changedAnnotationGroupIds: ['test-group-id'],
        });

        expect(sendMessage).toHaveBeenCalledWith({
          action: NOTIFICATION_COMMANDS.updateTakeoffData,
          actionParams: [
            {
              takeoffId: 'test-takeoff-id',
              measurements: [
                {
                  measurementId: 'multiPageIdTest',
                  pointCount: 2,
                  segmentCount: 1,
                  length: 12.34,
                  uom: 'ft',
                  area: 32.45,
                },
              ],
            },
          ],
        });
      });

      it('should be sent when a linked group is saved that has a completed multilink annotation', () => {
        const annotationsSavedSubject = new Subject<{
          changedAnnotationGroupIds: string[];
        }>();
        annotationsFacade.annotationQtyOrLinkChanged$ = annotationsSavedSubject;

        notificationsSender.initialize(sendMessage);
        expect(sendMessage).not.toHaveBeenCalled();

        (annotationQuantityProcessor.getGroupQuantities as jasmine.Spy).and.returnValue({
          countedSegments: 1,
          countedCount: 2,
          countedLength: 12.34,
          totalArea: 32.45,
        });
        annotationsFacade.annotationGroups$ = of([
          {
            id: 'test-group-id',
            estimateLineItemId: 'test-takeoff-id',
            annotations: [
              {
                id: 'annotation-1',
                multiDrawingLink: {
                  linkGroupId: 'link-id-1',
                },
              },
            ],
          } as AnnotationGroup,
        ]);
        drawingsFacade.activeDrawingScale$ = of({
          drawingUoM: {
            abbreviation: 'ft',
          },
        } as Scale);

        annotationsSavedSubject.next({
          changedAnnotationGroupIds: ['test-group-id'],
        });

        expect(sendMessage).toHaveBeenCalledWith({
          action: NOTIFICATION_COMMANDS.updateTakeoffData,
          actionParams: [
            {
              takeoffId: 'test-takeoff-id',
              measurements: [
                {
                  measurementId: 'test-group-id',
                  pointCount: 2,
                  segmentCount: 1,
                  length: 12.34,
                  uom: 'ft',
                  area: 32.45,
                },
              ],
            },
          ],
        });
      });
    });

    describe('selectTakeoff', () => {
      it('should be sent when a linked annotation is selected and selection is not from external', () => {
        const takeoffId = 'takeoffId';
        const annotationGroup: AnnotationGroup = { estimateLineItemId: takeoffId } as AnnotationGroup;
        const selectedAnnotationGroupSubject = new Subject<AnnotationGroup>();
        annotationsFacade.selectedAnnotationGroup$ = selectedAnnotationGroupSubject;
        annotationsFacade.selectionFromExternal$ = of(false);

        notificationsSender.initialize(sendMessage);
        expect(sendMessage).not.toHaveBeenCalled();

        selectedAnnotationGroupSubject.next(annotationGroup);
        expect(sendMessage).toHaveBeenCalledWith({
          action: NOTIFICATION_COMMANDS.selectTakeoff,
          actionParams: { takeoffId: [annotationGroup.estimateLineItemId] },
        });
      });

      it('should not be sent when a linked annotation is selected and selection is from external', () => {
        const takeoffId = 'takeoffId';
        const annotationGroup: AnnotationGroup = { estimateLineItemId: takeoffId } as AnnotationGroup;
        const selectedAnnotationGroupSubject = new Subject<AnnotationGroup>();
        annotationsFacade.selectedAnnotationGroup$ = selectedAnnotationGroupSubject;
        annotationsFacade.selectionFromExternal$ = of(true);

        notificationsSender.initialize(sendMessage);
        expect(sendMessage).not.toHaveBeenCalled();

        selectedAnnotationGroupSubject.next(annotationGroup);
        expect(sendMessage).not.toHaveBeenCalled();
      });

      it('should not be sent when a un-linked annotation is selected', () => {
        const annotationGroup: AnnotationGroup = {} as AnnotationGroup;
        const selectedAnnotationGroupSubject = new Subject<AnnotationGroup>();
        annotationsFacade.selectedAnnotationGroup$ = selectedAnnotationGroupSubject;

        notificationsSender.initialize(sendMessage);
        expect(sendMessage).not.toHaveBeenCalled();

        selectedAnnotationGroupSubject.next(annotationGroup);
        expect(sendMessage).not.toHaveBeenCalled();
      });

      it('should do nothing if window is detached', () => {
        (detachedWindowService.isThisWindowDetached as jasmine.Spy).and.returnValue(true);

        const takeoffId = 'takeoffId';
        const annotationGroup: AnnotationGroup = { estimateLineItemId: takeoffId } as AnnotationGroup;
        const selectedAnnotationGroupSubject = new Subject<AnnotationGroup>();
        annotationsFacade.selectedAnnotationGroup$ = selectedAnnotationGroupSubject;

        notificationsSender.initialize(sendMessage);
        expect(sendMessage).not.toHaveBeenCalled();

        selectedAnnotationGroupSubject.next(annotationGroup);
        //annotationsFacade.selectedAnnotationGroup$ = of(annotationGroup);
        expect(sendMessage).not.toHaveBeenCalled();
      });
    });
  });
});
