import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroupType, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import {
  CanvasManager,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasTool } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { LinkedViewService } from './linked-view.service';

describe('LinkedViewService', () => {
  let toolSignal = signal<CanvasTool>(undefined);
  let canvasManager: CanvasManager;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
    setCanvasTool: jest.fn(),
    canvasTool: toolSignal,
    canvasTool$: EMPTY,
  });

  let annotationsFacade: AnnotationsFacade = MockService(AnnotationsFacade);

  canvasManager = MockService(CanvasManager);

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        LinkedViewService,
        { provide: CanvasManager, useFactory: () => canvasManager },
        { provide: SharedGraphicalTakeoffFacade, useFactory: () => sharedGraphicalTakeoffFacade },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
      ],
    })
  );

  it('should be created', () => {
    const service: LinkedViewService = TestBed.inject(LinkedViewService);
    expect(service).toBeTruthy();
  });

  describe('linkAdded', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });
    it('should add the annotation group and the viewPort matrix to the list of temporary links and set the current step', () => {
      const service = TestBed.inject(LinkedViewService);

      jest.spyOn(service, 'setCurrentStep').mockImplementation(() => {});

      const expectedResult = <any>[
        {
          linkedViewAnnotationGroup: { id: '1234' },
          viewport: { a: 0, b: 1, c: 2, d: 3, tx: 123, ty: 3445 },
        },
      ];

      service.linkAdded(<any>{ id: '1234' }, { a: 0, b: 1, c: 2, d: 3, tx: 123, ty: 3445 });

      expect(service.temporaryLinks).toEqual(expectedResult);
      expect(service.setCurrentStep).toHaveBeenCalled();
    });

    describe('canvas tool change', () => {
      it('should reset temporary links if the canvas tool is not linkedView', () => {
        toolSignal.set(<any>{ name: AnnotationGroupType.polygon });
        const service = TestBed.inject(LinkedViewService);
        service.temporaryLinks = <any>[
          { linkedViewAnnotationGroup: { id: '1234', drawingId: 'draw_1' }, viewPort: { a: 123 } },
          { linkedViewAnnotationGroup: { id: '78910', drawingId: 'draw_2' }, viewPort: { a: 567 } },
        ];

        expect(service.temporaryLinks.length).toEqual(2);

        toolSignal.set(<any>{ name: AnnotationGroupType.polygon });
        TestBed.flushEffects();

        expect(service.temporaryLinks.length).toEqual(0);
      });
    });

    it('should pause the linkView tool if the current step after adding is firstLinkAdded', () => {
      const tool = {
        name: AnnotationGroupType.linkedView,
        paused: false,
        currentStep: LinkedViewStep.firstLinkAdded,
      } as CanvasTool;
      const toolSignal = signal(tool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);
      const service = TestBed.inject(LinkedViewService);
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'pauseActiveTool').mockImplementation(() => {});

      jest.spyOn(canvasManager, 'endRun').mockImplementation(() => {});

      service.linkAdded(<any>{ id: '1234' }, { a: 0, b: 1, c: 2, d: 3, tx: 123, ty: 3445 });

      expect(canvasManager.pauseActiveTool).toHaveBeenCalled();
      expect(canvasManager.endRun).not.toHaveBeenCalled();
    });

    it('should call end run and save the linked view if the current step after adding a link is secondLinkAdded and resume the active tool', () => {
      const tool = {
        name: AnnotationGroupType.linkedView,
        paused: false,
        currentStep: LinkedViewStep.secondLinkAdded,
      } as CanvasTool;
      const toolSignal = signal(tool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);
      const service = TestBed.inject(LinkedViewService);
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'pauseActiveTool').mockImplementation(() => {});
      jest.spyOn(canvasManager, 'endRun').mockImplementation(() => {});
      jest.spyOn(service, 'saveLinkedView').mockReturnValue();

      const expectedResult = <any>[
        {
          linkedViewAnnotationGroup: { id: '1234' },
          viewport: { a: 0, b: 1, c: 2, d: 3, tx: 123, ty: 3445 },
        },
      ];

      service.linkAdded(<any>{ id: '1234' }, { a: 0, b: 1, c: 2, d: 3, tx: 123, ty: 3445 });

      expect(canvasManager.pauseActiveTool).not.toHaveBeenCalled();
      expect(service.temporaryLinks).toEqual(expectedResult);
      expect(canvasManager.endRun).toHaveBeenCalledWith(false);
      expect(service.saveLinkedView).toHaveBeenCalled();
    });
  });

  describe('getTemporaryLinksForDrawing', () => {
    it('should return the links associated with a particular drawing', () => {
      const service = TestBed.inject(LinkedViewService);
      jest.spyOn(service, 'setCurrentStep').mockImplementation(() => {});
      service.temporaryLinks = <any>[
        { linkedViewAnnotationGroup: { id: '1234', drawingId: 'draw_1' }, viewPort: { a: 123 } },
        { linkedViewAnnotationGroup: { id: '78910', drawingId: 'draw_2' }, viewPort: { a: 567 } },
      ];

      const tempraryLinks = service.getTemporaryLinksForDrawing('draw_2');

      expect(tempraryLinks).toEqual(<any>[{ id: '78910', drawingId: 'draw_2' }]);
    });
  });

  describe('cancel', () => {
    it('should set temporaryLinks to an empty list and cancel the current run', () => {
      const service = TestBed.inject(LinkedViewService);
      service.temporaryLinks = <any>[
        { id: '1234', drawingId: 'draw_1' },
        { id: '78910', drawingId: 'draw_2' },
      ];
      jest.spyOn(sharedGraphicalTakeoffFacade, 'cancelRun').mockImplementation(() => {});

      service.cancel();

      expect(sharedGraphicalTakeoffFacade.cancelRun).toHaveBeenCalledWith(false);
    });
  });

  describe('beginLinkingViews', () => {
    it('should set temporaryLinks to an empty list, should set linkedView tool to not be paused., should set the current step to started', () => {
      const tool = {
        name: AnnotationGroupType.linkedView,
        paused: false,
        currentStep: LinkedViewStep.notStarted,
      } as CanvasTool;
      const toolSignal = signal(tool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);
      const service = TestBed.inject(LinkedViewService);
      service.temporaryLinks = <any>[
        { id: '1234', drawingId: 'draw_1' },
        { id: '78910', drawingId: 'draw_2' },
      ];
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'resumeActiveTool').mockImplementation(() => {});

      service.beginLinkingViews();

      expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalledWith(
        { ...tool, currentStep: LinkedViewStep.started },
        false
      );
      expect(service.temporaryLinks.length).toBe(0);
    });
  });

  describe('setCurrentStep', () => {
    it('should set current step to started if current step is notStarted', () => {
      const tool = {
        name: AnnotationGroupType.linkedView,
        paused: false,
        currentStep: LinkedViewStep.started,
      } as CanvasTool;
      const toolSignal = signal(tool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);
      const service = TestBed.inject(LinkedViewService);

      service.setCurrentStep();

      expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalledWith(
        { ...tool, currentStep: LinkedViewStep.firstLinkAdded },
        false
      );
    });

    it('should set current step to started if current step is null', () => {
      const tool = { name: AnnotationGroupType.linkedView, paused: false, currentStep: undefined } as CanvasTool;
      const toolSignal = signal(tool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);
      const service = TestBed.inject(LinkedViewService);

      service.setCurrentStep();

      expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalledWith(
        { ...tool, currentStep: LinkedViewStep.started },
        false
      );
    });

    it('should set current step to firstLinkAdded if current step is started', () => {
      const tool = {
        name: AnnotationGroupType.linkedView,
        paused: false,
        currentStep: LinkedViewStep.started,
      } as CanvasTool;
      const toolSignal = signal(tool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);
      const service = TestBed.inject(LinkedViewService);

      service.setCurrentStep();

      expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalledWith(
        { ...tool, currentStep: LinkedViewStep.firstLinkAdded },
        false
      );
    });

    it('should set current step to secondLinkAdded if current step is firstLinkAdded', () => {
      const tool = {
        name: AnnotationGroupType.linkedView,
        paused: false,
        currentStep: LinkedViewStep.firstLinkAdded,
      } as CanvasTool;
      const toolSignal = signal(tool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);
      const service = TestBed.inject(LinkedViewService);

      service.setCurrentStep();

      expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalledWith(
        { ...tool, currentStep: LinkedViewStep.secondLinkAdded },
        false
      );
    });

    it('should set current step to notStarted if current step is secondLinkAdded', () => {
      const tool = {
        name: AnnotationGroupType.linkedView,
        paused: false,
        currentStep: LinkedViewStep.secondLinkAdded,
      } as CanvasTool;
      const toolSignal = signal(tool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);
      const service = TestBed.inject(LinkedViewService);

      service.setCurrentStep();

      expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalledWith(
        { ...tool, currentStep: LinkedViewStep.notStarted },
        false
      );
    });
  });

  describe('isLinkingInProgress', () => {
    it('should return true if the current step is started', () => {
      const tool = {
        name: AnnotationGroupType.linkedView,
        paused: false,
        currentStep: LinkedViewStep.started,
      } as CanvasTool;
      const toolSignal = signal(tool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);
      const service = TestBed.inject(LinkedViewService);

      const inProgress = service.isLinkingInProgress();

      expect(inProgress).toEqual(true);
    });

    it('should return true if the current step is firstLinkAdded', () => {
      const tool = {
        name: AnnotationGroupType.linkedView,
        paused: false,
        currentStep: LinkedViewStep.firstLinkAdded,
      } as CanvasTool;
      const toolSignal = signal(tool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);
      const service = TestBed.inject(LinkedViewService);

      const inProgress = service.isLinkingInProgress();

      expect(inProgress).toEqual(true);
    });

    it('should return false if the current step is secondLinkAdded', () => {
      const tool = {
        name: AnnotationGroupType.linkedView,
        paused: false,
        currentStep: LinkedViewStep.secondLinkAdded,
      } as CanvasTool;
      const toolSignal = signal(tool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);
      const service = TestBed.inject(LinkedViewService);

      const inProgress = service.isLinkingInProgress();

      expect(inProgress).toEqual(false);
    });

    it('should return false if the current step is notStarted', () => {
      const tool = {
        name: AnnotationGroupType.linkedView,
        paused: false,
        currentStep: LinkedViewStep.notStarted,
      } as CanvasTool;
      const toolSignal = signal(tool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);
      const service = TestBed.inject(LinkedViewService);

      const inProgress = service.isLinkingInProgress();

      expect(inProgress).toEqual(false);
    });

    it('should return false if the current step is null', () => {
      const tool = {
        name: AnnotationGroupType.linkedView,
        paused: false,
        currentStep: null,
      } as CanvasTool;
      const toolSignal = signal(tool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);
      const service = TestBed.inject(LinkedViewService);

      const inProgress = service.isLinkingInProgress();

      expect(inProgress).toEqual(false);
    });
  });

  describe('saveLinkedView', () => {
    it('should save the 2 temporary links', () => {
      const service = TestBed.inject(LinkedViewService);
      jest.spyOn(annotationsFacade, 'saveLinkedViewAnnotations').mockImplementation(() => {});

      service.temporaryLinks = service.temporaryLinks = <any>[
        {
          linkedViewAnnotationGroup: {
            id: '1234',
            drawingId: 'draw_1',
            estimateId: 'est_1',
            annotations: [{ top: 189, left: -456 }],
          },
          viewport: { a: 123 },
        },
        {
          linkedViewAnnotationGroup: {
            id: '78910',
            drawingId: 'draw_2',
            estimateId: 'est_2',
            annotations: [{ top: -176, left: 432 }],
          },
          viewport: { a: 567 },
        },
      ];

      const openingLinkedViewSaveObject = {
        crudOperation: CrudOperation.save,
        annotationGroup: {
          id: '1234',
          drawingId: 'draw_1',
          estimateId: 'est_1',
          annotations: [
            {
              top: 189,
              left: -456,
              linkedView: {
                linkedViewPartnerGroupId: '78910',
                viewport: { a: 567 },
                linkedViewPartnerDrawingId: 'draw_2',
                linkedViewUseRadius: true,
              },
            },
          ],
        },
      };

      const closingLinkedViewSaveObject = {
        crudOperation: CrudOperation.save,
        annotationGroup: {
          id: '78910',
          drawingId: 'draw_2',
          estimateId: 'est_2',
          annotations: [
            {
              top: -176,
              left: 432,
              linkedView: {
                linkedViewPartnerGroupId: '1234',
                viewport: { a: 123 },
                linkedViewPartnerDrawingId: 'draw_1',
                linkedViewUseRadius: true,
              },
            },
          ],
        },
      };

      service.saveLinkedView();

      expect(annotationsFacade.saveLinkedViewAnnotations).toHaveBeenCalledWith([
        expect.objectContaining(openingLinkedViewSaveObject),
        expect.objectContaining(closingLinkedViewSaveObject),
      ]);

      expect(service.temporaryLinks.length).toBe(0);
    });

    // it('should set linkedViewUseRadius to true for both linked views', () => {
    //   const service = TestBed.inject(LinkedViewService);
    //   jest.spyOn(annotationsFacade, 'saveLinkedViewAnnotations').mockImplementation(() => {});

    //   service.temporaryLinks = service.temporaryLinks = <any>[
    //     {
    //       linkedViewAnnotationGroup: {
    //         id: '1234',
    //         drawingId: 'draw_1',
    //         estimateId: 'est_1',
    //         annotations: [{ top: 189, left: -456 }],
    //       },
    //       viewport: { a: 123 },
    //     },
    //     {
    //       linkedViewAnnotationGroup: {
    //         id: '78910',
    //         drawingId: 'draw_2',
    //         estimateId: 'est_2',
    //         annotations: [{ top: -176, left: 432 }],
    //       },
    //       viewport: { a: 567 },
    //     },
    //   ];

    //   const openingLinkedViewSaveObject = {
    //     crudOperation: CrudOperation.save,
    //     annotationGroup: {
    //       id: '1234',
    //       drawingId: 'draw_1',
    //       estimateId: 'est_1',
    //       annotations: [
    //         {
    //           top: 189,
    //           left: -456,
    //           linkedView: {
    //             linkedViewPartnerGroupId: '78910',
    //             viewport: { a: 567 },
    //             linkedViewPartnerDrawingId: 'draw_2',
    //             linkedViewUseRadius: true,
    //           },
    //         },
    //       ],
    //     },
    //   };

    //   const closingLinkedViewSaveObject = {
    //     crudOperation: CrudOperation.save,
    //     annotationGroup: {
    //       id: '78910',
    //       drawingId: 'draw_2',
    //       estimateId: 'est_2',
    //       annotations: [
    //         {
    //           top: -176,
    //           left: 432,
    //           linkedView: {
    //             linkedViewPartnerGroupId: '1234',
    //             viewport: { a: 123 },
    //             linkedViewPartnerDrawingId: 'draw_1',
    //             linkedViewUseRadius: true,
    //           },
    //         },
    //       ],
    //     },
    //   };

    //   service.saveLinkedView();

    //   expect(annotationsFacade.saveLinkedViewAnnotations).toHaveBeenCalledWith([
    //     expect.objectContaining(openingLinkedViewSaveObject),
    //     expect.objectContaining(closingLinkedViewSaveObject),
    //   ]);

    //   expect(service.temporaryLinks.length).toBe(0);
    // });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from any observables', () => {
      const service = TestBed.inject(LinkedViewService);
      jest.spyOn(service.unsubscribe, 'next').mockImplementation(() => {});

      service.ngOnDestroy();

      expect(service.unsubscribe.next).toHaveBeenCalledTimes(1);
    });
  });
});
