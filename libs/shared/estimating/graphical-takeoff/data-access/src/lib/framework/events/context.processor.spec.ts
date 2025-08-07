import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { Annotation, AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { ManualAlignStep } from '@hcworkspace/shared/estimating/drawing-compare/model';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FabricAnnotation, MiscFabricGroupType, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { AnnotationClipboard } from '../clipboard/annotation.clipboard';
import { ClipboardRulesService } from '../clipboard/clipboard.rules.service';
import { RuleResult } from '../clipboard/rule-result';
import { ContextInfo, ContextProcessor } from './context.processor';

describe('ContextProcessor', () => {
  let contextProcessor: ContextProcessor;

  let annotationClipboard: AnnotationClipboard;
  let annotationObjectInfo: AnnotationObjectInfo;
  let clipboardRulesService: ClipboardRulesService;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let annotationsApi: AnnotationsApi;

  let currentAnnotationSubject: BehaviorSubject<AnnotationGroup | null>;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    currentAnnotationSubject = new BehaviorSubject(null);
    annotationsApi = MockService(AnnotationsApi, {
      currentAnnotation$: currentAnnotationSubject.asObservable(),
    });

    annotationClipboard = MockService(AnnotationClipboard);
    spyOnAllFunctions(annotationClipboard);

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    clipboardRulesService = MockService(ClipboardRulesService);
    spyOnAllFunctions(clipboardRulesService);
    jest.spyOn(clipboardRulesService, 'groupTypeAllowsCopy').mockReturnValue({ passed: false } as RuleResult);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal(undefined);
      },
      get isMultiPageRunInProgress() {
        return signal(false);
      },
      get takeoffInProgress() {
        return signal(undefined);
      },
      get loadedDrawingId() {
        return signal(undefined);
      },
    });

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AnnotationClipboard, useValue: annotationClipboard },
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: ClipboardRulesService, useValue: clipboardRulesService },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
      ],
    });
    contextProcessor = TestBed.inject(ContextProcessor);
  });

  let pointer: { x: number; y: number };
  beforeEach(() => {
    pointer = { x: 12, y: 37 };
  });

  describe('buildContextInfo', () => {
    it('should return nothing if active mode is pan', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);
      const result = contextProcessor.buildContextInfo(pointer);
      expect(result).toBeFalsy();
    });

    it('should return nothing if isPanning is true', () => {
      ActiveMode.isPanning = true;
      const result = contextProcessor.buildContextInfo(pointer);
      expect(result).toBeFalsy();
    });

    describe('context info', () => {
      beforeEach(() => {
        // ensure context info is populated
        ActiveMode.isPanning = false;
      });

      describe('activeRun', () => {
        it('should be false if there is no active run', () => {
          jest.spyOn(sharedGraphicalTakeoffFacade, 'isMultiPageRunInProgress').mockReturnValue(false);

          const contextInfo = contextProcessor.buildContextInfo(null);

          expect(contextInfo.activeRun).toBe(false);
        });

        it('should be true if current run annotation includes 1 object', () => {
          currentAnnotationSubject.next({ annotations: [{}] } as AnnotationGroup);
          jest.spyOn(sharedGraphicalTakeoffFacade, 'isMultiPageRunInProgress').mockReturnValue(false);

          const contextInfo = contextProcessor.buildContextInfo(null);

          expect(contextInfo.activeRun).toBe(true);
        });

        it('should be true if a canvas tool is active', () => {
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
            .mockReturnValue({ name: AnnotationGroupType.manualCountTakeoff });
          jest.spyOn(sharedGraphicalTakeoffFacade, 'isMultiPageRunInProgress').mockReturnValue(false);

          const contextInfo = contextProcessor.buildContextInfo(null);

          expect(contextInfo.activeRun).toBe(true);
        });

        it('should be true if multi page run is in progress', () => {
          jest.spyOn(sharedGraphicalTakeoffFacade, 'isMultiPageRunInProgress').mockReturnValue(true);

          const contextInfo = contextProcessor.buildContextInfo(null);

          expect(contextInfo.activeRun).toBe(true);
        });
      });

      describe('findSelectionObj()', () => {
        it('should call search possible target for each canvas object', () => {
          ActiveCanvas.canvas.searchPossibleTarget = jest.fn().mockReturnValue(true);
          const testObject = AnnotationsHelper.generateAnnotationObjects.connectedLine(2)[2];
          jest.spyOn(ActiveCanvas.canvas, 'forEachObject').mockImplementation(function (callback) {
            callback(testObject);
          } as any);

          contextProcessor.buildContextInfo(pointer);

          expect(ActiveCanvas.canvas.searchPossibleTarget).toHaveBeenCalled();
          const searchPossibleTargetArgs = jest.spyOn(ActiveCanvas.canvas, 'searchPossibleTarget').mock.lastCall;
          expect(searchPossibleTargetArgs[0]).toBe(testObject);
          expect(searchPossibleTargetArgs[1].x).toBe(pointer.x);
          expect(searchPossibleTargetArgs[1].y).toBe(pointer.y);
        });
      });

      describe('objectAllowsContextMenu()', () => {
        let testAnnotation: Annotation;

        beforeEach(() => {
          testAnnotation = {} as Annotation;
          jest.spyOn(contextProcessor as any, 'findSelectionObj').mockReturnValue(testAnnotation);
        });

        it('should return null if the annotation is textDecoration', () => {
          (testAnnotation as any).specialType = 'textDecoration';

          const result = contextProcessor.buildContextInfo(pointer);
          expect(result).toEqual(null);
        });

        it('should return null if the annotation is not selectable', () => {
          (testAnnotation as any).selectable = false;

          const result = contextProcessor.buildContextInfo(pointer);
          expect(result).toEqual(null);
        });

        it('should return the annotation if it is locked and workspace', () => {
          (testAnnotation as any).selectable = true;
          testAnnotation.locked = true;

          annotationObjectInfo.isWorkspace = jest.fn().mockReturnValue(true);

          const result = contextProcessor.buildContextInfo(pointer);
          expect(result.selectedObject).toEqual(testAnnotation);
        });
      });

      describe('estimatingGroupType', () => {
        it('should not be defined if there is no takeoff in progress', () => {
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
            .mockReturnValue({ name: AnnotationGroupType.manualCountTakeoff });
          jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress').mockReturnValue(undefined);

          const contextInfo = contextProcessor.buildContextInfo(null);

          expect(contextInfo.estimatingGroupType).not.toBeDefined();
        });

        it('should be command tool name if there is a takeoff in progress', () => {
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
            .mockReturnValue({ name: AnnotationGroupType.manualCountTakeoff });
          jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress').mockReturnValue({
            annotationGroupType: AnnotationGroupType.manualCountTakeoff,
            canDraw: true,
          } as TakeoffInProgress);

          const contextInfo = contextProcessor.buildContextInfo(null);

          expect(contextInfo.estimatingGroupType).toBe(AnnotationGroupType.manualCountTakeoff);
        });
      });

      describe('isLinkToEstimatingStep', () => {
        it('should be false if there is no takeoff in progress', () => {
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
            .mockReturnValue({ name: AnnotationGroupType.manualCountTakeoff });
          jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress').mockReturnValue(undefined);

          const contextInfo = contextProcessor.buildContextInfo(null);

          expect(contextInfo.isLinkToEstimatingStep).toBe(false);
        });

        it('should be false if takeoff in progress is NOT in link to estimating step', () => {
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
            .mockReturnValue({ name: AnnotationGroupType.manualCountTakeoff });
          jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress').mockReturnValue({
            isLinkToEstimatingStep: false,
            annotationGroupType: AnnotationGroupType.manualCountTakeoff,
            canDraw: true,
          } as TakeoffInProgress);

          const contextInfo = contextProcessor.buildContextInfo(null);

          expect(contextInfo.isLinkToEstimatingStep).toBe(false);
        });

        it('should be true if takeoff in progress is in link to estimating step', () => {
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
            .mockReturnValue({ name: AnnotationGroupType.manualCountTakeoff });
          jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress').mockReturnValue({
            isLinkToEstimatingStep: true,
            annotationGroupType: AnnotationGroupType.manualCountTakeoff,
            canDraw: true,
          } as TakeoffInProgress);

          const contextInfo = contextProcessor.buildContextInfo(null);

          expect(contextInfo.isLinkToEstimatingStep).toBe(true);
        });
      });

      describe('canDraw', () => {
        it('should be false if there is no takeoff in progress', () => {
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
            .mockReturnValue({ name: AnnotationGroupType.manualCountTakeoff });
          jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress').mockReturnValue(undefined);

          const contextInfo = contextProcessor.buildContextInfo(null);

          expect(contextInfo.canDrawTakeoffInProgress).toBe(false);
        });

        [true, false].forEach((canDrawCase) => {
          it('should have the same value as takeoffInProgress.canDraw', () => {
            jest
              .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
              .mockReturnValue({ name: AnnotationGroupType.manualCountTakeoff });
            jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress').mockReturnValue({
              isLinkToEstimatingStep: false,
              annotationGroupType: AnnotationGroupType.manualCountTakeoff,
              canDraw: canDrawCase,
            } as TakeoffInProgress);

            const contextInfo = contextProcessor.buildContextInfo(pointer);

            expect(contextInfo.canDrawTakeoffInProgress).toBe(canDrawCase);
          });
        });
      });
    });
  });

  describe('canEndRun', () => {
    it('should return false if a run is not active', () => {
      const result = contextProcessor.canEndRun({
        activeRun: false,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    [
      { groupType: AnnotationGroupType.lengthTakeoff, runLength: 3, expected: true },
      { groupType: AnnotationGroupType.lineHighlighter, runLength: 3, expected: true },
      { groupType: AnnotationGroupType.lengthTakeoff, runLength: 2, expected: false },
      { groupType: AnnotationGroupType.lineHighlighter, runLength: 2, expected: false },
      { groupType: AnnotationGroupType.freehandHighlighter, runLength: 0, expected: false },
      { groupType: AnnotationGroupType.freehandHighlighter, runLength: 1, expected: true },
      { groupType: AnnotationGroupType.pen, runLength: 1, expected: true },
      { groupType: AnnotationGroupType.manualCountTakeoff, runLength: 0, expected: false },
      { groupType: AnnotationGroupType.manualCountTakeoff, runLength: 1, expected: true },
      { groupType: AnnotationGroupType.autoCountTakeoff, runLength: 1, expected: true },
      { groupType: AnnotationGroupType.autoCountTakeoff, runLength: 0, expected: false },
      { groupType: AnnotationGroupType.areaTakeoff, runLength: 0, expected: true },
      { groupType: AnnotationGroupType.polygon, expected: true },
      { groupType: AnnotationGroupType.polygonWorkspace, expected: true },
      { groupType: AnnotationGroupType.arrow, expected: false },
      { groupType: MiscFabricGroupType.scaleCalibration, expected: false },
      { groupType: AnnotationGroupType.circle, expected: false },
      { groupType: AnnotationGroupType.dimension, expected: false },
      { groupType: AnnotationGroupType.linkedView, expected: false },
      { groupType: AnnotationGroupType.rectangle, expected: false },
      { groupType: AnnotationGroupType.rectangularWorkspace, expected: false },
      { groupType: AnnotationGroupType.note, expected: false },
    ].forEach((testCase) => {
      it(`should  be ${testCase.expected} if group type is "${testCase.groupType}" ${
        testCase.runLength ? `and has ${testCase.runLength} objects` : ''
      }`, () => {
        const result = contextProcessor.canEndRun({
          activeRun: true,
          runType: testCase.groupType,
          runLength: testCase.runLength,
        } as ContextInfo);
        expect(result).toBe(testCase.expected);
      });
    });
    
    it('should not allow ending a run in MPR when there are insufficient length annotations on the current drawing', () => {
      const currentDrawingId = 'drawing-2';
      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingId').mockReturnValue(currentDrawingId);
      
      currentAnnotationSubject.next({
        annotations: [
          { drawingId: 'drawing-1', groupType: AnnotationGroupType.lengthTakeoff }, 
          { drawingId: 'drawing-1', groupType: AnnotationGroupType.lengthTakeoff },
          { drawingId: 'drawing-1', groupType: AnnotationGroupType.lengthTakeoff }
        ]
      } as AnnotationGroup);
      
      const contextInfo = contextProcessor.buildContextInfo(pointer);
      
      expect(contextInfo.runLength).toBe(0);
      
      const canEndResult = contextProcessor.canEndRun({
        ...contextInfo,
        activeRun: true,
        runType: AnnotationGroupType.lengthTakeoff
      });
      expect(canEndResult).toBe(false);
      
      const canMultiPageResult = contextProcessor.canMultiPageRun({
        ...contextInfo,
        activeRun: true,
        runType: AnnotationGroupType.lengthTakeoff
      });
      expect(canMultiPageResult).toBe(false);
    });
    
    it('should allow ending a run in MPR when there are sufficient length annotations on the current drawing', () => {
      const currentDrawingId = 'drawing-2';
      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingId').mockReturnValue(currentDrawingId);
      
      currentAnnotationSubject.next({
        annotations: [
          { drawingId: 'drawing-1', groupType: AnnotationGroupType.lengthTakeoff }, 
          { drawingId: 'drawing-1', groupType: AnnotationGroupType.lengthTakeoff },
          { drawingId: currentDrawingId, groupType: AnnotationGroupType.lengthTakeoff },
          { drawingId: currentDrawingId, groupType: AnnotationGroupType.lengthTakeoff },
          { drawingId: currentDrawingId, groupType: AnnotationGroupType.lengthTakeoff }
        ]
      } as AnnotationGroup);
      
      const contextInfo = contextProcessor.buildContextInfo(pointer);
      
      expect(contextInfo.runLength).toBe(3);
      
      const canEndResult = contextProcessor.canEndRun({
        ...contextInfo,
        activeRun: true,
        runType: AnnotationGroupType.lengthTakeoff
      });
      expect(canEndResult).toBe(true);
      
      const canMultiPageResult = contextProcessor.canMultiPageRun({
        ...contextInfo,
        activeRun: true,
        runType: AnnotationGroupType.lengthTakeoff
      });
      expect(canMultiPageResult).toBe(true);
    });

    it('should not allow ending a run in MPR when there are insufficient count annotations on the current drawing', () => {
      const currentDrawingId = 'drawing-2';
      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingId').mockReturnValue(currentDrawingId);
      
      currentAnnotationSubject.next({
        annotations: [
          { drawingId: 'drawing-1', groupType: AnnotationGroupType.manualCountTakeoff }, 
          { drawingId: 'drawing-1', groupType: AnnotationGroupType.manualCountTakeoff },
          { drawingId: 'drawing-1', groupType: AnnotationGroupType.manualCountTakeoff }
        ]
      } as AnnotationGroup);
      
      const contextInfo = contextProcessor.buildContextInfo(pointer);
      
      expect(contextInfo.runLength).toBe(0);
      
      const canEndResult = contextProcessor.canEndRun({
        ...contextInfo,
        activeRun: true,
        runType: AnnotationGroupType.manualCountTakeoff
      });
      expect(canEndResult).toBe(false);
      
      const canMultiPageResult = contextProcessor.canMultiPageRun({
        ...contextInfo,
        activeRun: true,
        runType: AnnotationGroupType.lengthTakeoff
      });
      expect(canMultiPageResult).toBe(false);
    });
    
    it('should allow ending a run in MPR there are sufficient count annotations on the current drawing', () => {
      const currentDrawingId = 'drawing-2';
      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingId').mockReturnValue(currentDrawingId);
      
      currentAnnotationSubject.next({
        annotations: [
          { drawingId: 'drawing-1', groupType: AnnotationGroupType.manualCountTakeoff }, 
          { drawingId: 'drawing-1', groupType: AnnotationGroupType.manualCountTakeoff },
          { drawingId: currentDrawingId, groupType: AnnotationGroupType.manualCountTakeoff },
          { drawingId: currentDrawingId, groupType: AnnotationGroupType.manualCountTakeoff },
          { drawingId: currentDrawingId, groupType: AnnotationGroupType.manualCountTakeoff }
        ]
      } as AnnotationGroup);
      
      const contextInfo = contextProcessor.buildContextInfo(pointer);
      
      expect(contextInfo.runLength).toBe(3);
      
      const canEndResult = contextProcessor.canEndRun({
        ...contextInfo,
        activeRun: true,
        runType: AnnotationGroupType.manualCountTakeoff
      });
      expect(canEndResult).toBe(true);
      
      const canMultiPageResult = contextProcessor.canMultiPageRun({
        ...contextInfo,
        activeRun: true,
        runType: AnnotationGroupType.lengthTakeoff
      });
      expect(canMultiPageResult).toBe(true);
    });
  });

  describe('canToggleAddersAndElevations', () => {
    it('should return false if run is not active', () => {
      const result = contextProcessor.canToggleAddersAndElevations({
        activeRun: false,
        runType: AnnotationGroupType.lengthTakeoff,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if is detached window', () => {
      window['stateOptions'] = { isDetached: true };

      const result = contextProcessor.canToggleAddersAndElevations({
        activeRun: true,
        runType: AnnotationGroupType.lengthTakeoff,
      } as ContextInfo);
      expect(result).toBe(false);

      window['stateOptions'] = undefined; // reset for other tests
    });

    describe('if run is active', () => {
      it(`should return true if run type is connectedLine`, () => {
        const result = contextProcessor.canToggleAddersAndElevations({
          activeRun: true,
          runType: AnnotationGroupType.lengthTakeoff,
        } as ContextInfo);
        expect(result).toBe(true);
      });

      [
        AnnotationGroupType.areaTakeoff,
        AnnotationGroupType.arrow,
        MiscFabricGroupType.scaleCalibration,
        AnnotationGroupType.circle,
        AnnotationGroupType.polygon,
        AnnotationGroupType.dimension,
        AnnotationGroupType.freehandHighlighter,
        AnnotationGroupType.lineHighlighter,
        AnnotationGroupType.linkedView,
        AnnotationGroupType.rectangle,
        AnnotationGroupType.rectangularWorkspace,
        AnnotationGroupType.note,
        AnnotationGroupType.autoCountTakeoff,
        AnnotationGroupType.manualCountTakeoff,
        AnnotationGroupType.polygonWorkspace,
      ].forEach((groupType) =>
        it(`should return false if run type is ${groupType}`, () => {
          const result = contextProcessor.canToggleAddersAndElevations({
            activeRun: true,
            runType: groupType,
          } as ContextInfo);
          expect(result).toBe(false);
        })
      );
    });
  });

  describe('canMultiPageRun', () => {
    it('should return false if run is not active', () => {
      const result = contextProcessor.canMultiPageRun({
        activeRun: false,
        runType: AnnotationGroupType.lengthTakeoff,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if is detached window', () => {
      window['stateOptions'] = { isDetached: true };

      const result = contextProcessor.canMultiPageRun({
        activeRun: true,
        runType: AnnotationGroupType.lengthTakeoff,
      } as ContextInfo);
      expect(result).toBe(false);

      window['stateOptions'] = undefined; // reset for other tests
    });

    it('should return false for a length run with 2 objects', () => {
      const result = contextProcessor.canMultiPageRun({
        activeRun: true,
        runType: AnnotationGroupType.lengthTakeoff,
        runLength: 2,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true for a length run with 3 objects', () => {
      const result = contextProcessor.canMultiPageRun({
        activeRun: true,
        runType: AnnotationGroupType.lengthTakeoff,
        runLength: 3,
      } as ContextInfo);
      expect(result).toBe(true);
    });

    it('should return false for a point group with no points', () => {
      const result = contextProcessor.canMultiPageRun({
        activeRun: true,
        runType: AnnotationGroupType.manualCountTakeoff,
        runLength: 0,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true for a point group with at least 1 object', () => {
      const result = contextProcessor.canMultiPageRun({
        activeRun: true,
        runType: AnnotationGroupType.manualCountTakeoff,
        runLength: 1,
      } as ContextInfo);
      expect(result).toBe(true);
    });

    [
      AnnotationGroupType.areaTakeoff,
      AnnotationGroupType.arrow,
      MiscFabricGroupType.scaleCalibration,
      AnnotationGroupType.circle,
      AnnotationGroupType.polygon,
      AnnotationGroupType.dimension,
      AnnotationGroupType.freehandHighlighter,
      AnnotationGroupType.lineHighlighter,
      AnnotationGroupType.linkedView,
      AnnotationGroupType.rectangle,
      AnnotationGroupType.rectangularWorkspace,
      AnnotationGroupType.note,
      AnnotationGroupType.autoCountTakeoff,
      AnnotationGroupType.polygonWorkspace,
    ].forEach((groupType) =>
      it(`should return false if run type is ${groupType}`, () => {
        const result = contextProcessor.canMultiPageRun({
          activeRun: true,
          runType: groupType,
        } as ContextInfo);
        expect(result).toBe(false);
      })
    );
  });

  describe('canCancelRun', () => {
    it('should return false if run is not active', () => {
      const result = contextProcessor.canCancelRun({
        activeRun: false,
        runType: AnnotationGroupType.lengthTakeoff,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    [
      { groupType: AnnotationGroupType.lengthTakeoff, expected: true },
      { groupType: AnnotationGroupType.lineHighlighter, expected: true },
      { groupType: AnnotationGroupType.freehandHighlighter, expected: true },
      { groupType: AnnotationGroupType.pen, expected: true },
      { groupType: AnnotationGroupType.manualCountTakeoff, expected: true },
      { groupType: AnnotationGroupType.autoCountTakeoff, expected: true },
      { groupType: AnnotationGroupType.areaTakeoff, expected: true },
      { groupType: AnnotationGroupType.polygon, expected: true },
      { groupType: AnnotationGroupType.polygonWorkspace, expected: true },
      { groupType: AnnotationGroupType.arrow, expected: false },
      { groupType: MiscFabricGroupType.scaleCalibration, expected: false },
      { groupType: AnnotationGroupType.circle, expected: false },
      { groupType: AnnotationGroupType.dimension, expected: false },
      { groupType: AnnotationGroupType.linkedView, expected: false },
      { groupType: AnnotationGroupType.rectangle, expected: false },
      { groupType: AnnotationGroupType.rectangularWorkspace, expected: false },
      { groupType: AnnotationGroupType.note, expected: false },
      { groupType: MiscFabricGroupType.manualDrawingAlign, expected: true },
    ].forEach((testCase) => {
      it(`should  be ${testCase.expected} if group type is "${testCase.groupType}"`, () => {
        const result = contextProcessor.canCancelRun({
          activeRun: true,
          runType: testCase.groupType,
        } as ContextInfo);
        expect(result).toBe(testCase.expected);
      });
    });
  });

  describe('canNextInDrawingCompare', () => {
    it('should return false if run is not active', () => {
      const result = contextProcessor.canNextInDrawingCompare({
        activeRun: false,
        runType: MiscFabricGroupType.manualDrawingAlign,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    [
      { groupType: AnnotationGroupType.lengthTakeoff, expected: false },
      { groupType: AnnotationGroupType.lineHighlighter, expected: false },
      { groupType: AnnotationGroupType.freehandHighlighter, expected: false },
      { groupType: AnnotationGroupType.manualCountTakeoff, expected: false },
      { groupType: AnnotationGroupType.autoCountTakeoff, expected: false },
      { groupType: AnnotationGroupType.areaTakeoff, expected: false },
      { groupType: AnnotationGroupType.polygon, expected: false },
      { groupType: AnnotationGroupType.polygonWorkspace, expected: false },
      { groupType: AnnotationGroupType.arrow, expected: false },
      { groupType: MiscFabricGroupType.scaleCalibration, expected: false },
      { groupType: AnnotationGroupType.circle, expected: false },
      { groupType: AnnotationGroupType.dimension, expected: false },
      { groupType: AnnotationGroupType.linkedView, expected: false },
      { groupType: AnnotationGroupType.rectangle, expected: false },
      { groupType: AnnotationGroupType.rectangularWorkspace, expected: false },
      { groupType: AnnotationGroupType.note, expected: false },
      { groupType: MiscFabricGroupType.manualDrawingAlign, expected: true },
    ].forEach((testCase) => {
      it(`should  be ${testCase.expected} if group type is "${testCase.groupType}"`, () => {
        const result = contextProcessor.canNextInDrawingCompare({
          activeRun: true,
          runType: testCase.groupType,
        } as ContextInfo);
        expect(result).toBe(testCase.expected);
      });
    });
  });

  describe('nextDisabledInDrawingCompare', () => {
    [
      AnnotationGroupType.areaTakeoff,
      AnnotationGroupType.arrow,
      MiscFabricGroupType.scaleCalibration,
      AnnotationGroupType.circle,
      AnnotationGroupType.polygon,
      AnnotationGroupType.dimension,
      AnnotationGroupType.freehandHighlighter,
      AnnotationGroupType.lineHighlighter,
      AnnotationGroupType.linkedView,
      AnnotationGroupType.rectangle,
      AnnotationGroupType.rectangularWorkspace,
      AnnotationGroupType.note,
      AnnotationGroupType.autoCountTakeoff,
      AnnotationGroupType.polygonWorkspace,
    ].forEach((groupType) =>
      it(`should return true if group type is "${groupType}" and points added in the active run is greater than 1`, () => {
        ActiveCanvas.manualAlignStep = ManualAlignStep.step1;

        const result = contextProcessor.nextDisabledInDrawingCompare({
          activeRun: true,
          runType: groupType,
        } as ContextInfo);
        expect(result).toBe(true);
      })
    );

    it(`should return false if group type is "pointGroupDrawingCompare" and points added in the active run is greater than 1`, () => {
      const result = contextProcessor.nextDisabledInDrawingCompare({
        activeRun: true,
        runType: MiscFabricGroupType.manualDrawingAlign,
        runLength: 2,
      } as ContextInfo);

      expect(result).toBe(false);
    });

    it(`should return true if group type is "pointGroupDrawingCompare" and points added for the current manual align step is less than 2`, () => {
      const result = contextProcessor.nextDisabledInDrawingCompare({
        activeRun: true,
        runType: MiscFabricGroupType.manualDrawingAlign,
        runLength: 1,
      } as ContextInfo);

      expect(result).toBe(true);
    });
  });

  describe('undoDisabled', () => {
    [
      AnnotationGroupType.areaTakeoff,
      AnnotationGroupType.arrow,
      MiscFabricGroupType.scaleCalibration,
      AnnotationGroupType.circle,
      AnnotationGroupType.polygon,
      AnnotationGroupType.dimension,
      AnnotationGroupType.freehandHighlighter,
      AnnotationGroupType.lineHighlighter,
      AnnotationGroupType.linkedView,
      AnnotationGroupType.rectangle,
      AnnotationGroupType.rectangularWorkspace,
      AnnotationGroupType.note,
      AnnotationGroupType.autoCountTakeoff,
      AnnotationGroupType.polygonWorkspace,
    ].forEach((groupType) =>
      it(`should return false if group type is "${groupType}"`, () => {
        ActiveCanvas.manualAlignStep = ManualAlignStep.step1;
        ActiveCanvas.canvas.getObjects = jest
          .fn()
          .mockReturnValue([
            { name: ManualAlignStep.step1 },
            { name: ManualAlignStep.step2 },
            { name: ManualAlignStep.step1 },
          ]);
        const result = contextProcessor.undoDisabled({
          activeRun: true,
          runType: groupType,
        } as ContextInfo);
        expect(result).toBe(false);
      })
    );

    it(`should return true if group type is "pointGroupDrawingCompare" and points added in the active run is less than 1`, () => {
      const result = contextProcessor.undoDisabled({
        activeRun: true,
        runType: MiscFabricGroupType.manualDrawingAlign,
        runLength: 0,
      } as ContextInfo);

      expect(result).toBe(true);
    });

    it(`should return false if group type is "pointGroupDrawingCompare" and points added in the active run is greater than 0`, () => {
      const result = contextProcessor.undoDisabled({
        activeRun: true,
        runType: MiscFabricGroupType.manualDrawingAlign,
        runLength: 1,
      } as ContextInfo);

      expect(result).toBe(false);
    });
  });

  describe('canUndoInRun', () => {
    it('should return false if run is not active', () => {
      const result = contextProcessor.canUndoInRun({
        activeRun: false,
        runType: AnnotationGroupType.lengthTakeoff,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    describe('if run is active', () => {
      [
        AnnotationGroupType.lengthTakeoff,
        AnnotationGroupType.manualCountTakeoff,
        MiscFabricGroupType.manualDrawingAlign,
      ].forEach((groupType) =>
        it(`should return true if run type is ${groupType}`, () => {
          const result = contextProcessor.canUndoInRun({
            activeRun: true,
            runType: groupType,
          } as ContextInfo);
          expect(result).toBe(true);
        })
      );

      [
        AnnotationGroupType.areaTakeoff,
        AnnotationGroupType.arrow,
        MiscFabricGroupType.scaleCalibration,
        AnnotationGroupType.circle,
        AnnotationGroupType.polygon,
        AnnotationGroupType.dimension,
        AnnotationGroupType.freehandHighlighter,
        AnnotationGroupType.lineHighlighter,
        AnnotationGroupType.linkedView,
        AnnotationGroupType.rectangle,
        AnnotationGroupType.rectangularWorkspace,
        AnnotationGroupType.note,
        AnnotationGroupType.autoCountTakeoff,
        AnnotationGroupType.polygonWorkspace,
      ].forEach((groupType) =>
        it(`should return false if run type is ${groupType}`, () => {
          const result = contextProcessor.canUndoInRun({
            activeRun: true,
            runType: groupType,
          } as ContextInfo);
          expect(result).toBe(false);
        })
      );
    });
  });

  describe('canToggleLock()', () => {
    it('should return false if selected object dose not support lock', () => {
      annotationObjectInfo.supportsLock = jest.fn().mockReturnValue(false);

      const selectedObject = {} as FabricAnnotation;
      const result = contextProcessor.canToggleLock({
        selectedObject,
        groups: [[selectedObject]],
      } as ContextInfo);

      expect(result).toBe(false);
    });

    it('should return false if link to estimating step is active', () => {
      annotationObjectInfo.supportsLock = jest.fn().mockReturnValue(false);

      const selectedObject = {} as FabricAnnotation;
      const result = contextProcessor.canToggleLock({
        selectedObject,
        groups: [[selectedObject]],
        isLinkToEstimatingStep: true,
      } as ContextInfo);

      expect(result).toBe(false);
    });

    it('should return true even if multiple groups are selected', () => {
      annotationObjectInfo.supportsLock = jest.fn().mockReturnValue(true);

      const selectedObject = {} as FabricAnnotation;
      const result = contextProcessor.canToggleLock({
        selectedObject,
        groups: [[selectedObject], [{}]],
      } as ContextInfo);

      expect(result).toBe(true);
    });

    it('should return true if selected object supports lock', () => {
      annotationObjectInfo.supportsLock = jest.fn().mockReturnValue(true);

      const selectedObject = {} as FabricAnnotation;
      const result = contextProcessor.canToggleLock({
        selectedObject,
        groups: [[selectedObject]],
      } as ContextInfo);

      expect(result).toBe(true);
    });
  });

  describe('canAddToRun()', () => {
    it('should return false if active run is in progress', () => {
      jest.spyOn(AnnotationObjectInfo, 'supportAddToRun').mockReturnValue(true);
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        activeRun: true,
        isLinkToEstimatingStep: false,
        selectedObject,
        groups: [[selectedObject]],
      } as ContextInfo;

      const result = contextProcessor.canAddToRun(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if is linking to estimating', () => {
      jest.spyOn(AnnotationObjectInfo, 'supportAddToRun').mockReturnValue(true);
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        activeRun: false,
        isLinkToEstimatingStep: true,
        selectedObject,
        groups: [[selectedObject]],
      } as ContextInfo;

      const result = contextProcessor.canAddToRun(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if multiple groups are selected', () => {
      jest.spyOn(AnnotationObjectInfo, 'supportAddToRun').mockReturnValue(true);
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        activeRun: false,
        isLinkToEstimatingStep: false,
        selectedObject,
        groups: [[selectedObject], [{}]],
      } as ContextInfo;

      const result = contextProcessor.canAddToRun(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if the selected object does not support add to run', () => {
      jest.spyOn(AnnotationObjectInfo, 'supportAddToRun').mockReturnValue(false);
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        activeRun: false,
        isLinkToEstimatingStep: false,
        selectedObject,
        groups: [[selectedObject]],
      } as ContextInfo;

      const result = contextProcessor.canAddToRun(contextInfo);

      expect(AnnotationObjectInfo.supportAddToRun).toHaveBeenCalledWith(contextInfo.selectedObject);
      expect(result).toBe(false);
    });

    it('should return true if the selected object support add to run', () => {
      jest.spyOn(AnnotationObjectInfo, 'supportAddToRun').mockReturnValue(true);
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        activeRun: false,
        isLinkToEstimatingStep: false,
        selectedObject,
        groups: [[selectedObject]],
      } as ContextInfo;

      const result = contextProcessor.canAddToRun(contextInfo);

      expect(AnnotationObjectInfo.supportAddToRun).toHaveBeenCalledWith(contextInfo.selectedObject);
      expect(result).toBe(true);
    });
  });

  describe('canAddPointToLine()', () => {
    it('should return false if active run is in progress', () => {
      const selectedObject = {} as FabricAnnotation;
      const contextInfo = { activeRun: true, groups: [[selectedObject]], selectedObject } as ContextInfo;

      const result = contextProcessor.canAddPointToLine(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if not active run, but selected object is undefined', () => {
      const contextInfo = { activeRun: false, groups: [] } as ContextInfo;

      const result = contextProcessor.canAddPointToLine(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if not active run, but multiple groups are selected', () => {
      const selectedObject = {} as FabricAnnotation;
      const contextInfo = { activeRun: false, groups: [[selectedObject], []], selectedObject } as ContextInfo;

      const result = contextProcessor.canAddPointToLine(contextInfo);

      expect(result).toBe(false);
    });

    it('should return true if not active run and the selected object supports add point', () => {
      const selectedObject = {} as FabricAnnotation;
      const contextInfo = { activeRun: false, groups: [[selectedObject]], selectedObject } as ContextInfo;
      jest.spyOn(AnnotationObjectInfo, 'supportAddPointToLine').mockReturnValue(true);

      const result = contextProcessor.canAddPointToLine(contextInfo);

      expect(result).toBe(true);
      expect(AnnotationObjectInfo.supportAddPointToLine).toHaveBeenCalledWith(selectedObject);
    });
  });

  describe('canSplit()', () => {
    it('should return false if active run is in progress', () => {
      annotationObjectInfo.supportSplit = jest.fn().mockReturnValue(true);
      const contextInfo = { activeRun: true, selectedObject: { id: 'a1' } } as ContextInfo;

      const result = contextProcessor.canSplit(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if is linking to estimating', () => {
      annotationObjectInfo.supportSplit = jest.fn().mockReturnValue(true);
      const contextInfo = { isLinkToEstimatingStep: true, selectedObject: { id: 'a1' } } as ContextInfo;

      const result = contextProcessor.canSplit(contextInfo);

      expect(result).toBe(false);
    });

    it('should return true if not active run and selected object supports merge', () => {
      annotationObjectInfo.supportSplit = jest.fn().mockReturnValue(true);
      const group = [{ id: 'a1' }, { id: 'b2' }];
      const contextInfo = {
        activeRun: false,
        selectedObject: { id: 'a1' },
        objects: [{ id: 'a1' }],
        groups: [group],
      } as ContextInfo;

      const result = contextProcessor.canSplit(contextInfo);

      expect(result).toBe(true);
      expect(annotationObjectInfo.supportSplit).toHaveBeenCalledWith(
        contextInfo.selectedObject,
        group,
        contextInfo.objects
      );
    });
  });

  describe('canMerge()', () => {
    it('should return false if active run is in progress', () => {
      annotationObjectInfo.supportMerge = jest.fn().mockReturnValue(true);
      const contextInfo = { activeRun: true, selectedObject: { id: 'a1' } } as ContextInfo;

      const result = contextProcessor.canMerge(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if is linking to estimating', () => {
      annotationObjectInfo.supportMerge = jest.fn().mockReturnValue(true);
      const contextInfo = { isLinkToEstimatingStep: true, selectedObject: { id: 'a1' } } as ContextInfo;

      const result = contextProcessor.canMerge(contextInfo);

      expect(result).toBe(false);
    });

    it('should return true if not active run and selected object supports merge', () => {
      annotationObjectInfo.supportMerge = jest.fn().mockReturnValue(true);
      const group = [{ id: 'a1' }, { id: 'b2' }];
      const contextInfo = {
        activeRun: false,
        selectedObject: { id: 'a1' },
        objects: [{ id: 'a1' }],
        groups: [group],
      } as ContextInfo;

      const result = contextProcessor.canMerge(contextInfo);

      expect(result).toBe(true);
      expect(annotationObjectInfo.supportMerge).toHaveBeenCalledWith(group);
    });
  });

  describe('canDelete()', () => {
    it('should return false if the selected object is not defined', () => {
      const result = contextProcessor.canDelete({ groups: [] } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if a run is active', () => {
      const selectedObject = {} as FabricAnnotation;
      const result = contextProcessor.canDelete({
        activeRun: true,
        groups: [[selectedObject]],
        selectedObject,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if linking with estimating', () => {
      const selectedObject = {} as FabricAnnotation;
      const result = contextProcessor.canDelete({
        isLinkToEstimatingStep: true,
        groups: [[selectedObject]],
        selectedObject,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if multiple groups are selected', () => {
      const selectedObject = {} as FabricAnnotation;
      const result = contextProcessor.canDelete({
        groups: [[selectedObject], [{}]],
        selectedObject,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true if the selected object can be deleted', () => {
      const selectedObject = {} as FabricAnnotation;
      const result = contextProcessor.canDelete({
        groups: [[selectedObject]],
        selectedObject,
      } as ContextInfo);
      expect(result).toBe(true);
    });
  });

  describe('copy()', () => {
    it('should return visible false if a run is active', () => {
      jest.spyOn(clipboardRulesService, 'groupTypeAllowsCopy').mockReturnValue({ passed: true } as RuleResult);
      const selectedObject = { groupType: AnnotationGroupType.circle };
      const result = contextProcessor.canCopy({
        activeRun: true,
        groups: [[selectedObject]],
        selectedObject,
      } as ContextInfo);
      expect(result.visible).toBe(false);
    });

    it('should return visible false if linking with estimating', () => {
      jest.spyOn(clipboardRulesService, 'groupTypeAllowsCopy').mockReturnValue({ passed: true } as RuleResult);
      const selectedObject = { groupType: AnnotationGroupType.circle };
      const result = contextProcessor.canCopy({
        isLinkToEstimatingStep: true,
        groups: [[selectedObject]],
        selectedObject,
      } as ContextInfo);
      expect(result.visible).toBe(false);
    });

    it('should return visible false if the selected object is not defined', () => {
      jest.spyOn(clipboardRulesService, 'groupTypeAllowsCopy').mockReturnValue({ passed: true } as RuleResult);
      const result = contextProcessor.canCopy({ groups: [] } as ContextInfo);
      expect(result.visible).toBe(false);
    });

    it('should return visible false if group type does not allow copy', () => {
      jest.spyOn(clipboardRulesService, 'groupTypeAllowsCopy').mockReturnValue({ passed: false } as RuleResult);
      const selectedObject = { groupType: AnnotationGroupType.linkedView };
      const result = contextProcessor.canCopy({
        groups: [[selectedObject]],
        selectedObject,
      } as ContextInfo);
      expect(result.visible).toBe(false);
    });

    it('should return visible true if multiple groups are selected', () => {
      jest.spyOn(clipboardRulesService, 'groupTypeAllowsCopy').mockReturnValue({ passed: true } as RuleResult);
      const selectedObject = { groupType: AnnotationGroupType.circle };
      const result = contextProcessor.canCopy({
        groups: [[selectedObject], [{}]],
        selectedObject,
      } as ContextInfo);
      expect(result.visible).toBe(true);
    });

    it('should return visible true if group type allows copy', () => {
      jest.spyOn(clipboardRulesService, 'groupTypeAllowsCopy').mockReturnValue({ passed: true } as RuleResult);
      const selectedObject = { groupType: AnnotationGroupType.circle };
      const result = contextProcessor.canCopy({
        groups: [[selectedObject]],
        selectedObject,
      } as ContextInfo);
      expect(result.visible).toBe(true);
    });

    it('should return disabled true if clipboard cannot copy', () => {
      jest.spyOn(clipboardRulesService, 'groupTypeAllowsCopy').mockReturnValue({ passed: true } as RuleResult);
      jest.spyOn(annotationClipboard, 'canCopy').mockReturnValue(false);
      const selectedObject = { groupType: AnnotationGroupType.circle };
      const result = contextProcessor.canCopy({
        groups: [[selectedObject]],
        selectedObject,
      } as ContextInfo);
      expect(result.disabled).toBe(true);
    });

    it('should return disabled false if clipboard can copy', () => {
      jest.spyOn(clipboardRulesService, 'groupTypeAllowsCopy').mockReturnValue({ passed: true } as RuleResult);
      jest.spyOn(annotationClipboard, 'canCopy').mockReturnValue(true);
      const selectedObject = { groupType: AnnotationGroupType.circle };
      const result = contextProcessor.canCopy({
        groups: [[selectedObject]],
        selectedObject,
      } as ContextInfo);
      expect(result.disabled).toBe(false);
    });
  });

  describe('paste()', () => {
    it('should return false if a run is active', () => {
      jest.spyOn(annotationClipboard, 'canPaste').mockReturnValue(true);
      const result = contextProcessor.canPaste({
        activeRun: true,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if linking with estimating', () => {
      jest.spyOn(annotationClipboard, 'canPaste').mockReturnValue(true);
      const result = contextProcessor.canPaste({
        isLinkToEstimatingStep: true,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if an object is selected', () => {
      jest.spyOn(annotationClipboard, 'canPaste').mockReturnValue(true);
      const result = contextProcessor.canPaste({ selectedObject: {} } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if cannot paste', () => {
      jest.spyOn(annotationClipboard, 'canPaste').mockReturnValue(false);
      const result = contextProcessor.canPaste({ selectedObject: null } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true if can paste', () => {
      jest.spyOn(annotationClipboard, 'canPaste').mockReturnValue(true);
      const result = contextProcessor.canPaste({ selectedObject: null } as ContextInfo);
      expect(result).toBe(true);
    });
  });

  describe('canChangeZOrder()', () => {
    it('should return false if selected object is not defined', () => {
      const result = contextProcessor.canChangeZOrder({ groups: [] } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if multiple groups are selected', () => {
      const selectedObject = { groupType: AnnotationGroupType.circle };
      const result = contextProcessor.canChangeZOrder({
        selectedObject,
        groups: [[selectedObject], [{}]],
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if is linking to estimating', () => {
      const selectedObject = { groupType: AnnotationGroupType.circle };
      const result = contextProcessor.canChangeZOrder({
        isLinkToEstimatingStep: true,
        selectedObject,
        groups: [[selectedObject]],
      } as ContextInfo);
      expect(result).toBe(false);
    });

    [AnnotationGroupType.linkedView, MiscFabricGroupType.legend].forEach((groupType) =>
      it(`should return false if group type is ${groupType}`, () => {
        const selectedObject = { groupType };
        const result = contextProcessor.canChangeZOrder({
          selectedObject,
          groups: [[selectedObject]],
        } as ContextInfo);
        expect(result).toBe(false);
      })
    );

    [
      AnnotationGroupType.areaTakeoff,
      AnnotationGroupType.arrow,
      MiscFabricGroupType.scaleCalibration,
      AnnotationGroupType.circle,
      AnnotationGroupType.polygon,
      AnnotationGroupType.dimension,
      AnnotationGroupType.freehandHighlighter,
      AnnotationGroupType.lineHighlighter,
      AnnotationGroupType.rectangle,
      AnnotationGroupType.rectangularWorkspace,
      AnnotationGroupType.note,
      AnnotationGroupType.autoCountTakeoff,
      AnnotationGroupType.manualCountTakeoff,
      AnnotationGroupType.polygonWorkspace,
    ].forEach((groupType) =>
      it(`should return true if group type is ${groupType}`, () => {
        const selectedObject = { groupType };
        const result = contextProcessor.canChangeZOrder({
          selectedObject,
          groups: [[selectedObject]],
        } as ContextInfo);
        expect(result).toBe(true);
      })
    );
  });

  describe('canLinkToEstimating()', () => {
    it('should return true if selected object can be linked to estimating and can draw takeoff in progress', () => {
      annotationObjectInfo.canBeLinkedWithEstimating = jest.fn().mockReturnValue(true);
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        isLinkToEstimatingStep: true,
        estimatingGroupType: AnnotationGroupType.areaTakeoff,
        selectedObject,
        groups: [[selectedObject]],
        canDrawTakeoffInProgress: true,
      } as ContextInfo;

      const result = contextProcessor.canLinkToEstimating(contextInfo);

      expect(annotationObjectInfo.canBeLinkedWithEstimating).toHaveBeenCalledWith(
        { id: 'test-selected-object-id' } as Annotation,
        AnnotationGroupType.areaTakeoff
      );
      expect(result).toBe(true);
    });

    it('should return false if selected object CANNOT be linked to estimating', () => {
      annotationObjectInfo.canBeLinkedWithEstimating = jest.fn().mockReturnValue(false);
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        isLinkToEstimatingStep: true,
        estimatingGroupType: AnnotationGroupType.areaTakeoff,
        selectedObject,
        groups: [[selectedObject]],
        canDrawTakeoffInProgress: true,
      } as ContextInfo;

      const result = contextProcessor.canLinkToEstimating(contextInfo);

      expect(annotationObjectInfo.canBeLinkedWithEstimating).toHaveBeenCalledWith(
        { id: 'test-selected-object-id' } as Annotation,
        AnnotationGroupType.areaTakeoff
      );
      expect(result).toBe(false);
    });

    it('should return false if not linking to estimating', () => {
      annotationObjectInfo.canBeLinkedWithEstimating = jest.fn().mockReturnValue(true);
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        isLinkToEstimatingStep: false,
        estimatingGroupType: AnnotationGroupType.manualCountTakeoff,
        selectedObject,
        groups: [[selectedObject]],
      } as ContextInfo;

      const result = contextProcessor.canLinkToEstimating(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if multiple groups are selected', () => {
      annotationObjectInfo.canBeLinkedWithEstimating = jest.fn().mockReturnValue(true);
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        isLinkToEstimatingStep: true,
        estimatingGroupType: AnnotationGroupType.areaTakeoff,
        selectedObject,
        groups: [[selectedObject], [{}]],
        canDrawTakeoffInProgress: true,
      } as ContextInfo;

      const result = contextProcessor.canLinkToEstimating(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if CANNOT draw takeoff in progress', () => {
      annotationObjectInfo.canBeLinkedWithEstimating = jest.fn().mockReturnValue(true);
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        isLinkToEstimatingStep: true,
        estimatingGroupType: AnnotationGroupType.manualCountTakeoff,
        selectedObject,
        groups: [[selectedObject]],
        canDrawTakeoffInProgress: false,
      } as ContextInfo;

      const result = contextProcessor.canLinkToEstimating(contextInfo);

      expect(result).toBe(false);
      expect(annotationObjectInfo.canBeLinkedWithEstimating).not.toHaveBeenCalled();
    });
  });

  describe('canCancelLinkToEstimating()', () => {
    it('should return true if can draw and is linking to estimating', () => {
      const result = contextProcessor.canCancelLinkToEstimating({
        isLinkToEstimatingStep: true,
        canDrawTakeoffInProgress: true,
      } as ContextInfo);
      expect(result).toBe(true);
    });

    [
      { canDraw: true, isLinkToEstimating: false },
      { canDraw: false, isLinkToEstimating: true },
    ].forEach((testCase) => {
      it(`should return false if canDraw is ${testCase.canDraw} and isLinkToEstimatingStep is ${testCase.isLinkToEstimating} `, () => {
        const result = contextProcessor.canCancelLinkToEstimating({
          isLinkToEstimatingStep: testCase.isLinkToEstimating,
          canDrawTakeoffInProgress: testCase.canDraw,
        } as ContextInfo);
        expect(result).toBe(false);
      });
    });
  });

  describe('canToggleIncludeInCount', () => {
    it('should return true if can include in / exclude from count', () => {
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        isLinkToEstimatingStep: false,
        activeRun: false,
        selectedObject,
        groups: [[selectedObject]],
      } as ContextInfo;
      annotationObjectInfo.supportIncludeInCount = jest.fn().mockReturnValue(true);

      const result = contextProcessor.canToggleIncludeInCount(contextInfo);

      expect(result).toBe(true);
    });

    it('should return false if linking to estimating', () => {
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        isLinkToEstimatingStep: true,
        activeRun: false,
        selectedObject,
        groups: [[selectedObject]],
      } as ContextInfo;
      annotationObjectInfo.supportIncludeInCount = jest.fn().mockReturnValue(true);

      const result = contextProcessor.canToggleIncludeInCount(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if multiple groups are selected', () => {
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        isLinkToEstimatingStep: false,
        activeRun: false,
        selectedObject,
        groups: [[selectedObject], [{}]],
      } as ContextInfo;
      annotationObjectInfo.supportIncludeInCount = jest.fn().mockReturnValue(true);

      const result = contextProcessor.canToggleIncludeInCount(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if is in active run', () => {
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        isLinkToEstimatingStep: false,
        activeRun: true,
        selectedObject,
        groups: [[selectedObject]],
      } as ContextInfo;
      annotationObjectInfo.supportIncludeInCount = jest.fn().mockReturnValue(true);

      const result = contextProcessor.canToggleIncludeInCount(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if cannot support include in count', () => {
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        isLinkToEstimatingStep: false,
        activeRun: false,
        selectedObject,
        groups: [[selectedObject]],
      } as ContextInfo;
      annotationObjectInfo.supportIncludeInCount = jest.fn().mockReturnValue(false);

      const result = contextProcessor.canToggleIncludeInCount(contextInfo);

      expect(result).toBe(false);
    });
  });

  describe('canFindInMeasurementSummary', () => {
    it('should return true if selected object is takeoff and is not in active run and not multiple groups are selected', () => {
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        activeRun: false,
        selectedObject,
        groups: [[selectedObject]],
      } as ContextInfo;

      (annotationObjectInfo.isTakeoffType as any).mockReturnValue(true);

      const result = contextProcessor.canFindInMeasurementSummary(contextInfo);

      expect(result).toBe(true);
    });

    it('should return false if selected object is not takeoff', () => {
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        activeRun: false,
        selectedObject,
        groups: [[selectedObject]],
      } as ContextInfo;

      (annotationObjectInfo.isTakeoffType as any).mockReturnValue(false);

      const result = contextProcessor.canFindInMeasurementSummary(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if selected object is not defined', () => {
      const contextInfo = {
        activeRun: false,
        groups: [],
      } as ContextInfo;

      const result = contextProcessor.canFindInMeasurementSummary(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if selected object is in active run', () => {
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        activeRun: true,
        selectedObject,
        groups: [[selectedObject]],
      } as ContextInfo;

      const result = contextProcessor.canFindInMeasurementSummary(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if multiple groups are selected', () => {
      const selectedObject = { id: 'test-selected-object-id' };
      const contextInfo = {
        activeRun: false,
        selectedObject,
        groups: [[selectedObject], [{}]],
      } as ContextInfo;

      const result = contextProcessor.canFindInMeasurementSummary(contextInfo);

      expect(result).toBe(false);
    });
  });
});
