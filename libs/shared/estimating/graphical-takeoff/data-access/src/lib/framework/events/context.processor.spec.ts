import { TestBed } from '@angular/core/testing';
import { Annotation, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { ManualAlignStep, MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import { ActiveCanvasService, NextTakeoff } from '../+state/active.canvas.service';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import { MODES } from '../config/constants';
import { ContextInfo, ContextProcessor } from './context.processor';
const { GROUP_TYPE } = AnnotationsConstants;

describe('ContextProcessor', () => {
  let contextProcessor: ContextProcessor;

  let activeCanvasService: ActiveCanvasService;
  let annotationObjectInfo: AnnotationObjectInfo;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    activeCanvasService = MockService(ActiveCanvasService);
    spyOnAllFunctions(activeCanvasService);

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: ActiveCanvasService, useFactory: () => activeCanvasService },
        { provide: AnnotationObjectInfo, useFactory: () => annotationObjectInfo },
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
      ActiveMode.mode.name = MODES.pan;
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
        ActiveMode.mode.name = MODES.select;
        ActiveMode.isPanning = false;
        ActiveRun.inProgress = false;
        ActiveRun.run.length = 0;
      });

      describe('findSelectionObj()', () => {
        it('should call search possible target for each canvas object', () => {
          (ActiveCanvas.canvas.searchPossibleTarget as jasmine.Spy).and.returnValue(true);
          const testObject = AnnotationsHelper.generateAnnotationObjects.connectedLine(2)[2];
          spyOn(ActiveCanvas.canvas, 'forEachObject').and.callFake(function (callback) {
            callback(testObject);
          } as any);

          contextProcessor.buildContextInfo(pointer);

          expect(ActiveCanvas.canvas.searchPossibleTarget).toHaveBeenCalled();
          const searchPossibleTargetArgs = (ActiveCanvas.canvas.searchPossibleTarget as jasmine.Spy).calls.mostRecent()
            .args;
          expect(searchPossibleTargetArgs[0]).toBe(testObject);
          expect(searchPossibleTargetArgs[1].x).toBe(pointer.x);
          expect(searchPossibleTargetArgs[1].y).toBe(pointer.y);
        });
      });

      describe('objectAllowsContextMenu()', () => {
        let testAnnotation: Annotation;

        beforeEach(() => {
          testAnnotation = {} as Annotation;
          spyOn(contextProcessor as any, 'findSelectionObj').and.returnValue(testAnnotation);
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

          (annotationObjectInfo.isWorkspace as jasmine.Spy).and.returnValue(true);

          const result = contextProcessor.buildContextInfo(pointer);
          expect(result.selectedObject).toEqual(testAnnotation);
        });
      });

      describe('nextTakeoffToolName', () => {
        it('should not be defined if there is no next takeoff', () => {
          ActiveRun.inProgress = true;
          spyOnProperty(activeCanvasService, 'nextTakeoff').and.returnValue(undefined);

          const contextInfo = contextProcessor.buildContextInfo(null);

          expect(contextInfo.estimatingGroupType).not.toBeDefined();
        });

        it('should be command tool name if there is a next takeoff', () => {
          ActiveRun.inProgress = true;
          spyOnProperty(activeCanvasService, 'nextTakeoff').and.returnValue({
            command: {
              tool: {
                name: 'test-tool-name',
              },
            },
            canDraw: true
          } as NextTakeoff);

          const contextInfo = contextProcessor.buildContextInfo(null);

          expect(contextInfo.estimatingGroupType).toBe('test-tool-name');
        });
      });

      describe('isLinkToEstimatingStep', () => {
        it('should be false if there is no next takeoff', () => {
          ActiveRun.inProgress = true;
          spyOnProperty(activeCanvasService, 'nextTakeoff').and.returnValue(undefined);

          const contextInfo = contextProcessor.buildContextInfo(null);

          expect(contextInfo.isLinkToEstimatingStep).toBe(false);
        });

        it('should be false if next takeoff is NOT in link to estimating step', () => {
          ActiveRun.inProgress = true;
          spyOnProperty(activeCanvasService, 'nextTakeoff').and.returnValue({
            isLinkToEstimatingStep: false,
            command: {
              tool: {
                name: 'test-tool-name',
              },
            },
            canDraw: true
          } as NextTakeoff);

          const contextInfo = contextProcessor.buildContextInfo(null);

          expect(contextInfo.isLinkToEstimatingStep).toBe(false);
        });

        it('should be true if next takeoff is in link to estimating step', () => {
          ActiveRun.inProgress = true;
          spyOnProperty(activeCanvasService, 'nextTakeoff').and.returnValue({
            isLinkToEstimatingStep: true,
            command: {
              tool: {
                name: 'test-tool-name',
              },
            },
            canDraw: true
          } as NextTakeoff);

          const contextInfo = contextProcessor.buildContextInfo(null);

          expect(contextInfo.isLinkToEstimatingStep).toBe(true);
        });
      });

      describe('canDraw', () => {
        it('should be false if there is no next takeoff', () => {
          ActiveRun.inProgress = true;
          spyOnProperty(activeCanvasService, 'nextTakeoff').and.returnValue(undefined);
  
          const contextInfo = contextProcessor.buildContextInfo(null);
  
          expect(contextInfo.canDrawNextTakeoff).toBe(false);
        });
  
        [true, false].forEach((canDrawCase) => {
          it('should have the same value as nextTakeoff.canDraw', () => {
            ActiveRun.inProgress = true;
            spyOnProperty(activeCanvasService, 'nextTakeoff').and.returnValue({
              isLinkToEstimatingStep: false,
              command: {
                tool: {
                  name: 'test-tool-name',
                },
              },
              canDraw: canDrawCase
            } as NextTakeoff);
  
            const contextInfo = contextProcessor.buildContextInfo(pointer);
  
            expect(contextInfo.canDrawNextTakeoff).toBe(canDrawCase);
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
      { groupType: GROUP_TYPE.connectedLine, runLength: 3, expected: true },
      { groupType: GROUP_TYPE.highlighterLine, runLength: 3, expected: true },
      { groupType: GROUP_TYPE.connectedLine, runLength: 2, expected: false },
      { groupType: GROUP_TYPE.highlighterLine, runLength: 2, expected: false },
      { groupType: GROUP_TYPE.highlighter, runLength: 0, expected: false },
      { groupType: GROUP_TYPE.highlighter, runLength: 1, expected: true },
      { groupType: GROUP_TYPE.pointGroup, runLength: 0, expected: false },
      { groupType: GROUP_TYPE.pointGroup, runLength: 1, expected: true },
      { groupType: GROUP_TYPE.searchResults, runLength: 1, expected: true },
      { groupType: GROUP_TYPE.searchResults, runLength: 0, expected: false },
      { groupType: GROUP_TYPE.areaAnnotation, runLength: 0, expected: true },
      { groupType: GROUP_TYPE.connectedPolygon, expected: true },
      { groupType: GROUP_TYPE.polygonWorkspace, expected: true },
      { groupType: GROUP_TYPE.arrow, expected: false },
      { groupType: MiscFabricGroupType.scaleCalibration, expected: false },
      { groupType: GROUP_TYPE.circle, expected: false },
      { groupType: GROUP_TYPE.dimensionLine, expected: false },
      { groupType: GROUP_TYPE.linkedView, expected: false },
      { groupType: GROUP_TYPE.rectangle, expected: false },
      { groupType: GROUP_TYPE.rectangleWorkspace, expected: false },
      { groupType: GROUP_TYPE.stickyNote, expected: false },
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
  });

  describe('canToggleAddersAndElevations', () => {
    it('should return false if run is not active', () => {
      const result = contextProcessor.canToggleAddersAndElevations({
        activeRun: false,
        runType: GROUP_TYPE.connectedLine,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    describe('if run is active', () => {
      it(`should return true if run type is connectedLine`, () => {
        const result = contextProcessor.canToggleAddersAndElevations({
          activeRun: true,
          runType: GROUP_TYPE.connectedLine,
        } as ContextInfo);
        expect(result).toBe(true);
      });

      [
        GROUP_TYPE.areaAnnotation,
        GROUP_TYPE.arrow,
        MiscFabricGroupType.scaleCalibration,
        GROUP_TYPE.circle,
        GROUP_TYPE.connectedPolygon,
        GROUP_TYPE.dimensionLine,
        GROUP_TYPE.highlighter,
        GROUP_TYPE.highlighterLine,
        GROUP_TYPE.linkedView,
        GROUP_TYPE.rectangle,
        GROUP_TYPE.rectangleWorkspace,
        GROUP_TYPE.stickyNote,
        GROUP_TYPE.searchResults,
        GROUP_TYPE.pointGroup,
        GROUP_TYPE.polygonWorkspace,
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
        runType: GROUP_TYPE.connectedLine,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false for a length run with 2 objects', () => {
      const result = contextProcessor.canMultiPageRun({
        activeRun: true,
        runType: GROUP_TYPE.connectedLine,
        runLength: 2,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true for a length run with 3 objects', () => {
      const result = contextProcessor.canMultiPageRun({
        activeRun: true,
        runType: GROUP_TYPE.connectedLine,
        runLength: 3,
      } as ContextInfo);
      expect(result).toBe(true);
    });

    it('should return false for a point group with no points', () => {
      const result = contextProcessor.canMultiPageRun({
        activeRun: true,
        runType: GROUP_TYPE.pointGroup,
        runLength: 0,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true for a point group with at least 1 object', () => {
      const result = contextProcessor.canMultiPageRun({
        activeRun: true,
        runType: GROUP_TYPE.pointGroup,
        runLength: 1,
      } as ContextInfo);
      expect(result).toBe(true);
    });

    [
      GROUP_TYPE.areaAnnotation,
      GROUP_TYPE.arrow,
      MiscFabricGroupType.scaleCalibration,
      GROUP_TYPE.circle,
      GROUP_TYPE.connectedPolygon,
      GROUP_TYPE.dimensionLine,
      GROUP_TYPE.highlighter,
      GROUP_TYPE.highlighterLine,
      GROUP_TYPE.linkedView,
      GROUP_TYPE.rectangle,
      GROUP_TYPE.rectangleWorkspace,
      GROUP_TYPE.stickyNote,
      GROUP_TYPE.searchResults,
      GROUP_TYPE.polygonWorkspace,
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
        runType: GROUP_TYPE.connectedLine,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    [
      { groupType: GROUP_TYPE.connectedLine, expected: true },
      { groupType: GROUP_TYPE.highlighterLine, expected: true },
      { groupType: GROUP_TYPE.highlighter, expected: true },
      { groupType: GROUP_TYPE.pointGroup, expected: true },
      { groupType: GROUP_TYPE.searchResults, expected: true },
      { groupType: GROUP_TYPE.areaAnnotation, expected: true },
      { groupType: GROUP_TYPE.connectedPolygon, expected: true },
      { groupType: GROUP_TYPE.polygonWorkspace, expected: true },
      { groupType: GROUP_TYPE.arrow, expected: false },
      { groupType: MiscFabricGroupType.scaleCalibration, expected: false },
      { groupType: GROUP_TYPE.circle, expected: false },
      { groupType: GROUP_TYPE.dimensionLine, expected: false },
      { groupType: GROUP_TYPE.linkedView, expected: false },
      { groupType: GROUP_TYPE.rectangle, expected: false },
      { groupType: GROUP_TYPE.rectangleWorkspace, expected: false },
      { groupType: GROUP_TYPE.stickyNote, expected: false },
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
      { groupType: GROUP_TYPE.connectedLine, expected: false },
      { groupType: GROUP_TYPE.highlighterLine, expected: false },
      { groupType: GROUP_TYPE.highlighter, expected: false },
      { groupType: GROUP_TYPE.pointGroup, expected: false },
      { groupType: GROUP_TYPE.searchResults, expected: false },
      { groupType: GROUP_TYPE.areaAnnotation, expected: false },
      { groupType: GROUP_TYPE.connectedPolygon, expected: false },
      { groupType: GROUP_TYPE.polygonWorkspace, expected: false },
      { groupType: GROUP_TYPE.arrow, expected: false },
      { groupType: MiscFabricGroupType.scaleCalibration, expected: false },
      { groupType: GROUP_TYPE.circle, expected: false },
      { groupType: GROUP_TYPE.dimensionLine, expected: false },
      { groupType: GROUP_TYPE.linkedView, expected: false },
      { groupType: GROUP_TYPE.rectangle, expected: false },
      { groupType: GROUP_TYPE.rectangleWorkspace, expected: false },
      { groupType: GROUP_TYPE.stickyNote, expected: false },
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
      GROUP_TYPE.areaAnnotation,
      GROUP_TYPE.arrow,
      MiscFabricGroupType.scaleCalibration,
      GROUP_TYPE.circle,
      GROUP_TYPE.connectedPolygon,
      GROUP_TYPE.dimensionLine,
      GROUP_TYPE.highlighter,
      GROUP_TYPE.highlighterLine,
      GROUP_TYPE.linkedView,
      GROUP_TYPE.rectangle,
      GROUP_TYPE.rectangleWorkspace,
      GROUP_TYPE.stickyNote,
      GROUP_TYPE.searchResults,
      GROUP_TYPE.polygonWorkspace,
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
      GROUP_TYPE.areaAnnotation,
      GROUP_TYPE.arrow,
      MiscFabricGroupType.scaleCalibration,
      GROUP_TYPE.circle,
      GROUP_TYPE.connectedPolygon,
      GROUP_TYPE.dimensionLine,
      GROUP_TYPE.highlighter,
      GROUP_TYPE.highlighterLine,
      GROUP_TYPE.linkedView,
      GROUP_TYPE.rectangle,
      GROUP_TYPE.rectangleWorkspace,
      GROUP_TYPE.stickyNote,
      GROUP_TYPE.searchResults,
      GROUP_TYPE.polygonWorkspace,
    ].forEach((groupType) =>
      it(`should return false if group type is "${groupType}"`, () => {
        ActiveCanvas.manualAlignStep = ManualAlignStep.step1;
        (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([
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
        runType: GROUP_TYPE.connectedLine,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    describe('if run is active', () => {
      [GROUP_TYPE.connectedLine, GROUP_TYPE.pointGroup, MiscFabricGroupType.manualDrawingAlign].forEach((groupType) =>
        it(`should return true if run type is ${groupType}`, () => {
          const result = contextProcessor.canUndoInRun({
            activeRun: true,
            runType: groupType,
          } as ContextInfo);
          expect(result).toBe(true);
        })
      );

      [
        GROUP_TYPE.areaAnnotation,
        GROUP_TYPE.arrow,
        MiscFabricGroupType.scaleCalibration,
        GROUP_TYPE.circle,
        GROUP_TYPE.connectedPolygon,
        GROUP_TYPE.dimensionLine,
        GROUP_TYPE.highlighter,
        GROUP_TYPE.highlighterLine,
        GROUP_TYPE.linkedView,
        GROUP_TYPE.rectangle,
        GROUP_TYPE.rectangleWorkspace,
        GROUP_TYPE.stickyNote,
        GROUP_TYPE.searchResults,
        GROUP_TYPE.polygonWorkspace,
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
      (annotationObjectInfo.supportsLock as jasmine.Spy).and.returnValue(false);

      const result = contextProcessor.canToggleLock({ selectedObject: {} } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true if selected object supports lock', () => {
      (annotationObjectInfo.supportsLock as jasmine.Spy).and.returnValue(true);

      const result = contextProcessor.canToggleLock({ selectedObject: {} } as ContextInfo);
      expect(result).toBe(true);
    });
  });

  describe('canAddToRun()', () => {
    it('should return false if active run is in progress', () => {
      spyOn(AnnotationObjectInfo, 'supportAddToRun').and.returnValue(true);
      const contextInfo = {
        activeRun: true,
        isLinkToEstimatingStep: false,
        selectedObject: { id: 'test-selected-object-id' },
      } as ContextInfo;

      const result = contextProcessor.canAddToRun(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if is linking to estimating', () => {
      spyOn(AnnotationObjectInfo, 'supportAddToRun').and.returnValue(true);
      const contextInfo = {
        activeRun: false,
        isLinkToEstimatingStep: true,
        selectedObject: { id: 'test-selected-object-id' },
      } as ContextInfo;

      const result = contextProcessor.canAddToRun(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if the selected object does not support add to run', () => {
      spyOn(AnnotationObjectInfo, 'supportAddToRun').and.returnValue(false);
      const contextInfo = {
        activeRun: false,
        isLinkToEstimatingStep: false,
        selectedObject: { id: 'test-selected-object-id' },
      } as ContextInfo;

      const result = contextProcessor.canAddToRun(contextInfo);

      expect(AnnotationObjectInfo.supportAddToRun).toHaveBeenCalledWith(contextInfo.selectedObject);
      expect(result).toBe(false);
    });

    it('should return true if the selected object support add to run', () => {
      spyOn(AnnotationObjectInfo, 'supportAddToRun').and.returnValue(true);
      const contextInfo = {
        activeRun: false,
        isLinkToEstimatingStep: false,
        selectedObject: { id: 'test-selected-object-id' },
      } as ContextInfo;

      const result = contextProcessor.canAddToRun(contextInfo);

      expect(AnnotationObjectInfo.supportAddToRun).toHaveBeenCalledWith(contextInfo.selectedObject);
      expect(result).toBe(true);
    });
  });

  describe('canAddPointToLine()', () => {
    it('should return false if active run is in progress', () => {
      const result = contextProcessor.canAddPointToLine({ activeRun: true } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if not active run, but selected object is undefined', () => {
      const mock = { activeRun: false, selectedObject: undefined };
      const result = contextProcessor.canAddPointToLine(mock as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true if not active run and the selected object supports add point', () => {
      const mock = { activeRun: false, selectedObject: {} as Annotation };
      const supportSpy = spyOn(AnnotationObjectInfo, 'supportAddPointToLine').and.returnValue(true);

      const result = contextProcessor.canAddPointToLine(mock as ContextInfo);

      expect(result).toBe(true);
      expect(supportSpy).toHaveBeenCalledWith(mock.selectedObject);
    });
  });

  describe('canSplit()', () => {
    it('should return false if active run is in progress', () => {
      (annotationObjectInfo.supportSplit as jasmine.Spy).and.returnValue(true);
      const contextInfo = { activeRun: true, selectedObject: { id: 'a1' } } as ContextInfo;

      const result = contextProcessor.canSplit(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if is linking to estimating', () => {
      (annotationObjectInfo.supportSplit as jasmine.Spy).and.returnValue(true);
      const contextInfo = { isLinkToEstimatingStep: true, selectedObject: { id: 'a1' } } as ContextInfo;

      const result = contextProcessor.canSplit(contextInfo);

      expect(result).toBe(false);
    });

    it('should return true if not active run and selected object supports merge', () => {
      const supportSpy = (annotationObjectInfo.supportSplit as jasmine.Spy).and.returnValue(true);
      const contextInfo = {
        activeRun: false,
        selectedObject: { id: 'a1' },
        objects: [{ id: 'a1' }],
        group: [{ id: 'a1' }, { id: 'b2' }],
      } as ContextInfo;

      const result = contextProcessor.canSplit(contextInfo);

      expect(result).toBe(true);
      expect(supportSpy).toHaveBeenCalledWith(contextInfo.selectedObject, contextInfo.group, contextInfo.objects);
    });
  });

  describe('canMerge()', () => {
    it('should return false if active run is in progress', () => {
      (annotationObjectInfo.supportMerge as jasmine.Spy).and.returnValue(true);
      const contextInfo = { activeRun: true, selectedObject: { id: 'a1' } } as ContextInfo;

      const result = contextProcessor.canMerge(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if is linking to estimating', () => {
      (annotationObjectInfo.supportMerge as jasmine.Spy).and.returnValue(true);
      const contextInfo = { isLinkToEstimatingStep: true, selectedObject: { id: 'a1' } } as ContextInfo;

      const result = contextProcessor.canMerge(contextInfo);

      expect(result).toBe(false);
    });

    it('should return true if not active run and selected object supports merge', () => {
      const supportSpy = (annotationObjectInfo.supportMerge as jasmine.Spy).and.returnValue(true);
      const contextInfo = {
        activeRun: false,
        selectedObject: { id: 'a1' },
        objects: [{ id: 'a1' }],
        group: [{ id: 'a1' }, { id: 'b2' }],
      } as ContextInfo;

      const result = contextProcessor.canMerge(contextInfo);

      expect(result).toBe(true);
      expect(supportSpy).toHaveBeenCalledWith(contextInfo.group);
    });
  });

  describe('canDelete()', () => {
    it('should return false if the selected object is not defined', () => {
      const result = contextProcessor.canDelete({} as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if a run is active', () => {
      const result = contextProcessor.canDelete({ activeRun: true, selectedObject: {} } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if linking with estimating', () => {
      const result = contextProcessor.canDelete({ isLinkToEstimatingStep: true, selectedObject: {} } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true if the selected object can be deleted', () => {
      const result = contextProcessor.canDelete({ selectedObject: {} } as ContextInfo);
      expect(result).toBe(true);
    });
  });

  describe('copy()', () => {
    it('should return false if a run is active', () => {
      const result = contextProcessor.canCopy({
        activeRun: true,
        selectedObject: { groupType: GROUP_TYPE.circle },
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if linking with estimating', () => {
      const result = contextProcessor.canCopy({
        isLinkToEstimatingStep: true,
        selectedObject: { groupType: GROUP_TYPE.circle },
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if the selected object is not defined', () => {
      const result = contextProcessor.canCopy({} as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if selected object is a linked view', () => {
      const result = contextProcessor.canCopy({ selectedObject: { groupType: GROUP_TYPE.linkedView } } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true if selected object can be copied', () => {
      const result = contextProcessor.canCopy({ selectedObject: { groupType: GROUP_TYPE.circle } } as ContextInfo);
      expect(result).toBe(true);
    });
  });

  describe('paste()', () => {
    it('should return false if a run is active', () => {
      const result = contextProcessor.canPaste({
        activeRun: true,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if linking with estimating', () => {
      const result = contextProcessor.canPaste({
        isLinkToEstimatingStep: true,
      } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if an object is selected', () => {
      const result = contextProcessor.canPaste({ selectedObject: {} } as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return true if no object is selected', () => {
      const result = contextProcessor.canPaste({ selectedObject: null } as ContextInfo);
      expect(result).toBe(true);
    });
  });

  describe('canChangeZOrder()', () => {
    it('should return false if selected object is not defined', () => {
      const result = contextProcessor.canChangeZOrder({} as ContextInfo);
      expect(result).toBe(false);
    });

    it('should return false if is linking to estimating', () => {
      const result = contextProcessor.canChangeZOrder({
        isLinkToEstimatingStep: true,
        selectedObject: {
          groupType: AnnotationsConstants.GROUP_TYPE.circle,
        },
      } as ContextInfo);
      expect(result).toBe(false);
    });

    [AnnotationsConstants.GROUP_TYPE.linkedView, MiscFabricGroupType.legend].forEach((groupType) =>
      it(`should return false if group type is ${groupType}`, () => {
        const result = contextProcessor.canChangeZOrder({
          selectedObject: {
            groupType: groupType,
          },
        } as ContextInfo);
        expect(result).toBe(false);
      })
    );

    [
      AnnotationsConstants.GROUP_TYPE.areaAnnotation,
      AnnotationsConstants.GROUP_TYPE.arrow,
      MiscFabricGroupType.scaleCalibration,
      AnnotationsConstants.GROUP_TYPE.circle,
      AnnotationsConstants.GROUP_TYPE.connectedPolygon,
      AnnotationsConstants.GROUP_TYPE.dimensionLine,
      AnnotationsConstants.GROUP_TYPE.highlighter,
      AnnotationsConstants.GROUP_TYPE.highlighterLine,
      AnnotationsConstants.GROUP_TYPE.rectangle,
      AnnotationsConstants.GROUP_TYPE.rectangleWorkspace,
      AnnotationsConstants.GROUP_TYPE.stickyNote,
      AnnotationsConstants.GROUP_TYPE.searchResults,
      AnnotationsConstants.GROUP_TYPE.pointGroup,
      AnnotationsConstants.GROUP_TYPE.polygonWorkspace,
    ].forEach((groupType) =>
      it(`should return true if group type is ${groupType}`, () => {
        const result = contextProcessor.canChangeZOrder({
          selectedObject: {
            groupType: groupType,
          },
        } as ContextInfo);
        expect(result).toBe(true);
      })
    );
  });

  describe('canLinkToEstimating()', () => {
    it('should return true if selected object can be linked to estimating and can draw next takeoff', () => {
      (annotationObjectInfo.canBeLinkedWithEstimating as jasmine.Spy).and.returnValue(true);
      const contextInfo = {
        isLinkToEstimatingStep: true,
        estimatingGroupType: AnnotationGroupType.areaTakeoff,
        selectedObject: { id: 'test-selected-object-id' },
        canDrawNextTakeoff: true
      } as ContextInfo;

      const result = contextProcessor.canLinkToEstimating(contextInfo);

      expect(annotationObjectInfo.canBeLinkedWithEstimating).toHaveBeenCalledWith(
        { id: 'test-selected-object-id' } as Annotation,
        AnnotationGroupType.areaTakeoff
      );
      expect(result).toBe(true);
    });

    it('should return false if selected object CANNOT be linked to estimating', () => {
      (annotationObjectInfo.canBeLinkedWithEstimating as jasmine.Spy).and.returnValue(false);
      const contextInfo = {
        isLinkToEstimatingStep: true,
        estimatingGroupType: AnnotationGroupType.areaTakeoff,
        selectedObject: { id: 'test-selected-object-id' },
        canDrawNextTakeoff: true
      } as ContextInfo;

      const result = contextProcessor.canLinkToEstimating(contextInfo);

      expect(annotationObjectInfo.canBeLinkedWithEstimating).toHaveBeenCalledWith(
        { id: 'test-selected-object-id' } as Annotation,
        AnnotationGroupType.areaTakeoff
      );
      expect(result).toBe(false);
    });

    it('should return false if not linking to estimating', () => {
      (annotationObjectInfo.canBeLinkedWithEstimating as jasmine.Spy).and.returnValue(true);
      const contextInfo = {
        isLinkToEstimatingStep: false,
        estimatingGroupType: 'test-tool-name',
        selectedObject: { id: 'test-selected-object-id' },
      } as ContextInfo;

      const result = contextProcessor.canLinkToEstimating(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if canDrawNextTakeoff is false', () => {
      (annotationObjectInfo.canBeLinkedWithEstimating as jasmine.Spy).and.returnValue(true);
      const contextInfo = {
        isLinkToEstimatingStep: true,
        estimatingGroupType: 'test-tool-name',
        selectedObject: { id: 'test-selected-object-id' },
        canDrawNextTakeoff: false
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
        canDrawNextTakeoff: true
      } as ContextInfo);
      expect(result).toBe(true);
    });

    [
      {canDraw: true, isLinkToEstimating: false},
      {canDraw: false, isLinkToEstimating: true}
    ].forEach((testCase) => {
      it(`should return false if canDraw is ${testCase.canDraw} and isLinkToEstimatingStep is ${testCase.isLinkToEstimating} `, () => {
        const result = contextProcessor.canCancelLinkToEstimating({
          isLinkToEstimatingStep: testCase.isLinkToEstimating,
          canDrawNextTakeoff: testCase.canDraw
        } as ContextInfo);
        expect(result).toBe(false);
      });
    });
  });

  describe('canToggleIncludeInCount', () => {
    it('should return true if can include in / exclude from count', () => {
      const contextInfo = {
        isLinkToEstimatingStep: false,
        activeRun: false,
        selectedObject: { id: 'test-selected-object-id' },
      } as ContextInfo;
      (annotationObjectInfo.supportIncludeInCount as jasmine.Spy).and.returnValue(true);

      const result = contextProcessor.canToggleIncludeInCount(contextInfo);

      expect(result).toBe(true);
    });

    it('should return false if linking to estimating', () => {
      const contextInfo = {
        isLinkToEstimatingStep: true,
        activeRun: false,
        selectedObject: { id: 'test-selected-object-id' },
      } as ContextInfo;
      (annotationObjectInfo.supportIncludeInCount as jasmine.Spy).and.returnValue(true);

      const result = contextProcessor.canToggleIncludeInCount(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if is in active run', () => {
      const contextInfo = {
        isLinkToEstimatingStep: false,
        activeRun: true,
        selectedObject: { id: 'test-selected-object-id' },
      } as ContextInfo;
      (annotationObjectInfo.supportIncludeInCount as jasmine.Spy).and.returnValue(true);

      const result = contextProcessor.canToggleIncludeInCount(contextInfo);

      expect(result).toBe(false);
    });

    it('should return false if cannot support include in count', () => {
      const contextInfo = {
        isLinkToEstimatingStep: false,
        activeRun: false,
        selectedObject: { id: 'test-selected-object-id' },
      } as ContextInfo;
      (annotationObjectInfo.supportIncludeInCount as jasmine.Spy).and.returnValue(false);

      const result = contextProcessor.canToggleIncludeInCount(contextInfo);

      expect(result).toBe(false);
    });
  });
});
