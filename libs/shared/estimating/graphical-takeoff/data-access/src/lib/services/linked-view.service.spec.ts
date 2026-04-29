import { signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroupType, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasTool } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { LinkedViewService } from './linked-view.service';

describe('LinkedViewService', () => {
  let toolSignal: WritableSignal<CanvasTool>;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  let annotationsFacade: AnnotationsFacade;

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade);

    toolSignal = signal(undefined);
    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      endRun: jest.fn(),
      setCanvasTool: jest.fn(),
      canvasTool: toolSignal,
      canvasTool$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        LinkedViewService,
        { provide: SharedGraphicalTakeoffFacade, useFactory: () => sharedGraphicalTakeoffFacade },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
      ],
    });
  });

  it('should be created', () => {
    const service: LinkedViewService = TestBed.inject(LinkedViewService);
    expect(service).toBeTruthy();
  });

  describe('linkAdded', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should add the annotation group and the viewPort matrix to the list of temporary links and set the current step', () => {
      const canvasTool = signal<CanvasTool>({
        name: AnnotationGroupType.linkedView,
        currentStep: LinkedViewStep.addingFirstLink,
      });
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(canvasTool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'setCanvasTool').mockImplementation();
      const service = TestBed.inject(LinkedViewService);

      const expectedResult = <any>[
        {
          linkedViewAnnotationGroup: { id: '1234' },
          viewport: { a: 0, b: 1, c: 2, d: 3, tx: 123, ty: 3445 },
        },
      ];

      service.linkAdded(<any>{ id: '1234' }, { a: 0, b: 1, c: 2, d: 3, tx: 123, ty: 3445 });

      expect(service.temporaryLinks).toEqual(expectedResult);
      expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalledWith(
        { name: AnnotationGroupType.linkedView, currentStep: LinkedViewStep.addingSecondLink },
        false
      );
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
        TestBed.tick();

        expect(service.temporaryLinks.length).toEqual(0);
      });
    });

    it('should call end run and save the linked view if the current step is addingSecondLink and resume the active tool', () => {
      const tool = {
        name: AnnotationGroupType.linkedView,
        currentStep: LinkedViewStep.addingSecondLink,
      } as CanvasTool;
      const toolSignal = signal(tool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);
      const service = TestBed.inject(LinkedViewService);
      jest.spyOn(service, 'saveLinkedView').mockReturnValue();

      const expectedResult = <any>[
        {
          linkedViewAnnotationGroup: { id: '1234' },
          viewport: { a: 0, b: 1, c: 2, d: 3, tx: 123, ty: 3445 },
        },
      ];

      service.linkAdded(<any>{ id: '1234' }, { a: 0, b: 1, c: 2, d: 3, tx: 123, ty: 3445 });

      expect(service.temporaryLinks).toEqual(expectedResult);
      expect(sharedGraphicalTakeoffFacade.endRun).toHaveBeenCalled();
      expect(service.saveLinkedView).toHaveBeenCalled();
    });
  });

  describe('getTemporaryLinksForDrawing', () => {
    it('should return the links associated with a particular drawing', () => {
      const service = TestBed.inject(LinkedViewService);
      service.temporaryLinks = <any>[
        { linkedViewAnnotationGroup: { id: '1234', drawingId: 'draw_1' }, viewPort: { a: 123 } },
        { linkedViewAnnotationGroup: { id: '78910', drawingId: 'draw_2' }, viewPort: { a: 567 } },
      ];

      const temporaryLinks = service.getTemporaryLinksForDrawing('draw_2');

      expect(temporaryLinks).toEqual(<any>[{ id: '78910', drawingId: 'draw_2' }]);
    });
  });

  describe('beginLinkingViews', () => {
    it('should set temporaryLinks to an empty list, should set the current step to started', () => {
      const toolSignal = signal<CanvasTool>(undefined);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);
      const service = TestBed.inject(LinkedViewService);
      service.temporaryLinks = <any>[
        { id: '1234', drawingId: 'draw_1' },
        { id: '78910', drawingId: 'draw_2' },
      ];

      service.beginLinkingViews();

      expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalledWith(
        {
          name: AnnotationGroupType.linkedView,
          currentStep: LinkedViewStep.addingFirstLink,
        },
        false
      );
      expect(service.temporaryLinks.length).toBe(0);
    });
  });

  describe('isLinkingInProgress', () => {
    it('should return true canvas tool is linked view', () => {
      const tool = { name: AnnotationGroupType.linkedView, currentStep: LinkedViewStep.addingFirstLink } as CanvasTool;
      const toolSignal = signal(tool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);
      const service = TestBed.inject(LinkedViewService);

      const inProgress = service.isLinkingInProgress();

      expect(inProgress).toEqual(true);
    });

    it('should return false if canvas tool is not linked view', () => {
      const tool = { name: AnnotationGroupType.note } as CanvasTool;
      const toolSignal = signal(tool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);
      const service = TestBed.inject(LinkedViewService);

      const inProgress = service.isLinkingInProgress();

      expect(inProgress).toEqual(false);
    });

    it('should return false if canvas tool is not set', () => {
      const toolSignal = signal(undefined);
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
