import { TestBed } from '@angular/core/testing';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import {
  CANVAS_CALLBACK_NAME,
  CanvasTool,
  FabricCountTakeoffAnnotation,
  FabricLengthTakeoffCircleAnnotation,
  FabricManualCountTakeoffAnnotation,
  FabricObject,
  FabricPolygonAnnotation,
  FabricPolygonCircle,
  MiscFabricGroupType,
  MiscFabricType,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import Constants, { MODES } from '../config/constants';
import { AnnotationDeleteProcessor } from '../core/annotation-delete.processor';
import AnnotationOutlineManager from '../core/annotation-outline.manager';
import { AnnotationObjectStyler } from '../core/annotation.object.styler';
import Calculate from '../core/calculate';
import CallbackInvoker from '../core/callback-invoker';
import DataSerializer from '../core/data-serializer';
import PendingSelectionManager from '../core/pending-selection.manager';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import WorkspaceUtil from '../core/utilities.workspace';
import { ObjectEventsProcessor } from './object-events.processor';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { MepCanvas } from 'fabric/fabric-impl';

const { GROUP_TYPE } = AnnotationsConstants;

describe('ObjectEventsProcessor', () => {
  let objectEventsProcessor: ObjectEventsProcessor;
  let annotationDeleteProcessor: AnnotationDeleteProcessor;
  let annotationObjectStyler: AnnotationObjectStyler;
  let dataSerializer: DataSerializer;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;
  let pendingSelectionManager: PendingSelectionManager;
  let annotationOutlineManager: AnnotationOutlineManager;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();
  });

  let spyResults;
  beforeEach(() => {
    spyResults = {
      Selector: {
        getObjectGroup: [],
      },
    };

    annotationDeleteProcessor = MockService(AnnotationDeleteProcessor);
    spyOnAllFunctions(annotationDeleteProcessor);

    annotationObjectStyler = MockService(AnnotationObjectStyler);
    spyOnAllFunctions(annotationObjectStyler);

    ActiveMode.mode.name = MODES.select;

    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);
    spyOn(Utilities, 'clearCanvasTextObjects');
    spyOn(Utilities, 'displayAreaAndPerimeter');

    workspaceUtil = MockService(WorkspaceUtil);
    spyOnAllFunctions(workspaceUtil);

    pendingSelectionManager = <any>{
      anyPendingSelection() {
        return false;
      },
      verifySelection(object) {
        return false;
      },
      completeSelection(object) {
        return;
      },
    };

    annotationOutlineManager = MockService(AnnotationOutlineManager);
    spyOnAllFunctions(annotationOutlineManager);

    spyOn(ActiveCanvas.circleAreaText, 'set');
    spyOn(ActiveCanvas.circleLengthText, 'set');
    spyOn(ActiveCanvas.rectangleAreaText, 'set');
    spyOn(ActiveCanvas.rectangleLengthText, 'set');

    spyOn(Calculate, 'setAndRenderPolygonArea');
    spyOn(Calculate, 'setAndRenderPolygonPerimeter');

    CallbackInvoker.invoke = () => {};
    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeLegend');

    spyOn(Selector, 'getObjectGroup').and.callFake((groupId) => spyResults.Selector.getObjectGroup[groupId] || []);

    (workspaceUtil.updateWorkspaceOnObjects as jasmine.Spy).and.callFake((modifiedObjects) => new Set(modifiedObjects));

    objectEventsProcessor = TestBed.configureTestingModule({
      providers: [
        {
          provide: AnnotationDeleteProcessor,
          useValue: annotationDeleteProcessor,
        },
        {
          provide: AnnotationObjectStyler,
          useValue: annotationObjectStyler,
        },
        {
          provide: DataSerializer,
          useValue: dataSerializer,
        },
        {
          provide: Utilities,
          useValue: utilities,
        },
        {
          provide: WorkspaceUtil,
          useValue: workspaceUtil,
        },
        {
          provide: PendingSelectionManager,
          useValue: pendingSelectionManager,
        },
        {
          provide: AnnotationOutlineManager,
          useValue: annotationOutlineManager,
        },
      ],
    }).inject(ObjectEventsProcessor);
  });

  describe('onKeyUp', () => {
    describe('Delete', () => {
      it('should delete active objects but NOT remove group, if Shift key is NOT pressed', () => {
        const e = { which: Constants.KEY_CODES.Delete, shiftKey: false };
        objectEventsProcessor.onKeyUp(e);

        expect(CallbackInvoker.invoke).not.toHaveBeenCalled();
        expect(annotationDeleteProcessor.deleteActiveObjects).toHaveBeenCalledWith(false);
      });

      it('should delete active objects and remove group, if Shift key is pressed', () => {
        const e = { which: Constants.KEY_CODES.Delete, shiftKey: true };
        objectEventsProcessor.onKeyUp(e);

        expect(CallbackInvoker.invoke).not.toHaveBeenCalled();
        expect(annotationDeleteProcessor.deleteActiveObjects).toHaveBeenCalledWith(true);
      });
    });
  });

  describe('onObjectsModified events', () => {
    beforeEach(() => {
      ActiveMode.mode = {} as any;
      ActiveCanvas.processEvent = {} as any;
    });

    it('should call Utilities.clearCanvasTextObjects()', () => {
      objectEventsProcessor.onObjectsModified({});

      expect(Utilities.clearCanvasTextObjects).toHaveBeenCalled();
    });

    it('should not call Utilities.clearCanvasTextObjects() when pan mode is set', () => {
      ActiveMode.mode.name = MODES.pan;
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
            });
            spyResults.Selector.getObjectGroup['test-group-id'] = [eventTarget];

            const args = { target: eventTarget };

            objectEventsProcessor.onObjectsModified(args);
            expect(dataSerializer.saveObjects).toHaveBeenCalledWith([eventTarget] as any[], { notify: false });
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
          expect(dataSerializer.saveObjects).toHaveBeenCalledWith([eventTarget], { notify: true });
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
          } as FabricPolygonCircle;
          spyResults.Selector.getObjectGroup['test-group-id'] = [eventTarget];

          const args = { target: eventTarget };

          objectEventsProcessor.onObjectsModified(args);
          expect(dataSerializer.saveObjects).toHaveBeenCalledWith([eventTarget.polygon], { notify: false });
        });
      });

      it('should not save scale calibration circle', () => {
        const circle = AnnotationsHelper.generateAnnotationObjects_circles(1, {
          groupType: MiscFabricGroupType.scaleCalibration,
        })[0];

        const args = { target: circle };

        objectEventsProcessor.onObjectsModified(args);
        expect(dataSerializer.saveObjects).not.toHaveBeenCalled();
      });

      it('should not save scale calibration line', () => {
        const line = AnnotationsHelper.generateAnnotationObjects_lines(1, {
          groupType: MiscFabricGroupType.scaleCalibration,
        })[0];

        const args = { target: line };

        objectEventsProcessor.onObjectsModified(args);
        expect(dataSerializer.saveObjects).not.toHaveBeenCalled();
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
  });

  describe('onSelectionCreated events', () => {
    beforeEach(() => {
      ActiveCanvas.processEvent = { select: true } as any;
    });

    [
      // TODO: { groupType: 'highlighterLine', type: 'circle', expected: false },
      { groupType: GROUP_TYPE.polygonWorkspaceCircle, type: 'polygonWorkspaceCircle', expected: false },
      { groupType: GROUP_TYPE.polygonCircle, type: 'polygonCircle', expected: false },

      { groupType: MiscFabricGroupType.patternSearchBox, type: 'rectangle', expected: true },
      { groupType: GROUP_TYPE.arrow, type: 'line', expected: true },
      { groupType: GROUP_TYPE.arrow, type: 'circle', expected: true },
      { groupType: GROUP_TYPE.arrow, type: 'triangle', expected: true },
      { groupType: MiscFabricGroupType.scaleCalibration, type: 'circle', expected: true },
      { groupType: MiscFabricGroupType.scaleCalibration, type: 'line', expected: true },
      { groupType: GROUP_TYPE.connectedPolygon, type: 'polyVertex', expected: true },
      { groupType: GROUP_TYPE.connectedPolygon, type: 'polygon', expected: true },
      { groupType: GROUP_TYPE.circle, type: 'circle', expected: true },
      { groupType: GROUP_TYPE.dimensionLine, type: 'amorphousVertex', expected: true },
      { groupType: GROUP_TYPE.dimensionLine, type: 'line', expected: true },
      { groupType: GROUP_TYPE.highlighter, type: 'path', expected: true },
      { groupType: GROUP_TYPE.highlighterLine, type: 'line', expected: true },
      { groupType: GROUP_TYPE.linkedView, type: 'group', expected: true },
      { groupType: GROUP_TYPE.rectangleWorkspace, type: 'rectangle', expected: true },
      { groupType: GROUP_TYPE.polygonWorkspace, type: 'polygonWorkspace', expected: true },
      { groupType: GROUP_TYPE.stickyNote, type: 'stickyNote', expected: true },
      { groupType: GROUP_TYPE.connectedLine, type: 'circle', expected: true },
      { groupType: GROUP_TYPE.connectedLine, type: 'line', expected: true },
      { groupType: GROUP_TYPE.rectangle, type: 'rect', expected: true },
      { groupType: GROUP_TYPE.searchResults, type: 'circle', expected: true },
      { groupType: GROUP_TYPE.pointGroup, type: 'circle', expected: true },
      { groupType: MiscFabricGroupType.legend, type: 'group', expected: true },
    ].forEach((testCase) => {
      it(`should${testCase.expected ? ' ' : ' not'} call selectObjectsByGroup for groupType: ${
        testCase.groupType
      } and type: ${testCase.type}`, () => {
        ActiveTool.setTool({ name: '' } as CanvasTool);

        const object = {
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
          expect(Utilities.displayAreaAndPerimeter).toHaveBeenCalledWith(object);
        } else {
          expect(utilities.selectObjectsByGroup).not.toHaveBeenCalled();
          expect(Utilities.displayAreaAndPerimeter).not.toHaveBeenCalled();
        }

        if (
          testCase.groupType === GROUP_TYPE.polygonWorkspaceCircle ||
          testCase.groupType === GROUP_TYPE.polygonCircle
        ) {
          expect(CallbackInvoker.invoke).not.toHaveBeenCalled();
        } else {
          expect(CallbackInvoker.invoke).toHaveBeenCalledWith(
            jasmine.objectContaining({ name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack })
          );
        }
      });
    });

    [
      { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.circle },
      { groupType: AnnotationGroupType.lengthTakeoff, type: AnnotationType.line },
    ].forEach((testCase) => {
      it(`should call annotationOutlineManager.create() for groupType: ${testCase.groupType} and type: ${testCase.type}`, () => {
        ActiveTool.setTool({ name: '' } as CanvasTool);

        (utilities.selectObjectsByGroup as jasmine.Spy).and.returnValue({ groupId: 'testGroupId' });

        const object = {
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

        expect(annotationOutlineManager.create).toHaveBeenCalled();
      });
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

      const addedCirclesOnCanvas = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all().map((obj) => obj.args[0]);
      expect(addedCirclesOnCanvas.length).toEqual(polygon.points.length);

      addedCirclesOnCanvas.forEach((circle, index) => {
        expect(circle.polygon).toBe(polygon);
        expect(circle.type).toEqual('polygonCircle');
        expect(circle.groupType).toEqual(GROUP_TYPE.polygonCircle);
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

      const addedCirclesOnCanvas = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all().map((obj) => obj.args[0]);

      objectEventsProcessor.onSelectionCleared();

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalled();

      const deletedCirclesFromCanvas = (ActiveCanvas.canvas.remove as jasmine.Spy).calls
        .all()
        .filter((obj) => obj.args[0] && obj.args[0].type === 'polygonCircle')
        .map((obj) => obj.args[0]);

      expect(deletedCirclesFromCanvas.length).toEqual(addedCirclesOnCanvas.length);

      deletedCirclesFromCanvas.forEach((circle, index) => {
        expect(circle).toBe(addedCirclesOnCanvas[index]);
      });

      expect(CallbackInvoker.invoke).toHaveBeenCalledWith(
        jasmine.objectContaining({ name: CANVAS_CALLBACK_NAME.selectionClearedCallBack })
      );
    });

    it('should call Utilities.clearCanvasTextObjects()', () => {
      objectEventsProcessor.onSelectionCleared();

      expect(Utilities.clearCanvasTextObjects).toHaveBeenCalled();
    });

    it('should call annotationOutlineManager.clear()', () => {
      objectEventsProcessor.onSelectionCleared();

      expect(annotationOutlineManager.clear).toHaveBeenCalled();
    });
  });

  describe('onObjectMoving events', () => {
    beforeEach(() => {
      ActiveCanvas.processEvent = { moving: true } as any;
      ActiveTool.setTool({ name: '' } as CanvasTool);
    });

    it('should call Utilities.clearCanvasTextObjects()', () => {
      objectEventsProcessor.onObjectsModified({});

      expect(Utilities.clearCanvasTextObjects).toHaveBeenCalled();
    });

    it('should call annotationOutlineManager.clear()', () => {
      objectEventsProcessor.onObjectsMoving(<any>{});

      expect(annotationOutlineManager.clear).toHaveBeenCalled();
    });

    describe('polygon', () => {
      let connectedPolygon;
      let connectedPolygonCircle: FabricPolygonCircle;
      let initialConnectedPolygonPoints;
      let movePoint = { x: 850, y: 750 };

      beforeEach(() => {
        connectedPolygon = AnnotationsHelper.generateAnnotationObjects.connectedPolygon();
        initialConnectedPolygonPoints = connectedPolygon.points.map((p) => Object.assign({}, p));

        connectedPolygonCircle = {
          type: MiscFabricType.polygonCircle,
          getCenterPoint: () => movePoint,
          id: 3,
          polygon: connectedPolygon,
          canvas: {},
        } as FabricPolygonCircle;

        spyOn(connectedPolygon, 'initialize');
        spyOn(connectedPolygon, '_calcDimensions').and.callFake(() => ({ left: movePoint.x, top: movePoint.y }));
      });

      it('should set coordinates of connectedPolygon when the last point is moved', () => {
        const event = { target: connectedPolygonCircle };

        objectEventsProcessor.onObjectsMoving(event);

        expect(connectedPolygon.points[connectedPolygonCircle.id].x).toEqual(movePoint.x);
        expect(connectedPolygon.points[connectedPolygonCircle.id].y).toEqual(movePoint.y);

        expect(connectedPolygon.setCoords).toHaveBeenCalled();
        expect(connectedPolygon.initialize).toHaveBeenCalledWith(connectedPolygon.points, {
          detailScaleMultiplier: 'detailScaleMultiplierTest',
          workspaceId: 'workspaceIdTest',
        });

        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      });

      it('should set coordinates of connectedPolygon when move it', () => {
        const initialLeft = connectedPolygon.left;
        const initialTop = connectedPolygon.top;

        const event = { target: connectedPolygon };
        objectEventsProcessor.onObjectsMoving(event);
        const diffX = initialLeft - movePoint.x;
        const diffY = initialTop - movePoint.y;

        connectedPolygon.points.forEach((point, index) => {
          expect(point.x).toBe(initialConnectedPolygonPoints[index].x + diffX);
          expect(point.y).toBe(initialConnectedPolygonPoints[index].y + diffY);
        });

        expect(connectedPolygon.setCoords).toHaveBeenCalled();
        expect(connectedPolygon.initialize).toHaveBeenCalledWith(connectedPolygon.points, {
          detailScaleMultiplier: 'detailScaleMultiplierTest',
          workspaceId: 'workspaceIdTest',
        });
        expect(connectedPolygon._calcDimensions).toHaveBeenCalled();
        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      });
    });
  });

  describe('onMouseDown events', () => {
    let connectedPolygon;

    beforeEach(() => {
      ActiveTool.setTool({ name: '' } as CanvasTool);

      connectedPolygon = AnnotationsHelper.generateAnnotationObjects.connectedPolygon();
    });

    it('should build circles for connectedPolygon', () => {
      objectEventsProcessor.onMouseDown({ target: connectedPolygon });

      expect((ActiveCanvas.canvas.add as jasmine.Spy).calls.count()).toEqual(connectedPolygon.points.length);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();

      const firstCircle = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[0].args[0];
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(firstCircle);
    });

    it('should NOT build circles for connectedPolygon', () => {
      connectedPolygon.selectable = false;

      objectEventsProcessor.onMouseDown({ target: connectedPolygon });

      expect((ActiveCanvas.canvas.add as jasmine.Spy).calls.count()).toEqual(0);
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.setActiveObject).not.toHaveBeenCalled();
    });

    it('should setActiveObject the first circle of connectedPolygon', () => {
      // build circles of connectedPolygon
      objectEventsProcessor.onMouseDown({ target: connectedPolygon });

      // click again on connectedPolygon
      objectEventsProcessor.onMouseDown({ target: connectedPolygon });

      expect((ActiveCanvas.canvas.add as jasmine.Spy).calls.count()).toEqual(connectedPolygon.points.length);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();

      const firstCircle = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[0].args[0];
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(firstCircle);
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

      expect(CallbackInvoker.invokeLegend).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.sortLegendCallBack, {
        columnHeaderId: 'columnHeaderId',
      });
    });

    [null, undefined].forEach((item) => {
      it('should not invoke sortLegend without target', () => {
        objectEventsProcessor.onMouseDown({ target: item });
        expect(CallbackInvoker.invokeLegend).not.toHaveBeenCalled();
      });
    });

    it('should not invoke sortLegend with not selectable target', () => {
      legend.selectable = false;
      objectEventsProcessor.onMouseDown({ target: legend });

      expect(CallbackInvoker.invokeLegend).not.toHaveBeenCalled();
    });

    it('should not invoke sortLegend if target is not legend', () => {
      legend.groupType = AnnotationsConstants.GROUP_TYPE.areaAnnotation;
      objectEventsProcessor.onMouseDown({ target: legend });

      expect(CallbackInvoker.invokeLegend).not.toHaveBeenCalled();
    });
  });

  describe('onMouseDoubleClick', () => {
    const GROUP_ID = 'test-group-id';

    const getGroup = (groupId) => spyResults.Selector.getObjectGroup[groupId];
    beforeEach(function () {
      spyOn(fabric, 'ActiveSelection').and.callFake(function (objects, args) {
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

      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(jasmine.any(Object), e as Event);
      const activeSelection = (ActiveCanvas.canvas.setActiveObject as jasmine.Spy).calls.mostRecent().args[0];
      expect(activeSelection.type).toBe('mockActiveSelection');
      expect(activeSelection._objects).toEqual(getGroup(GROUP_ID));
      expect(activeSelection.canvas).toBe(ActiveCanvas.canvas);
    });

    it('should multi select group of target object group', () => {
      const e = { target: new fabric.ActiveSelection([getGroup(GROUP_ID)[2]]) };
      objectEventsProcessor.onMouseDoubleClick(e);

      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(jasmine.any(Object), e as any);
      const activeSelection = (ActiveCanvas.canvas.setActiveObject as jasmine.Spy).calls.mostRecent().args[0];
      expect(activeSelection.type).toBe('mockActiveSelection');
      expect(activeSelection._objects).toEqual(getGroup(GROUP_ID));
      expect(activeSelection.canvas).toBe(ActiveCanvas.canvas);
    });

    it('should not multi select if target group only has 1 object', function () {
      spyResults.Selector.getObjectGroup[GROUP_ID] = AnnotationsHelper.generateAnnotationObjects_circles(1, {
        groupId: GROUP_ID,
      });

      const e = { target: getGroup(GROUP_ID)[0] };
      objectEventsProcessor.onMouseDoubleClick(e);

      expect(ActiveCanvas.canvas.setActiveObject).not.toHaveBeenCalled();
    });

    it('should not multi select if target group only has 0 objects', function () {
      spyResults.Selector.getObjectGroup[GROUP_ID] = [];
      const objects = AnnotationsHelper.generateAnnotationObjects_circles(1, { groupId: GROUP_ID });
      const e = { target: objects[0] };

      objectEventsProcessor.onMouseDoubleClick(e);

      expect(ActiveCanvas.canvas.setActiveObject).not.toHaveBeenCalled();
    });

    it('should not multi select if target does not have group', function () {
      const objects = AnnotationsHelper.generateAnnotationObjects_circles(1, { groupId: null });

      const e = { target: objects[0] };
      objectEventsProcessor.onMouseDoubleClick(e);

      expect(ActiveCanvas.canvas.setActiveObject).not.toHaveBeenCalled();
    });
  });

  describe('onObjectSelected', () => {
    it('should call the pendingSelectionManager to see if there is any pending selection and if so verify that selection and if valid call completeSelection', () => {
      spyOn(pendingSelectionManager, 'anyPendingSelection').and.returnValue(true);
      spyOn(pendingSelectionManager, 'verifySelection').and.returnValue(true);
      spyOn(pendingSelectionManager, 'completeSelection').and.returnValue();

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
      expect(pendingSelectionManager.verifySelection).toHaveBeenCalledWith(object);
      expect(pendingSelectionManager.completeSelection).toHaveBeenCalledWith(object);
    });

    it('should not call verify or complete on the pendingSelectionManager if no selection is pending', () => {
      spyOn(pendingSelectionManager, 'anyPendingSelection').and.returnValue(false);
      spyOn(pendingSelectionManager, 'verifySelection');
      spyOn(pendingSelectionManager, 'completeSelection');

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
      spyOn(pendingSelectionManager, 'anyPendingSelection').and.returnValue(true);
      spyOn(pendingSelectionManager, 'verifySelection').and.returnValue(false);
      spyOn(pendingSelectionManager, 'completeSelection');

      const object = {
        groupType: AnnotationGroupType.manualCountTakeoff,
        type: AnnotationType.circle,
        groupId: 'testGroupId',
        length: 10.596,
        area: 45.785,
      } as FabricManualCountTakeoffAnnotation;
      object.canvas = {
        discardActiveObject: jasmine.createSpy('discardActiveObject') as any,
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
      expect(pendingSelectionManager.verifySelection).toHaveBeenCalledWith(object);
      expect(pendingSelectionManager.completeSelection).not.toHaveBeenCalled();
      expect(object.canvas.discardActiveObject).toHaveBeenCalled();
    });
  });
});
