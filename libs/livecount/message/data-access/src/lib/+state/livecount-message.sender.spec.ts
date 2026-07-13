import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { AnnotationGroup, TakeoffAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor, Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { EMPTY, NEVER, Subject, of } from 'rxjs';
import { LiveCountMessageSender } from './livecount-message.sender';
import { LiveCountMessageName } from './models/livecount-message-names';

describe('LiveCountMessageSender', () => {
  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let annotationsFacade: AnnotationsFacade;
  let drawingsFacade: DrawingsFacade;
  let notificationsSender: LiveCountMessageSender;
  let detachedWindowService: DetachedWindowService;
  let graphicalTakeoffApi: SharedGraphicalTakeoffApi;

  beforeEach(() => {
    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor);
    spyOnAllFunctions(annotationQuantityProcessor);

    annotationsFacade = MockService(AnnotationsFacade, {
      annotationGroups$: NEVER,
      selectionFromExternal$: of(false),
      selectedAnnotationGroup$: NEVER,
    });
    spyOnAllFunctions(annotationsFacade);

    drawingsFacade = MockService(DrawingsFacade);
    drawingsFacade.selectedId$ = NEVER;
    spyOnAllFunctions(drawingsFacade);

    detachedWindowService = MockService(DetachedWindowService);
    spyOnAllFunctions(detachedWindowService);
    (detachedWindowService.isThisWindowDetached as jest.Mock).mockReturnValue(false);

    graphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get takeoffInProgress() {
        return undefined;
      },
      get takeoffQtyOrLinkChanged$() {
        return EMPTY;
      },
      get cancelRunSuccess$() {
        return EMPTY;
      },
      clearTakeoffInProgress: jest.fn().mockName('clearTakeoffInProgress'),
    });

    notificationsSender = TestBed.configureTestingModule({
      providers: [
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
    }).inject(LiveCountMessageSender);
  });

  describe('initialize', () => {
    let sendMessage: jest.Mock;
    beforeEach(() => {
      sendMessage = jest.fn().mockName('sendMessage');
    });

    it('should send "setDrawingActive" if selected drawing id changes', () => {
      const selectedIdSubject = new Subject<string>();
      drawingsFacade.selectedId$ = selectedIdSubject;

      notificationsSender.initialize(sendMessage);
      expect(sendMessage).not.toHaveBeenCalled();

      selectedIdSubject.next('drawing-id1');
      expect(sendMessage).toHaveBeenCalledWith({
        action: LiveCountMessageName.setDrawingActive,
        actionParams: { drawingId: 'drawing-id1' },
      });

      sendMessage.mockClear();
      selectedIdSubject.next('drawing-id2');
      expect(sendMessage).toHaveBeenCalledWith({
        action: LiveCountMessageName.setDrawingActive,
        actionParams: { drawingId: 'drawing-id2' },
      });

      notificationsSender.ngOnDestroy();
      sendMessage.mockClear();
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

      sendMessage.mock.calls.length = 0;
      selectedIdSubject.next('drawing-id2');
      expect(sendMessage).toHaveBeenCalledWith({
        action: LiveCountMessageName.setDrawingActive,
        actionParams: { drawingId: 'drawing-id2' },
      });

      sendMessage.mock.calls.length = 0;
      selectedIdSubject.next(null);
      expect(sendMessage).not.toHaveBeenCalled();
    });

    it('should send "cancelTakeoff" signalR message on cancel run', () => {
      const cancelRunSubject = new Subject<{ isExternal: boolean }>();
      jest.spyOn(graphicalTakeoffApi, 'cancelRunSuccess$', 'get').mockReturnValue(cancelRunSubject);

      notificationsSender.initialize(sendMessage);
      expect(sendMessage).not.toHaveBeenCalled();

      cancelRunSubject.next({ isExternal: false });

      expect(sendMessage).toHaveBeenCalledWith({
        action: LiveCountMessageName.cancelTakeoff,
        actionParams: {},
      });
    });

    it('should not send "cancelTakeoff" signalR message on external cancel run', () => {
      const cancelRunSubject = new Subject<{ isExternal: boolean }>();
      jest.spyOn(graphicalTakeoffApi, 'cancelRunSuccess$', 'get').mockReturnValue(cancelRunSubject);

      notificationsSender.initialize(sendMessage);
      cancelRunSubject.next({ isExternal: true });

      expect(sendMessage).not.toHaveBeenCalledWith({
        action: LiveCountMessageName.cancelTakeoff,
        actionParams: {},
      });
    });

    describe('updateTakeoffData', () => {
      it('should be sent when a linked group is saved', () => {
        const takeoffQtyOrLinkChangedSubject = new Subject<{
          takeoffIds: string[];
        }>();

        jest
          .spyOn(graphicalTakeoffApi, 'takeoffQtyOrLinkChanged$', 'get')
          .mockReturnValue(takeoffQtyOrLinkChangedSubject);

        notificationsSender.initialize(sendMessage);
        expect(sendMessage).not.toHaveBeenCalled();

        (annotationQuantityProcessor.getMeasurementQuantities as jest.Mock).mockReturnValue({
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

        takeoffQtyOrLinkChangedSubject.next({
          takeoffIds: ['test-takeoff-id'],
        });

        expect(sendMessage).toHaveBeenCalledWith({
          action: LiveCountMessageName.updateTakeoffData,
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

      it('should be sent when a linked multi-page measurement is saved', () => {
        const takeoffQtyOrLinkChangedSubject = new Subject<{
          takeoffIds: string[];
        }>();

        jest
          .spyOn(graphicalTakeoffApi, 'takeoffQtyOrLinkChanged$', 'get')
          .mockReturnValue(takeoffQtyOrLinkChangedSubject);

        notificationsSender.initialize(sendMessage);
        expect(sendMessage).not.toHaveBeenCalled();

        (annotationQuantityProcessor.getMeasurementQuantities as jest.Mock).mockReturnValue({
          countedSegments: 1,
          countedCount: 2,
          countedLength: 12.34,
          totalArea: 32.45,
        });
        annotationsFacade.annotationGroups$ = of([
          {
            id: 'test-group-id',
            multiPageId: 'test-multi-page-id',
            estimateLineItemId: 'test-takeoff-id',
            annotations: [],
          } as AnnotationGroup,
        ]);
        drawingsFacade.activeDrawingScale$ = of({
          drawingUoM: {
            abbreviation: 'ft',
          },
        } as Scale);

        takeoffQtyOrLinkChangedSubject.next({
          takeoffIds: ['test-takeoff-id'],
        });

        expect(sendMessage).toHaveBeenCalledWith({
          action: LiveCountMessageName.updateTakeoffData,
          actionParams: [
            {
              takeoffId: 'test-takeoff-id',
              measurements: [
                {
                  measurementId: 'test-multi-page-id',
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

      it('should not be sent when an unlinked group is saved', () => {
        const takeoffQtyOrLinkChangedSubject = new Subject<{
          takeoffIds: string[];
        }>();
        jest
          .spyOn(graphicalTakeoffApi, 'takeoffQtyOrLinkChanged$', 'get')
          .mockReturnValue(takeoffQtyOrLinkChangedSubject);

        notificationsSender.initialize(sendMessage);
        expect(sendMessage).not.toHaveBeenCalled();

        jest.spyOn(annotationQuantityProcessor, 'getMeasurementQuantities').mockReturnValue({
          countedSegments: 1,
          countedCount: 2,
          countedLength: 12.34,
        } as Quantities);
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

        takeoffQtyOrLinkChangedSubject.next({
          takeoffIds: [],
        });

        expect(sendMessage).not.toHaveBeenCalled();
      });
    });

    describe('selectTakeoff', () => {
      it('should be sent when a linked annotation is selected and selection is not from external', () => {
        const takeoffId = 'takeoffId';
        const annotationGroup = { estimateLineItemId: takeoffId } as TakeoffAnnotationGroup;
        const selectedAnnotationGroupSubject = new Subject<AnnotationGroup>();
        annotationsFacade.selectedAnnotationGroup$ = selectedAnnotationGroupSubject;
        annotationsFacade.selectionFromExternal$ = of(false);

        notificationsSender.initialize(sendMessage);
        expect(sendMessage).not.toHaveBeenCalled();

        selectedAnnotationGroupSubject.next(annotationGroup);
        expect(sendMessage).toHaveBeenCalledWith({
          action: LiveCountMessageName.selectTakeoff,
          actionParams: { takeoffId: [annotationGroup.estimateLineItemId] },
        });
      });

      it('should not be sent when a linked annotation is selected and selection is from external', () => {
        const takeoffId = 'takeoffId';
        const annotationGroup = { estimateLineItemId: takeoffId } as TakeoffAnnotationGroup;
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
        (detachedWindowService.isThisWindowDetached as jest.Mock).mockReturnValue(true);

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
