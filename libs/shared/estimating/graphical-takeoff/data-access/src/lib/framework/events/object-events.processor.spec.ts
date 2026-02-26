import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountContext, AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { Drawing, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import {
  FabricAvoidanceAreaAnnotation,
  FabricLengthTakeoffAnnotation,
  FabricLengthTakeoffCircleAnnotation,
  FabricLengthTakeoffLineAnnotation,
  FabricManualCountTakeoffAnnotation,
  FabricObject,
  FabricPolygonAnnotation,
  FabricPolygonCircle,
  FabricPolygonWorkspaceAnnotation,
  FabricReviewCircle,
  MODES,
  MiscFabricGroupType,
  MiscFabricType,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { MepCanvas } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { SelectionRectangleService } from '../../services/selection-rectangle.service';
import { AutoBranchingManager } from '../auto-branching/auto-branching.manager';
import Constants from '../config/constants';
import { AnnotationDeleteProcessor } from '../core/annotation-delete.processor';
import AnnotationOutlineManager from '../core/annotation-outline.manager';
import { AnnotationSaveProcessor } from '../core/annotation-save-processor';
import { AnnotationObjectStyler } from '../core/annotation.object.styler';
import Calculate from '../core/calculate';
import { FabricAnnotationConverter } from '../core/fabric-annotation-converter';
import { PendingSelectionManager } from '../core/pending-selection.manager';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { UncountUtils } from '../core/utilities.uncount';
import WorkspaceUtil from '../core/utilities.workspace';
import { LegendProcessor } from '../legend/legend.processor';
import { ObjectEventsProcessor } from './object-events.processor';

describe('ObjectEventsProcessor', () => {
  let annotationDeleteProcessor: AnnotationDeleteProcessor;
  let annotationObjectStyler: AnnotationObjectStyler;
  let annotationOutlineManager: AnnotationOutlineManager;
  let autoBranchingManager: AutoBranchingManager;
  let autocountApi: AutocountApi;
  let calculate: Calculate;
  let annotationSaveProcessor: AnnotationSaveProcessor;
  let legendProcessor: LegendProcessor;
  let mepToastService: MepToastService;
  let objectEventsProcessor: ObjectEventsProcessor;
  let pendingSelectionManager: PendingSelectionManager;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let translocoService: TranslocoService;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;
  let selectionRectangleService: SelectionRectangleService;
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationsApi: AnnotationsApi;
  let fabricAnnotationConverter: FabricAnnotationConverter;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
  });

  let spyResults;
  beforeEach(() => {
    spyResults = {
      Selector: {
        getObjectGroup: [],
      },
    };

    annotationsApi = MockService(AnnotationsApi, {
      updateLinkedViewAnnotation: jest.fn().mockName('updateLinkedViewAnnotation').mockImplementation(),
    });

    selectionRectangleService = MockService(SelectionRectangleService);
    spyOnAllFunctions(selectionRectangleService);

    annotationDeleteProcessor = MockService(AnnotationDeleteProcessor);
    spyOnAllFunctions(annotationDeleteProcessor);

    annotationObjectStyler = MockService(AnnotationObjectStyler);
    spyOnAllFunctions(annotationObjectStyler);

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    autoBranchingManager = MockService(AutoBranchingManager);
    spyOnAllFunctions(autoBranchingManager);

    mepToastService = MockService(MepToastService);
    spyOnAllFunctions(mepToastService);

    translocoService = MockService(TranslocoService, {
      translate: jest.fn().mockImplementation((key: string) => key),
    });

    autocountApi = MockService(AutocountApi, {
      get activeContext() {
        return signal({ type: AutocountContextType.None } as AutocountContext);
      },
      updateSelectedMatches: jest.fn().mockName('updateSelectedMatches').mockImplementation(),
    });

    annotationSaveProcessor = MockService(AnnotationSaveProcessor);
    spyOnAllFunctions(annotationSaveProcessor);

    fabricAnnotationConverter = MockService(FabricAnnotationConverter, {
      toAnnotationGroups: jest.fn().mockReturnValue([]),
    });

    legendProcessor = MockService(LegendProcessor);
    spyOnAllFunctions(legendProcessor);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get isSelectingEndpointOnDrawing() {
        return signal(false);
      },
      get startPointsForConnection() {
        return signal([]);
      },
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal(undefined);
      },
      get loadedDrawing() {
        return signal({ id: 'loaded-drawing-id' } as Drawing);
      },
      get canLinkToEstimating() {
        return signal(false);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);
    jest.spyOn(Utilities, 'clearCanvasTextObjects').mockImplementation();
    jest.spyOn(utilities, 'selectObjectsByGroup').mockReturnValue([
      {
        groupId: 'length-takeoff-group-id',
        groupType: AnnotationGroupType.lengthTakeoff,
      } as FabricLengthTakeoffAnnotation,
    ]);

    workspaceUtil = MockService(WorkspaceUtil);
    spyOnAllFunctions(workspaceUtil);
    workspaceUtil.updateWorkspaceOnObjects = jest
      .fn()
      .mockImplementation((modifiedObjects) => new Set(modifiedObjects));

    pendingSelectionManager = MockService(PendingSelectionManager, {
      anyPendingSelection: jest.fn().mockReturnValue(false),
      verifySelection: jest.fn().mockReturnValue(false),
      completeSelection: jest.fn().mockName('completeSelection').mockImplementation(),
    });

    annotationOutlineManager = MockService(AnnotationOutlineManager);
    spyOnAllFunctions(annotationOutlineManager);

    jest.spyOn(ActiveCanvas.circleAreaText, 'set');
    jest.spyOn(ActiveCanvas.circleLengthText, 'set');
    jest.spyOn(ActiveCanvas.rectangleAreaText, 'set');
    jest.spyOn(ActiveCanvas.rectangleLengthText, 'set');
    ActiveCanvas.activeSelectionGroupId = undefined;
    UncountUtils.override = false;

    calculate = MockService(Calculate);
    spyOnAllFunctions(calculate);

    jest
      .spyOn(Selector, 'getObjectGroup')
      .mockImplementation((groupId) => spyResults.Selector.getObjectGroup[groupId] || []);

    objectEventsProcessor = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationDeleteProcessor, useValue: annotationDeleteProcessor },
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationObjectStyler, useValue: annotationObjectStyler },
        { provide: AnnotationOutlineManager, useValue: annotationOutlineManager },
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: AutoBranchingManager, useValue: autoBranchingManager },
        { provide: AutocountApi, useValue: autocountApi },
        { provide: Calculate, useValue: calculate },
        { provide: FabricAnnotationConverter, useValue: fabricAnnotationConverter },
        { provide: LegendProcessor, useValue: legendProcessor },
        { provide: MepToastService, useValue: mepToastService },
        { provide: PendingSelectionManager, useValue: pendingSelectionManager },
        { provide: SelectionRectangleService, useValue: selectionRectangleService },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: TranslocoService, useValue: translocoService },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
      ],
    }).inject(ObjectEventsProcessor);
  });

  afterEach(() => {
    jest.clearAllMocks();
    ActiveCanvas.processEvent = { select: true } as any;
  });

  describe('onKeyUp', () => {
    describe('Enter', () => {
      it('should link to estimating if the linking process is allowed', () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'canLinkToEstimating').mockReturnValue(true);
        const e = { which: Constants.KEY_CODES.Enter };
        objectEventsProcessor.onKeyUp(e);

        expect(sharedGraphicalTakeoffFacade.linkToEstimating).toHaveBeenCalled();
      });

      it('should NOT link to estimating if the linking process is NOT allowed', () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'canLinkToEstimating').mockReturnValue(false);
        const e = { which: Constants.KEY_CODES.Enter };
        objectEventsProcessor.onKeyUp(e);

        expect(sharedGraphicalTakeoffFacade.linkToEstimating).not.toHaveBeenCalled();
      });
    });

    describe('Delete', () => {
      it('should delete active objects but NOT remove group, if Shift key is NOT pressed', () => {
        const e = { which: Constants.KEY_CODES.Delete, shiftKey: false };
        objectEventsProcessor.onKeyUp(e);

        expect(annotationDeleteProcessor.deleteActiveObjects).toHaveBeenCalledWith(false);
      });

      it('should delete active objects and remove group, if Shift key is pressed', () => {
        const e = { which: Constants.KEY_CODES.Delete, shiftKey: true };
        objectEventsProcessor.onKeyUp(e);

        expect(annotationDeleteProcessor.deleteActiveObjects).toHaveBeenCalledWith(true);
      });
    });
  });

  describe('onObjectsModified events', () => {
    beforeEach(() => {
      ActiveCanvas.processEvent = {} as any;
    });

    it('should call Utilities.clearCanvasTextObjects()', () => {
      objectEventsProcessor.onObjectsModified({});

      expect(Utilities.clearCanvasTextObjects).toHaveBeenCalled();
    });

    it('should not call Utilities.clearCanvasTextObjects() when pan mode is set', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);
      jest.spyOn(Utilities, 'clearCanvasTextObjects').mockClear();
      objectEventsProcessor.onObjectsModified({});

      expect(Utilities.clearCanvasTextObjects).not.toHaveBeenCalled();
    });

    describe('checkGroupType/checkType', () => {
      ['connectedPolygon', 'dimensionLine', 'pointGroup', 'highlighterLine', 'arrow', 'searchResults'].forEach(
        (testCase) => {
          it(`should call saveObjects if object groupType is ${testCase} with notify`, () => {
            const eventTarget = AnnotationsHelper.generateAnnotationObject({
              groupId: 'test-group-id',
              groupType: testCase,
              calcTransformMatrix: () => [],
              _calcDimensions: () => ({ left: 1, top: 1, width: 1, height: 1 }),
              points: [],
            });
            spyResults.Selector.getObjectGroup['test-group-id'] = [eventTarget];

            const args = { target: eventTarget };

            objectEventsProcessor.onObjectsModified(args);
            expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledWith([eventTarget] as any[], {
              actionType: ActionType.modifyAnnotations,
            });
          });
        }
      );

      ['connectedLine'].forEach((testCase) => {
        it(`should call saveObjects if object groupType is ${testCase} with notify`, () => {
          const eventTarget = AnnotationsHelper.generateAnnotationObject({
            groupId: 'test-group-id',
            groupType: testCase,
          }) as any as FabricLengthTakeoffCircleAnnotation;
          spyResults.Selector.getObjectGroup['test-group-id'] = [eventTarget];

          const args = { target: eventTarget };

          objectEventsProcessor.onObjectsModified(args);
          expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledWith([eventTarget], {
            actionType: ActionType.modifyAnnotations,
          });
        });
      });

      ['polygonWorkspaceCircle', 'polygonCircle'].forEach((testCase) => {
        it(`should call saveObject if object type is ${testCase}`, () => {
          const eventTarget = {
            type: testCase,
            id: 1,
            polygon: {
              id: 'test-id',
              groupId: 'test-group-id',
            },
            canvas: {},
            groupType: testCase,
          } as FabricPolygonCircle;
          spyResults.Selector.getObjectGroup['test-group-id'] = [eventTarget];

          const args = { target: eventTarget };

          objectEventsProcessor.onObjectsModified(args);
          expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledWith([eventTarget.polygon], {
            actionType: ActionType.modifyAnnotations,
          });
        });
      });

      it(`should call saveSelectionRectangle if object type is selectionRectangle`, () => {
        const eventTarget = {
          type: 'selectionRectangle',
          id: 1,
          polygon: {
            id: 'test-id',
            groupId: 'test-group-id',
          },
          canvas: {},
          groupType: MiscFabricGroupType.selectionRectangle,
        };

        const args = { target: eventTarget };

        objectEventsProcessor.onObjectsModified(args);

        expect(selectionRectangleService.saveSelectionRectangle).toHaveBeenCalledWith(eventTarget);
      });

      it('should not save scale calibration circle', () => {
        const circle = AnnotationsHelper.generateAnnotationObjects_circles(1, {
          groupType: MiscFabricGroupType.scaleCalibration,
        })[0];

        const args = { target: circle };

        objectEventsProcessor.onObjectsModified(args);
        expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
      });

      it('should not save scale calibration line', () => {
        const line = AnnotationsHelper.generateAnnotationObjects_lines(1, {
          groupType: MiscFabricGroupType.scaleCalibration,
        })[0];

        const args = { target: line };

        objectEventsProcessor.onObjectsModified(args);
        expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
      });
    });

    describe('checkForLegendScale', () => {
      let legendOnCanvas;

      beforeEach(() => {
        legendOnCanvas = {
          groupType: MiscFabricGroupType.legend,
          scaleX: 0,
          scaleY: 0,
          set: (propObject) => {
            const properties = Object.getOwnPropertyNames(propObject);

            properties.forEach((property) => {
              legendOnCanvas[property] = propObject[property];
            });

            return {
              setCoords: () => {},
            };
          },
          id: 'id',
        };
      });

      [
        {
          scaleX: 0.6,
          scaleY: 0.6,
          scenario: 'not scale legend',
        },
        {
          scaleX: 0.6,
          scaleY: 0.5,
          scenario: 'not scale legend',
        },
        {
          scaleX: 0.5,
          scaleY: 0.6,
          scenario: 'not scale legend',
        },
        {
          scaleX: 0.5,
          scaleY: 0.5,
          scenario: 'not scale legend',
        },
        {
          scaleX: 0.4,
          scaleY: 0.4,
          scenario: 'scale legend to 0.5',
        },
        {
          scaleX: 0.4,
          scaleY: 0.6,
          scenario: 'scale legend to 0.5',
        },
        {
          scaleX: 0.6,
          scaleY: 0.4,
          scenario: 'scale legend to 0.5',
        },
      ].forEach((testCase) => {
        it(`should ${testCase.scenario} if scale is [scaleX: ${testCase.scaleX} ,scaleY: ${testCase.scaleY}]`, () => {
          legendOnCanvas.scaleX = testCase.scaleX;
          legendOnCanvas.scaleY = testCase.scaleY;

          const args = { target: legendOnCanvas };

          objectEventsProcessor.onObjectsModified(args);

          if (testCase.scaleX < 0.5 || testCase.scaleY < 0.5) {
            expect(legendOnCanvas.scaleX).toEqual(0.5);
            expect(legendOnCanvas.scaleY).toEqual(0.5);
          } else {
            expect(legendOnCanvas.scaleX).toEqual(testCase.scaleX);
            expect(legendOnCanvas.scaleY).toEqual(testCase.scaleY);
          }
        });
      });
    });

    describe('when polygon is not in group', () => {
      [
        { type: AnnotationType.polygon, groupType: AnnotationGroupType.polygon },
        { type: AnnotationType.polygon, groupType: AnnotationGroupType.areaTakeoff },
        { type: AnnotationType.polygonWorkspace, groupType: AnnotationGroupType.polygonWorkspace },
      ].forEach(({ type, groupType }) => {
        it(`should update points and position when move an annotation with groupType=${groupType}`, () => {
          const initialPolygonPoints = [
            { x: 100, y: 100 },
            { x: 200, y: 200 },
            { x: 100, y: 300 },
          ];
          const newDimensionsPolygon = { left: 10, top: 10, width: 20, height: 30 };
          const polygon = {
            id: 'test-id',
            type: type,
            points: initialPolygonPoints,
            pathOffset: { x: 1, y: 1 },
            left: 2,
            top: 2,
            groupType,
            strokeWidth: 2,
            _calcDimensions: () => ({ left: 1, top: 1, width: 1, height: 1 }),
            calcTransformMatrix: () => [],
            canvas: {},
            resizeToScale: () => {},
          };
          const calcDimensionsSpy = jest.spyOn(polygon, '_calcDimensions').mockReturnValue(newDimensionsPolygon);
          const calcTransformMatrixSpy = jest.spyOn(polygon, 'calcTransformMatrix').mockReturnValue([1, 2]);

          const transformPointSpy = jest
            .spyOn(fabric.util, 'transformPoint')
            .mockImplementation((point, matrix) => point)
            .mockClear();

          objectEventsProcessor.onObjectsModified({ target: polygon });

          expect(calcTransformMatrixSpy).toHaveBeenCalled();
          expect(transformPointSpy).toHaveBeenCalledTimes(polygon.points.length);
          expect(polygon.points).toEqual([
            new fabric.Point(99, 99),
            new fabric.Point(199, 199),
            new fabric.Point(99, 299),
          ]);
          expect(calcDimensionsSpy).toHaveBeenCalled();
          expect(polygon.pathOffset).toEqual(
            new fabric.Point(
              newDimensionsPolygon.left + newDimensionsPolygon.width / 2,
              newDimensionsPolygon.top + newDimensionsPolygon.height / 2
            )
          );

          // left and top are updated because polygon is not in group
          expect(polygon.left).toEqual(newDimensionsPolygon.left - polygon.strokeWidth / 2);
          expect(polygon.top).toEqual(newDimensionsPolygon.top - polygon.strokeWidth / 2);
        });
      });
    });

    describe('onObjectsModified', () => {
      it(`should call resizeToScale when annotation group type is linkedView and set linkedView.linkedViewUseRadius to true`, () => {
        const linkedView = {
          id: 'test-id',
          type: AnnotationType.circle,
          left: 2,
          top: 2,
          groupType: AnnotationGroupType.linkedView,
          canvas: {},
          linkedView: { linkedViewUseRadius: false },
          resizeToScale: jest.fn().mockImplementation(),
        };

        (ActiveCanvas.backgroundCanvas.getCanvasPanZoom as jest.Mock).mockReturnValue({
          zoomValue: 1.2,
          absolutePanX: 159.36,
          absolutePanY: -256.78,
        });

        const resizeToScaleSpy = jest.spyOn(linkedView, 'resizeToScale');

        objectEventsProcessor.onObjectsModified({ target: linkedView });

        expect(resizeToScaleSpy).toHaveBeenCalled();
        expect(linkedView.linkedView.linkedViewUseRadius).toBeTruthy();
      });

      it('should save legend position if groupType is legend', () => {
        const legend = {
          id: 'legend-id',
          groupType: MiscFabricGroupType.legend,
          canvas: {},
          left: 100,
          top: 200,
        };

        jest.spyOn(annotationObjectInfo, 'getAbsoluteCoords').mockReturnValue({ left: 150, top: 250 });

        objectEventsProcessor.onObjectsModified({ target: legend });

        expect(legendProcessor.saveLegendPosition).toHaveBeenCalledWith(
          {
            angle: undefined,
            left: 150,
            scaleX: undefined,
            scaleY: undefined,
            top: 250,
          },
          { id: 'loaded-drawing-id' }
        );
      });

      it('should call resizeToTextWidth if annotation type is note', () => {
        const note = {
          id: 'note-id',
          type: AnnotationType.note,
          groupType: AnnotationGroupType.note,
          canvas: {},
          resizeToTextWidth: () => {},
        };

        const resizeToTextWidthSpy = jest.spyOn(note, 'resizeToTextWidth');

        objectEventsProcessor.onObjectsModified({ target: note });

        expect(resizeToTextWidthSpy).toHaveBeenCalled();
      });

      it('should call annotationsApi updateLinkedViewAnnotation when moving a linked view annotation', () => {
        const expectedAnnotationGroups = [
          {
            annotations: [{ id: 'testAnnotationsId', groupType: AnnotationGroupType.linkedView }],
          },
        ] as AnnotationGroup[];

        jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue(expectedAnnotationGroups);

        (ActiveCanvas.backgroundCanvas.getCanvasPanZoom as jest.Mock).mockReturnValue({
          zoomValue: 1.2,
          absolutePanX: 159.36,
          absolutePanY: -256.78,
        });

        const linkedView = {
          id: 'test-id',
          groupType: AnnotationGroupType.linkedView,
          linkedView: {},
          canvas: {},
          resizeToScale: jest.fn().mockName('resizeToScale').mockImplementation(),
        };

        const viewport: TransformMatrix = { a: 1.2, b: 0, c: 0, d: 1.2, tx: 159.36, ty: -256.78 };

        objectEventsProcessor.onObjectsModified({ target: linkedView, action: 'drag' });

        expect(annotationsApi.updateLinkedViewAnnotation).toHaveBeenCalledWith(expectedAnnotationGroups[0], viewport);
        expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledExactlyOnceWith([], {
          actionType: ActionType.modifyAnnotations,
        });
      });
    });

    describe('when polygon is in group', () => {
      [
        { type: AnnotationType.polygon, groupType: AnnotationGroupType.polygon },
        { type: AnnotationType.polygon, groupType: AnnotationGroupType.areaTakeoff },
        { type: AnnotationType.polygonWorkspace, groupType: AnnotationGroupType.polygonWorkspace },
      ].forEach(({ type, groupType }) => {
        it(`should update points when move an annotation with groupType=${groupType}`, () => {
          const initialPolygonPoints = [
            { x: 100, y: 100 },
            { x: 200, y: 200 },
            { x: 100, y: 300 },
          ];
          const newDimensionsPolygon = { left: 10, top: 10, width: 20, height: 30 };
          const polygon = {
            id: 'test-id',
            type: type,
            points: initialPolygonPoints,
            pathOffset: { x: 1, y: 1 },
            left: 2,
            top: 2,
            groupType,
            group: {},
            strokeWidth: 2,
            _calcDimensions: () => ({ left: 1, top: 1, width: 1, height: 1 }),
            calcTransformMatrix: () => [],
            canvas: {},
            resizeToScale: () => {},
          };
          const calcDimensionsSpy = jest.spyOn(polygon, '_calcDimensions').mockReturnValue(newDimensionsPolygon);
          const calcTransformMatrixSpy = jest.spyOn(polygon, 'calcTransformMatrix').mockReturnValue([1, 2]);

          const transformPointSpy = jest
            .spyOn(fabric.util, 'transformPoint')
            .mockImplementation((point, matrix) => point)
            .mockClear();

          objectEventsProcessor.onObjectsModified({ target: polygon });

          expect(calcTransformMatrixSpy).toHaveBeenCalled();
          expect(transformPointSpy).toHaveBeenCalledTimes(polygon.points.length);
          expect(polygon.points).toEqual([
            new fabric.Point(99, 99),
            new fabric.Point(199, 199),
            new fabric.Point(99, 299),
          ]);
          expect(calcDimensionsSpy).toHaveBeenCalled();
          expect(polygon.pathOffset).toEqual(
            new fabric.Point(
              newDimensionsPolygon.left + newDimensionsPolygon.width / 2,
              newDimensionsPolygon.top + newDimensionsPolygon.height / 2
            )
          );

          // left and top are not updated because polygon is  in group
          expect(polygon.left).toEqual(2);
          expect(polygon.top).toEqual(2);
        });
      });
    });
  });

  describe('onSelectionCreated events', () => {
    beforeEach(() => {
      ActiveCanvas.processEvent = { select: true } as any;
    });

    [
      // TODO: { groupType: 'highlighterLine', type: 'circle', expected: false },
      { groupType: MiscFabricGroupType.polygonWorkspaceCircle, type: 'polygonWorkspaceCircle', expected: false },
      { groupType: MiscFabricGroupType.polygonCircle, type: 'polygonCircle', expected: false },

      { groupType: MiscFabricGroupType.patternSearchBox, type: 'rectangle', expected: true },
      { groupType: AnnotationGroupType.arrow, type: 'line', expected: true },
      { groupType: AnnotationGroupType.arrow, type: 'circle', expected: true },
      { groupType: AnnotationGroupType.arrow, type: 'triangle', expected: true },
      { groupType: MiscFabricGroupType.scaleCalibration, type: 'circle', expected: true },
      { groupType: MiscFabricGroupType.scaleCalibration, type: 'line', expected: true },
      { groupType: AnnotationGroupType.polygon, type: 'polyVertex', expected: true },
      { groupType: AnnotationGroupType.polygon, type: 'polygon', expected: true },
      { groupType: AnnotationGroupType.circle, type: 'circle', expected: true },
      { groupType: AnnotationGroupType.dimension, type: 'amorphousVertex', expected: true },
      { groupType: AnnotationGroupType.dimension, type: 'line', expected: true },
      { groupType: AnnotationGroupType.freehandHighlighter, type: 'path', expected: true },
      { groupType: AnnotationGroupType.pen, type: 'path', expected: true },
      { groupType: AnnotationGroupType.lineHighlighter, type: 'line', expected: true },
      { groupType: AnnotationGroupType.linkedView, type: 'group', expected: true },
      { groupType: AnnotationGroupType.rectangularWorkspace, type: 'rectangle', expected: true },
      { groupType: AnnotationGroupType.polygonWorkspace, type: 'polygonWorkspace', expected: true },
      { groupType: AnnotationGroupType.note, type: 'stickyNote', expected: true },
      { groupType: AnnotationGroupType.lengthTakeoff, type: 'circle', expected: true },
      { groupType: AnnotationGroupType.lengthTakeoff, type: 'line', expected: true },
      { groupType: AnnotationGroupType.rectangle, type: 'rect', expected: true },
      { groupType: AnnotationGroupType.autoCountTakeoff, type: 'circle', expected: true },
      { groupType: AnnotationGroupType.manualCountTakeoff, type: 'circle', expected: true },
      { groupType: MiscFabricGroupType.legend, type: 'group', expected: true },
    ].forEach((testCase) => {
      it(`should${testCase.expected ? ' ' : ' not'} call selectObjectsByGroup for groupType: ${
        testCase.groupType
      } and type: ${testCase.type}`, () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));

        const object = {
          id: 'test-id',
          groupType: testCase.groupType,
          type: testCase.type,
          groupId: 'testGroupId',
          length: 10.596,
          area: 45.785,
        } as FabricObject;
        object.canvas = {
          getActiveObjects() {
            return [object];
          },
        } as MepCanvas;
        const event = {
          selected: [object],
          e: {
            offsetX: 10,
            offsetY: 10,
          },
        };

        objectEventsProcessor.onObjectSelected(event);

        if (testCase.expected) {
          expect(utilities.selectObjectsByGroup).toHaveBeenCalled();
          expect(utilities.displayAreaAndPerimeter).toHaveBeenCalledWith(object);
        } else {
          expect(utilities.selectObjectsByGroup).not.toHaveBeenCalled();
          expect(utilities.displayAreaAndPerimeter).not.toHaveBeenCalled();
        }

        if (
          testCase.groupType === MiscFabricGroupType.polygonWorkspaceCircle ||
          testCase.groupType === MiscFabricGroupType.polygonCircle
        ) {
          expect(sharedGraphicalTakeoffFacade.setSelectedAnnotations).not.toHaveBeenCalled();
        } else {
          expect(sharedGraphicalTakeoffFacade.setSelectedAnnotations).toHaveBeenCalledWith(['test-id'], false);
        }
      });
    });

    it('should call annotationOutlineManager.create() only with length takeoffs', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));
      jest
        .spyOn(utilities, 'selectObjectsByGroup')
        .mockReturnValueOnce([
          {
            groupId: 'length-takeoff-group-id',
            groupType: AnnotationGroupType.lengthTakeoff,
          } as FabricLengthTakeoffAnnotation,
        ])
        .mockReturnValueOnce([
          {
            groupId: 'manual-count-takeoff-group-id',
            groupType: AnnotationGroupType.manualCountTakeoff,
          } as FabricManualCountTakeoffAnnotation,
        ]);

      const lengthTakeoffLine = {
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.line,
        groupId: 'length-takeoff-group-id',
      } as FabricLengthTakeoffLineAnnotation;
      lengthTakeoffLine.canvas = {
        getActiveObjects() {
          return [lengthTakeoffLine, lengthTakeoffCircle, manualCountTakeoffCircle];
        },
      } as MepCanvas;

      const lengthTakeoffCircle = {
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.circle,
        groupId: 'length-takeoff-group-id',
      } as FabricLengthTakeoffCircleAnnotation;
      lengthTakeoffCircle.canvas = {
        getActiveObjects() {
          return [lengthTakeoffLine, lengthTakeoffCircle, manualCountTakeoffCircle];
        },
      } as MepCanvas;

      const manualCountTakeoffCircle = {
        groupType: AnnotationGroupType.manualCountTakeoff,
        type: AnnotationType.circle,
        groupId: 'manual-count-takeoff-group-id',
      } as FabricManualCountTakeoffAnnotation;
      manualCountTakeoffCircle.canvas = {
        getActiveObjects() {
          return [lengthTakeoffLine, lengthTakeoffCircle, manualCountTakeoffCircle];
        },
      } as MepCanvas;

      const event = {
        selected: [lengthTakeoffLine, lengthTakeoffCircle, manualCountTakeoffCircle],
        e: {
          offsetX: 10,
          offsetY: 10,
        },
      };

      objectEventsProcessor.onObjectSelected(event);

      expect(annotationOutlineManager.create).toHaveBeenCalledWith([
        [
          {
            groupId: 'length-takeoff-group-id',
            groupType: AnnotationGroupType.lengthTakeoff,
          } as FabricLengthTakeoffAnnotation,
        ],
      ]);
    });

    it('should create circles for each point of connectedPolygon and add its on canvas ', () => {
      const polygon = AnnotationsHelper.generateAnnotationObjects.connectedPolygon() as any as FabricPolygonAnnotation;
      polygon.canvas = {
        getActiveObjects() {
          return [polygon];
        },
      } as MepCanvas;

      const event = { selected: [polygon] };

      objectEventsProcessor.onObjectSelected(event);

      expect(ActiveCanvas.canvas.add).toHaveBeenCalled();

      const addedCirclesOnCanvas = jest
        .spyOn(ActiveCanvas.canvas, 'add')
        .mock.calls.map((obj) => obj[0] as FabricPolygonCircle);
      expect(addedCirclesOnCanvas.length).toEqual(polygon.points.length);

      addedCirclesOnCanvas.forEach((circle, index) => {
        expect(circle.polygon).toBe(polygon);
        expect(circle.type).toEqual(MiscFabricType.polygonCircle);
        expect(circle.groupType).toEqual(MiscFabricGroupType.polygonCircle);
        expect(circle.left).toEqual(polygon.points[index].x);
        expect(circle.top).toEqual(polygon.points[index].y);
        expect(circle.originX).toEqual('center');
        expect(circle.originY).toEqual('center');
        expect(circle.radius).toEqual(5);
        expect(circle.objectCaching).toEqual(false);
        expect(circle.hasBorders).toEqual(false);
        expect(circle.hasControls).toEqual(false);
      });

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      // set active object the first point of polygon workspace
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(addedCirclesOnCanvas[0]);
    });
  });

  describe('onSelectionCleared events', () => {
    beforeEach(() => {
      ActiveCanvas.processEvent = { select: true } as any;
    });

    it('should delete circles of connectedPolygon', () => {
      // build circles of connectedPolygon
      const polygon = AnnotationsHelper.generateAnnotationObjects.connectedPolygon() as any as FabricPolygonAnnotation;
      polygon.canvas = {
        getActiveObjects() {
          return [polygon];
        },
      } as MepCanvas;

      const event = { selected: [polygon] };

      objectEventsProcessor.onObjectSelected(event);

      expect(ActiveCanvas.canvas.add).toHaveBeenCalled();

      const addedCirclesOnCanvas = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls.map((obj) => obj[0]);

      objectEventsProcessor.onSelectionCleared();

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalled();

      const deletedCirclesFromCanvas = jest
        .spyOn(ActiveCanvas.canvas, 'remove')
        .mock.calls.filter((obj) => obj[0] && obj[0].type === 'polygonCircle')
        .map((obj) => obj[0]);

      expect(deletedCirclesFromCanvas.length).toEqual(addedCirclesOnCanvas.length);

      deletedCirclesFromCanvas.forEach((circle, index) => {
        expect(circle).toBe(addedCirclesOnCanvas[index]);
      });

      expect(sharedGraphicalTakeoffFacade.clearSelectedAnnotations).toHaveBeenCalled();
    });

    it('should call Utilities.clearCanvasTextObjects()', () => {
      objectEventsProcessor.onSelectionCleared();

      expect(Utilities.clearCanvasTextObjects).toHaveBeenCalled();
    });

    it('should call annotationOutlineManager.clear()', () => {
      objectEventsProcessor.onSelectionCleared();

      expect(annotationOutlineManager.clear).toHaveBeenCalled();
    });

    it('should clear the selection info', () => {
      objectEventsProcessor.onSelectionCleared();

      expect(sharedGraphicalTakeoffFacade.setSelectionInfo).toHaveBeenCalledWith(undefined);
    });
  });

  describe('onObjectMoving events', () => {
    beforeEach(() => {
      jest.resetAllMocks();
      ActiveCanvas.processEvent = { moving: true } as any;
    });

    it('should call Utilities.clearCanvasTextObjects()', () => {
      objectEventsProcessor.onObjectsModified({});

      expect(Utilities.clearCanvasTextObjects).toHaveBeenCalled();
    });

    it('should call annotationOutlineManager.clear()', () => {
      objectEventsProcessor.onObjectsMoving(<any>{});

      expect(annotationOutlineManager.clear).toHaveBeenCalled();
    });

    [
      { type: AnnotationType.polygon, groupType: AnnotationGroupType.polygon },
      { type: AnnotationType.polygon, groupType: AnnotationGroupType.areaTakeoff },
      { type: AnnotationType.polygonWorkspace, groupType: AnnotationGroupType.polygonWorkspace },
    ].forEach(({ type, groupType }) => {
      it(`should clear objectsToRemove from canvas for annotationType=${type} and groupType=${groupType}`, () => {
        const points = [{ x: 100, y: 100 }];
        const mouseDownEventArgs = { target: { canvas: {}, type: type, points, selectable: true, groupType } };
        const mouseMoveEventArgs = { target: { canvas: {}, type: type, points, selectable: true, groupType } };

        // create objectsToRemove
        objectEventsProcessor.onMouseDown(mouseDownEventArgs);
        objectEventsProcessor.onObjectsMoving(mouseMoveEventArgs);

        const circleType =
          type === AnnotationType.polygonWorkspace
            ? MiscFabricGroupType.polygonWorkspaceCircle
            : MiscFabricGroupType.polygonCircle;

        expect(ActiveCanvas.canvas.add).toHaveBeenCalledTimes(points.length);
        expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(
          expect.objectContaining({
            type: circleType,
            groupType: circleType,
            originX: 'center',
            originY: 'center',
            fill: 'green',
            radius: 5,
          })
        );

        expect(ActiveCanvas.canvas.remove).toHaveBeenCalledTimes(points.length);
        expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(
          expect.objectContaining({
            type: circleType,
            groupType: circleType,
            originX: 'center',
            originY: 'center',
            fill: 'green',
            radius: 5,
          })
        );

        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(2);
      });
    });

    describe('when polygon is not in group', () => {
      [
        { type: AnnotationType.polygon, groupType: AnnotationGroupType.polygon },
        { type: AnnotationType.polygon, groupType: AnnotationGroupType.areaTakeoff },
        { type: AnnotationType.polygonWorkspace, groupType: AnnotationGroupType.polygonWorkspace },
        { type: AnnotationType.avoidanceArea, groupType: AnnotationGroupType.avoidanceArea },
      ].forEach(({ type, groupType }) => {
        it(`should update polygon's points and position when a polygon's circle is moved for annotationType=${type} and groupType=${groupType}`, () => {
          const polygonPoints = [
            { x: 100, y: 100 },
            { x: 200, y: 200 },
            { x: 100, y: 300 },
          ];
          const newDimensionsPolygon = { left: 10, top: 10, width: 20, height: 30 };
          const polygon = {
            type: type,
            points: polygonPoints,
            pathOffset: { x: 1, y: 1 },
            left: 2,
            top: 2,
            groupType,
            strokeWidth: 2,
            _calcDimensions: () => ({ left: 1, top: 1, width: 1, height: 1 }),
          };
          const calcDimensionsSpy = jest.spyOn(polygon, '_calcDimensions').mockReturnValue(newDimensionsPolygon);
          const circleType =
            type === AnnotationType.polygonWorkspace
              ? MiscFabricGroupType.polygonWorkspaceCircle
              : type === AnnotationType.avoidanceArea
                ? MiscFabricGroupType.avoidanceAreaCircle
                : MiscFabricGroupType.polygonCircle;
          const circleIndex = 2;
          const circlePolygon = {
            id: circleIndex,
            type: circleType,
            polygon: polygon,
            canvas: {},
            getCenterPoint: () => ({ x: 1, y: 1 }),
          };
          const circleCenter = { x: 150, y: 250 };
          const getCenterPointSpy = jest.spyOn(circlePolygon, 'getCenterPoint').mockReturnValue(circleCenter);

          objectEventsProcessor.onObjectsMoving({ target: circlePolygon });

          expect(getCenterPointSpy).toHaveBeenCalled();
          expect(polygon.points[circleIndex]).toEqual(circleCenter);
          expect(calcDimensionsSpy).toHaveBeenCalled();
          expect(polygon.pathOffset).toEqual(
            new fabric.Point(
              newDimensionsPolygon.left + newDimensionsPolygon.width / 2,
              newDimensionsPolygon.top + newDimensionsPolygon.height / 2
            )
          );

          // left and top are updated because polygon is not in group
          expect(polygon.left).toEqual(newDimensionsPolygon.left - polygon.strokeWidth / 2);
          expect(polygon.top).toEqual(newDimensionsPolygon.top - polygon.strokeWidth / 2);

          if (circleType === MiscFabricGroupType.polygonCircle) {
            expect(calculate.setAndRenderPolygonArea).toHaveBeenCalled();
            expect(calculate.setAndRenderPolygonPerimeter).toHaveBeenCalled();
          } else {
            expect(calculate.setAndRenderPolygonArea).not.toHaveBeenCalled();
            expect(calculate.setAndRenderPolygonPerimeter).not.toHaveBeenCalled();
          }
        });
      });
    });
  });

  describe('onMouseDown events', () => {
    beforeEach(() => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));
    });

    [
      { groupType: AnnotationGroupType.polygon, type: AnnotationType.polygon },
      { groupType: AnnotationGroupType.areaTakeoff, type: AnnotationType.polygon },
      { groupType: AnnotationGroupType.polygonWorkspace, type: AnnotationType.polygonWorkspace },
      { groupType: AnnotationGroupType.avoidanceArea, type: AnnotationType.avoidanceArea },
    ].forEach(({ groupType, type }) => {
      it(`should create circles for annotation type: ${type} and group type: ${groupType}`, () => {
        const polygon = AnnotationsHelper.generateAnnotationObject({
          groupType,
          type,
          points: [
            { x: 590, y: 410 },
            { x: 510, y: 430 },
            { x: 530, y: 490 },
            { x: 630, y: 505 },
          ],
        }) as any as FabricPolygonAnnotation | FabricPolygonWorkspaceAnnotation | FabricAvoidanceAreaAnnotation;

        objectEventsProcessor.onMouseDown({ target: polygon });

        expect((ActiveCanvas.canvas.add as jest.Mock).mock.calls.length).toEqual(polygon.points.length);
        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();

        const firstCircle = (ActiveCanvas.canvas.add as jest.Mock).mock.calls[0][0];
        expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(firstCircle);
      });
    });

    [
      { groupType: AnnotationGroupType.polygon, type: AnnotationType.polygon },
      { groupType: AnnotationGroupType.areaTakeoff, type: AnnotationType.polygon },
      { groupType: AnnotationGroupType.polygonWorkspace, type: AnnotationType.polygonWorkspace },
      { groupType: AnnotationGroupType.avoidanceArea, type: AnnotationType.avoidanceArea },
    ].forEach(({ groupType, type }) => {
      it(`should NOT build circles for annotation type: ${type} and group type: ${groupType} if it is not selectable`, () => {
        const polygon = AnnotationsHelper.generateAnnotationObject({
          groupType,
          type,
          points: [
            { x: 590, y: 410 },
            { x: 510, y: 430 },
            { x: 530, y: 490 },
            { x: 630, y: 505 },
          ],
        }) as any as FabricPolygonAnnotation | FabricPolygonWorkspaceAnnotation | FabricAvoidanceAreaAnnotation;
        polygon.selectable = false;

        objectEventsProcessor.onMouseDown({ target: polygon });

        expect((ActiveCanvas.canvas.add as jest.Mock).mock.calls.length).toEqual(0);
        expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
        expect(ActiveCanvas.canvas.setActiveObject).not.toHaveBeenCalled();
      });
    });

    [
      { groupType: AnnotationGroupType.polygon, type: AnnotationType.polygon },
      { groupType: AnnotationGroupType.areaTakeoff, type: AnnotationType.polygon },
      { groupType: AnnotationGroupType.polygonWorkspace, type: AnnotationType.polygonWorkspace },
      { groupType: AnnotationGroupType.avoidanceArea, type: AnnotationType.avoidanceArea },
    ].forEach(({ groupType, type }) => {
      it(`should setActiveObject the first circle of ${groupType}`, () => {
        const polygon = AnnotationsHelper.generateAnnotationObject({
          groupType,
          type,
          points: [
            { x: 590, y: 410 },
            { x: 510, y: 430 },
            { x: 530, y: 490 },
            { x: 630, y: 505 },
          ],
        }) as any as FabricPolygonAnnotation | FabricPolygonWorkspaceAnnotation | FabricAvoidanceAreaAnnotation;

        // build circles of connectedPolygon
        objectEventsProcessor.onMouseDown({ target: polygon });

        expect((ActiveCanvas.canvas.add as jest.Mock).mock.calls.length).toEqual(polygon.points.length);
        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();

        const firstCircle = (ActiveCanvas.canvas.add as jest.Mock).mock.calls[0][0];
        expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(firstCircle);
      });
    });
  });

  describe('onMouseDown events to check legend sort', () => {
    let legend;
    beforeEach(() => {
      legend = AnnotationsHelper.generateAnnotationObjects.legend();
    });

    it('should invoke sortLegend call back', () => {
      const subTargets = [{ id: 'columnHeaderId' }];
      objectEventsProcessor.onMouseDown({ target: legend, subTargets: subTargets });

      expect(legendProcessor.sortLegend).toHaveBeenCalledWith('columnHeaderId', { id: 'loaded-drawing-id' } as Drawing);
    });

    [null, undefined].forEach((item) => {
      it('should not invoke sortLegend without target', () => {
        objectEventsProcessor.onMouseDown({ target: item });
        expect(legendProcessor.sortLegend).not.toHaveBeenCalled();
      });
    });

    it('should not invoke sortLegend with not selectable target', () => {
      legend.selectable = false;
      objectEventsProcessor.onMouseDown({ target: legend });

      expect(legendProcessor.sortLegend).not.toHaveBeenCalled();
    });

    it('should not invoke sortLegend if target is not legend', () => {
      legend.groupType = AnnotationGroupType.areaTakeoff;
      objectEventsProcessor.onMouseDown({ target: legend });

      expect(legendProcessor.sortLegend).not.toHaveBeenCalled();
    });
  });

  describe('onMouseDoubleClick', () => {
    const GROUP_ID = 'test-group-id';

    const getGroup = (groupId) => spyResults.Selector.getObjectGroup[groupId];
    beforeEach(function () {
      jest.spyOn(fabric, 'ActiveSelection').mockImplementation(function (objects, args) {
        Object.assign(this, args);
        this.type = 'mockActiveSelection';
        this._objects = [...objects];
        this.getObjects = () => this._objects;
      } as any);
      spyResults.Selector.getObjectGroup[GROUP_ID] = AnnotationsHelper.generateAnnotationObjects_connectedLine(
        3,
        GROUP_ID
      );
    });
    it('should multi select group of target object', () => {
      const e = { target: getGroup(GROUP_ID)[3] };

      objectEventsProcessor.onMouseDoubleClick(e);

      expect(sharedGraphicalTakeoffFacade.selectAnnotationsByGroupIds).toHaveBeenCalledWith([GROUP_ID]);
    });

    it('should multi select group of target object group', () => {
      const e = { target: new fabric.ActiveSelection([getGroup(GROUP_ID)[2]]) };

      objectEventsProcessor.onMouseDoubleClick(e);

      expect(sharedGraphicalTakeoffFacade.selectAnnotationsByGroupIds).toHaveBeenCalledWith([GROUP_ID]);
    });

    it('should not multi select if target does not have group', function () {
      const objects = AnnotationsHelper.generateAnnotationObjects_circles(1, { groupId: null });

      const e = { target: objects[0] };
      objectEventsProcessor.onMouseDoubleClick(e);

      expect(sharedGraphicalTakeoffFacade.selectAnnotationsByGroupIds).not.toHaveBeenCalled();
    });

    it('should not select if target group type is stickyNote', function () {
      const object = AnnotationsHelper.generateAnnotationObjects_stickyNotes();

      const e = { target: object };
      objectEventsProcessor.onMouseDoubleClick(e);

      expect(sharedGraphicalTakeoffFacade.selectAnnotationsByGroupIds).not.toHaveBeenCalled();
    });
  });

  describe('onObjectSelected', () => {
    it('should call the pendingSelectionManager to see if there is any pending selection and if so verify that selection and if valid call completeSelection', () => {
      jest.spyOn(pendingSelectionManager, 'anyPendingSelection').mockReturnValue(true);
      jest.spyOn(pendingSelectionManager, 'verifySelection').mockReturnValue(true);
      jest.spyOn(pendingSelectionManager, 'completeSelection').mockReturnValue();

      const object = {
        groupType: AnnotationGroupType.manualCountTakeoff,
        type: AnnotationType.circle,
        groupId: 'testGroupId',
        length: 10.596,
        area: 45.785,
      } as FabricManualCountTakeoffAnnotation;
      object.canvas = {
        getActiveObjects() {
          return [object];
        },
      } as MepCanvas;

      const event = {
        selected: [object],
        e: {
          offsetX: 10,
          offsetY: 10,
        },
      };

      objectEventsProcessor.onObjectSelected(event);

      expect(pendingSelectionManager.anyPendingSelection).toHaveBeenCalled();
      expect(pendingSelectionManager.verifySelection).toHaveBeenCalledWith([object]);
      expect(pendingSelectionManager.completeSelection).toHaveBeenCalledWith(object);
    });

    it('should not call verify or complete on the pendingSelectionManager if no selection is pending', () => {
      jest.spyOn(pendingSelectionManager, 'anyPendingSelection').mockReturnValue(false);
      jest.spyOn(pendingSelectionManager, 'verifySelection');
      jest.spyOn(pendingSelectionManager, 'completeSelection');

      const object = {
        groupType: AnnotationGroupType.manualCountTakeoff,
        type: AnnotationType.circle,
        groupId: 'testGroupId',
        length: 10.596,
        area: 45.785,
      } as FabricManualCountTakeoffAnnotation;
      object.canvas = {
        getActiveObjects() {
          return [object];
        },
      } as MepCanvas;

      const event = {
        selected: [object],
        e: {
          offsetX: 10,
          offsetY: 10,
        },
      };

      objectEventsProcessor.onObjectSelected(event);

      expect(pendingSelectionManager.anyPendingSelection).toHaveBeenCalled();
      expect(pendingSelectionManager.verifySelection).not.toHaveBeenCalled();
      expect(pendingSelectionManager.completeSelection).not.toHaveBeenCalled();
    });

    it('should call discardActiveObject on teh canvas if there is a selection pending but verifySelection returned false', () => {
      jest.spyOn(pendingSelectionManager, 'anyPendingSelection').mockReturnValue(true);
      jest.spyOn(pendingSelectionManager, 'verifySelection').mockReturnValue(false);
      jest.spyOn(pendingSelectionManager, 'completeSelection');

      const object = {
        groupType: AnnotationGroupType.manualCountTakeoff,
        type: AnnotationType.circle,
        groupId: 'testGroupId',
        length: 10.596,
        area: 45.785,
      } as FabricManualCountTakeoffAnnotation;
      object.canvas = {
        discardActiveObject: jest.fn().mockName('discardActiveObject') as any,
        getActiveObjects() {
          return [object];
        },
      } as MepCanvas;

      const event = {
        selected: [object],
        e: {
          offsetX: 10,
          offsetY: 10,
        },
      };

      objectEventsProcessor.onObjectSelected(event);

      expect(pendingSelectionManager.anyPendingSelection).toHaveBeenCalled();
      expect(pendingSelectionManager.verifySelection).toHaveBeenCalledWith([object]);
      expect(pendingSelectionManager.completeSelection).not.toHaveBeenCalled();
      expect(object.canvas.discardActiveObject).toHaveBeenCalled();
    });

    it('should set the selection info with mouse coords', () => {
      const annotationGroup = {
        groupType: AnnotationGroupType.manualCountTakeoff,
        type: AnnotationType.circle,
        groupId: 'annotation-group-id',
        length: 10.596,
        area: 45.785,
      } as FabricManualCountTakeoffAnnotation;
      annotationGroup.canvas = {
        discardActiveObject: jest.fn().mockName('discardActiveObject') as any,
        getActiveObjects() {
          return [annotationGroup];
        },
        width: 100,
        height: 200,
      } as MepCanvas;

      const e = Object.create(MouseEvent.prototype);
      Object.defineProperty(e, 'offsetX', { value: 10 });
      Object.defineProperty(e, 'offsetY', { value: 15 });

      const event = {
        selected: [annotationGroup],
        e,
      };

      objectEventsProcessor.onObjectSelected(event);

      expect(sharedGraphicalTakeoffFacade.setSelectionInfo).toHaveBeenCalledWith({
        groupId: 'annotation-group-id',
        coords: { x: 10, y: 15 },
      });
    });

    it('should set the selection info with the center of the canvas when mouse coords are not available', () => {
      const annotationGroup = {
        groupType: AnnotationGroupType.manualCountTakeoff,
        type: AnnotationType.circle,
        groupId: 'annotation-group-id',
        length: 10.596,
        area: 45.785,
      } as FabricManualCountTakeoffAnnotation;
      annotationGroup.canvas = {
        discardActiveObject: jest.fn().mockName('discardActiveObject') as any,
        getActiveObjects() {
          return [annotationGroup];
        },
        width: 100,
        height: 200,
      } as MepCanvas;

      const event = {
        selected: [annotationGroup],
      };

      objectEventsProcessor.onObjectSelected(event);

      expect(sharedGraphicalTakeoffFacade.setSelectionInfo).toHaveBeenCalledWith({
        groupId: 'annotation-group-id',
        coords: { x: 50, y: 100 },
      });
    });

    describe('updateSelectedMatches', () => {
      beforeEach(() => {
        jest.spyOn(autocountApi, 'activeContext').mockReturnValue({
          type: AutocountContextType.ReviewingOnDrawing,
        } as AutocountContext);
      });

      it('should do not call updateSelectedMatches if selected objects are not review circles', () => {
        const manualCountObject = {
          groupType: AnnotationGroupType.manualCountTakeoff,
          type: AnnotationType.circle,
          groupId: 'testGroupId',
        } as FabricObject;

        manualCountObject.canvas = {
          getActiveObjects() {
            return [manualCountObject];
          },
          discardActiveObject: jest.fn().mockName('discardActiveObject') as any,
          requestRenderAll: jest.fn().mockName('requestRenderAll') as any,
        } as MepCanvas;

        const event = {
          selected: [manualCountObject],
          e: {
            offsetX: 10,
            offsetY: 10,
          },
        };

        objectEventsProcessor.onObjectSelected(event);

        expect(utilities.setObjectSpecialStyle).not.toHaveBeenCalled();
        expect(autocountApi.updateSelectedMatches).not.toHaveBeenCalled();
        expect(manualCountObject.canvas.discardActiveObject).toHaveBeenCalledOnce();
        expect(manualCountObject.canvas.requestRenderAll).toHaveBeenCalledOnce();
      });

      it('should call updateSelectedMatches if selected objects are review circles', () => {
        const reviewCircle: FabricReviewCircle = {
          groupType: MiscFabricGroupType.reviewCircle,
          type: AnnotationType.circle,
          groupId: 'testGroupId',
          counted: false,
          selected: false,
          searchId: 'test-search-id',
          className: 'test-class-name',
        } as FabricReviewCircle;

        reviewCircle.canvas = {
          getActiveObjects() {
            return [reviewCircle];
          },
          discardActiveObject: jest.fn().mockName('discardActiveObject') as any,
          requestRenderAll: jest.fn().mockName('requestRenderAll') as any,
        } as MepCanvas;

        const event = {
          selected: [reviewCircle],
          e: {
            offsetX: 10,
            offsetY: 10,
          },
        };

        objectEventsProcessor.onObjectSelected(event);

        expect(utilities.setObjectSpecialStyle).toHaveBeenCalledExactlyOnceWith(expect.objectContaining(reviewCircle));
        expect(autocountApi.updateSelectedMatches).toHaveBeenCalledExactlyOnceWith([
          {
            searchId: 'test-search-id',
            className: 'test-class-name',
            selected: true,
          },
        ]);
        expect(reviewCircle.canvas.discardActiveObject).toHaveBeenCalledOnce();
        expect(reviewCircle.canvas.requestRenderAll).toHaveBeenCalledOnce();
      });

      it('should call updateSelectedMatches for review circles which are not counted', () => {
        const uncountedReviewCircle: FabricReviewCircle = {
          groupType: MiscFabricGroupType.reviewCircle,
          type: AnnotationType.circle,
          groupId: 'testGroupId',
          selected: true,
          counted: false,
          searchId: 'uncounted-test-search-id',
          className: 'uncounted-test-class-name',
        } as FabricReviewCircle;
        const uncountedNotSelectedReviewCircle: FabricReviewCircle = {
          groupType: MiscFabricGroupType.reviewCircle,
          type: AnnotationType.circle,
          groupId: 'testGroupId',
          selected: false,
          counted: false,
          searchId: 'uncounted-not-selected-test-search-id',
          className: 'uncounted-not-selected-test-class-name',
        } as FabricReviewCircle;
        const countedReviewCircle: FabricReviewCircle = {
          groupType: MiscFabricGroupType.reviewCircle,
          type: AnnotationType.circle,
          groupId: 'testGroupId',
          selected: true,
          counted: true,
          searchId: 'counted-test-search-id',
          className: 'counted-test-class-name',
        } as FabricReviewCircle;

        uncountedReviewCircle.canvas =
          uncountedNotSelectedReviewCircle.canvas =
          countedReviewCircle.canvas =
            {
              getActiveObjects() {
                return [uncountedReviewCircle, uncountedNotSelectedReviewCircle, countedReviewCircle];
              },
              discardActiveObject: jest.fn().mockName('discardActiveObject') as any,
              requestRenderAll: jest.fn().mockName('requestRenderAll') as any,
            } as MepCanvas;

        const event = {
          selected: [uncountedReviewCircle, uncountedNotSelectedReviewCircle, countedReviewCircle],
          e: {
            offsetX: 10,
            offsetY: 10,
          },
        };

        objectEventsProcessor.onObjectSelected(event);

        expect(utilities.setObjectSpecialStyle).toHaveBeenCalledTimes(2);
        expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(expect.objectContaining(uncountedReviewCircle));
        expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(
          expect.objectContaining(uncountedNotSelectedReviewCircle)
        );

        expect(autocountApi.updateSelectedMatches).toHaveBeenCalledExactlyOnceWith([
          {
            searchId: 'uncounted-test-search-id',
            className: 'uncounted-test-class-name',
            selected: true,
          },
          {
            searchId: 'uncounted-not-selected-test-search-id',
            className: 'uncounted-not-selected-test-class-name',
            selected: true,
          },
        ]);

        expect(uncountedReviewCircle.canvas.discardActiveObject).toHaveBeenCalledOnce();
        expect(uncountedReviewCircle.canvas.requestRenderAll).toHaveBeenCalledOnce();
      });

      it('should not call updateSelectedMatches for review circles which are counted', () => {
        const countedReviewCircle: FabricReviewCircle = {
          groupType: MiscFabricGroupType.reviewCircle,
          type: AnnotationType.circle,
          groupId: 'testGroupId',
          selected: true,
          counted: true,
          searchId: 'counted-test-search-id',
          className: 'counted-test-class-name',
        } as FabricReviewCircle;

        countedReviewCircle.canvas = {
          getActiveObjects() {
            return [countedReviewCircle];
          },
          discardActiveObject: jest.fn().mockName('discardActiveObject') as any,
          requestRenderAll: jest.fn().mockName('requestRenderAll') as any,
        } as MepCanvas;

        const event = {
          selected: [countedReviewCircle],
          e: {
            offsetX: 10,
            offsetY: 10,
          },
        };

        objectEventsProcessor.onObjectSelected(event);

        expect(utilities.setObjectSpecialStyle).not.toHaveBeenCalled();
        expect(autocountApi.updateSelectedMatches).not.toHaveBeenCalled();
        expect(countedReviewCircle.canvas.discardActiveObject).toHaveBeenCalledOnce();
        expect(countedReviewCircle.canvas.requestRenderAll).toHaveBeenCalledOnce();
      });
    });
  });

  describe('handleEndpointSelection', () => {
    let canvas;
    beforeEach(() => {
      canvas = ActiveCanvas.canvas;
      jest.spyOn(ActiveCanvas.canvas, 'discardActiveObject').mockImplementation();
      jest.spyOn(sharedGraphicalTakeoffFacade, 'isSelectingEndpointOnDrawing').mockReturnValue(true);
    });
    it('should show warning and discard active object if object does not have endPoint property', () => {
      const objectWithoutEndpoint = { id: 'test-id', canvas } as FabricObject;

      jest.spyOn(canvas, 'getActiveObjects').mockReturnValue([objectWithoutEndpoint]);

      objectEventsProcessor.onObjectSelected({ selected: [objectWithoutEndpoint] });

      expect(mepToastService.warning).toHaveBeenCalledWith(
        'sharedGraphicalTakeoffFeature.autoBranchingRoutes.toast.validEndPoint'
      );
      expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalled();
      expect(autoBranchingManager.connectPointsToEndpoint).not.toHaveBeenCalled();
    });
    it('should show warning and discard active object when object has endPoint empty', () => {
      const objectWithFalseEndpoint = { id: 'test-id', canvas } as FabricObject;

      jest.spyOn(canvas, 'getActiveObjects').mockReturnValue([objectWithFalseEndpoint]);

      Object.assign(objectWithFalseEndpoint, { endPoint: '' });

      objectEventsProcessor.onObjectSelected({ selected: [objectWithFalseEndpoint] });

      expect(mepToastService.warning).toHaveBeenCalledWith(
        'sharedGraphicalTakeoffFeature.autoBranchingRoutes.toast.validEndPoint'
      );
      expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalled();
      expect(autoBranchingManager.connectPointsToEndpoint).not.toHaveBeenCalled();
    });

    it('should show warning and discard active object when clicked endpoint is in start points list', () => {
      const clickedEndpoint = { id: 'testId1', canvas } as FabricObject;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'startPointsForConnection').mockReturnValue(['testId1', 'testId1']);

      Object.assign(clickedEndpoint, { endPoint: 'testEndpoint1' });

      jest.spyOn(canvas, 'getActiveObjects').mockReturnValue([clickedEndpoint]);

      objectEventsProcessor.onObjectSelected({ selected: [clickedEndpoint] });

      expect(mepToastService.warning).toHaveBeenCalledWith(
        'sharedGraphicalTakeoffFeature.autoBranchingRoutes.toast.validEndPoint'
      );
      expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalled();
      expect(autoBranchingManager.connectPointsToEndpoint).not.toHaveBeenCalled();
    });

    it('should connect points to endpoint, cancel select mode, and discard active object when valid endpoint is selected', () => {
      const validEndpoint = { id: 'testId3', canvas } as FabricObject;
      Object.assign(validEndpoint, { endPoint: 'testEndpoint1' });
      const startPointIds = ['start1', 'start2'];
      jest.spyOn(sharedGraphicalTakeoffFacade, 'startPointsForConnection').mockReturnValue(startPointIds);

      jest.spyOn(canvas, 'getActiveObjects').mockReturnValue([validEndpoint]);

      objectEventsProcessor.onObjectSelected({ selected: [validEndpoint] });

      expect(autoBranchingManager.connectPointsToEndpoint).toHaveBeenCalledWith(startPointIds, 'testId3');
      expect(sharedGraphicalTakeoffFacade.cancelSelectEndpointMode).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalled();
      expect(mepToastService.warning).not.toHaveBeenCalled();
    });
  });
});
