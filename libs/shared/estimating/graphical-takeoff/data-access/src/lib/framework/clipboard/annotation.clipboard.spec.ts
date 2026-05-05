import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActionType,
  AnnotationGroupType,
  AnnotationType,
  ObjectConnectionIds,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { fabric } from 'fabric';
import { cloneDeep } from 'lodash';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../../data-access/test/mocks/fabric-canvas-mock';
import { AnnotationSaveProcessor } from '../core/annotation-save-processor';
import { AnnotationObjectStyler } from '../core/annotation.object.styler';
import Connection from '../core/connection';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import { PasteManager } from '../core/paste-manager';
import Selector from '../core/selector';
import { ObjectUtils } from '../core/utilities.object';
import WorkspaceUtil from '../core/utilities.workspace';
import { CursorEventsProcessor } from '../events/cursor-events.processor';
import { AnnotationClipboard } from './annotation.clipboard';
import { ClipboardRulesService } from './clipboard.rules.service';
import { RuleResultFactory } from './rule-result';

describe('AnnotationClipboard', () => {
  let annotationClipboard: AnnotationClipboard;
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationObjectStyler: AnnotationObjectStyler;
  let clipboardRulesService: ClipboardRulesService;
  let connection: Connection;
  let cursorEventsProcessor: CursorEventsProcessor;
  let annotationSaveProcessor: AnnotationSaveProcessor;
  let decoration: Decoration;
  let fabricCanvasMock: fabric.MepCanvas;
  let objectFactory: ObjectFactory;
  let pasteManager: PasteManager;
  let ruleResultFactory: RuleResultFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let toastService: ToastService;
  let workspaceUtil: WorkspaceUtil;

  beforeEach(() => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    annotationObjectStyler = MockService(AnnotationObjectStyler);
    spyOnAllFunctions(annotationObjectStyler);

    clipboardRulesService = MockService(ClipboardRulesService);

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    cursorEventsProcessor = MockService(CursorEventsProcessor);

    annotationSaveProcessor = MockService(AnnotationSaveProcessor);
    spyOnAllFunctions(annotationSaveProcessor);

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    workspaceUtil = MockService(WorkspaceUtil);
    spyOnAllFunctions(workspaceUtil);

    pasteManager = MockService(PasteManager);
    spyOnAllFunctions(pasteManager);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get loadedDrawingScale() {
        return signal({
          scaleType: ScaleType.Imperial,
        } as Scale);
      },
    });
    toastService = MockService(ToastService);
    spyOnAllFunctions(toastService);

    workspaceUtil = MockService(WorkspaceUtil);
    spyOnAllFunctions(workspaceUtil);

    Object.assign(navigator, {
      clipboard: {
        writeText: jest.fn(),
      },
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationObjectStyler, useValue: annotationObjectStyler },
        { provide: ClipboardRulesService, useValue: clipboardRulesService },
        { provide: Connection, useValue: connection },
        { provide: CursorEventsProcessor, useValue: cursorEventsProcessor },
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: Decoration, useValue: decoration },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: PasteManager, useValue: pasteManager },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: ToastService, useValue: toastService },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
      ],
    });

    ruleResultFactory = TestBed.inject(RuleResultFactory);

    annotationClipboard = TestBed.inject(AnnotationClipboard);
  });

  let spyResult: any;

  beforeEach(() => {
    spyResult = {
      activeObject: {
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        left: 5,
        top: 5,
        width: 60,
        height: 50,
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jest.fn(),
        calcACoords: jest.fn(() => ({
          tl: { x: 1, y: 1 },
          tr: { x: 2, y: 1 },
          bl: { x: 1, y: 2 },
          br: { x: 2, y: 2 },
        })),
      },
      clipboardRulesServiceStub: {
        isValidObject: ruleResultFactory.success(),
        groupTypeAllowsCopy: ruleResultFactory.success(),
        objectsAllowCopy: ruleResultFactory.success(),
        isValidScale: ruleResultFactory.success(),
        scaleAllowsObjectsPasted: ruleResultFactory.success(),
      },
      CanvasManager: {
        getLastCanvasPointer: { x: 100, y: 200 },
      },
      Selector: {
        getObjectsByGroupId: [],
      },
      objectFactory: {
        getActiveProperties: {
          userId: 'userId',
          userName: 'userName',
          drawingId: 'drawingId',
          isIsometric: false,
          subJobId: '',
        },
      },
      ObjectUtils: {
        getObjectsOfObject: [],
      },
    };

    fabricCanvasMock = FabricCanvasMock.getCanvas();
    (fabricCanvasMock.getActiveObject as jest.Mock).mockImplementation(() => spyResult.activeObject);

    const fakeGroupConstructor = function (objects) {
      this.type = 'group';
      this._objects = objects;
      this.clone = function (cloneCallback) {
        cloneCallback(Object.assign({}, this));
      };
      this.set = function (propertySet) {
        Object.assign(this, propertySet);
      };
      this.getObjects = function () {
        return [...this._objects];
      };
      this.ungroupOnCanvas = () => {};
      return this as fabric.Group;
    };
    jest.spyOn(fabric, 'ActiveSelection').mockImplementation(fakeGroupConstructor as any);
    jest.spyOn(fabric, 'Group').mockImplementation(fakeGroupConstructor);

    (annotationObjectInfo.getAbsoluteCoords as jest.Mock).mockReturnValue({ left: 34, top: 56 });
    (annotationObjectInfo.getAbsoluteCoordsOffset as jest.Mock).mockImplementation((annotation) => {
      if (annotation.group) {
        return { left: 78, top: 91 };
      }

      return { left: 0, top: 0 };
    });

    jest
      .spyOn(clipboardRulesService, 'isValidObject')
      .mockImplementation(() => spyResult.clipboardRulesServiceStub.isValidObject);
    jest
      .spyOn(clipboardRulesService, 'groupTypeAllowsCopy')
      .mockImplementation(() => spyResult.clipboardRulesServiceStub.groupTypeAllowsCopy);
    jest
      .spyOn(clipboardRulesService, 'objectsAllowCopy')
      .mockImplementation(() => spyResult.clipboardRulesServiceStub.objectsAllowCopy);
    jest
      .spyOn(clipboardRulesService, 'isValidScale')
      .mockImplementation(() => spyResult.clipboardRulesServiceStub.isValidScale);
    jest
      .spyOn(clipboardRulesService, 'scaleAllowsObjectsPasted')
      .mockImplementation(() => spyResult.clipboardRulesServiceStub.scaleAllowsObjectsPasted);

    ActiveCanvas.canvas = fabricCanvasMock;

    jest.spyOn(Selector, 'getObjectGroup').mockImplementation(() => spyResult.Selector.getObjectsByGroupId);

    jest
      .spyOn(cursorEventsProcessor, 'getLastCanvasPointer')
      .mockImplementation(() => spyResult.CanvasManager.getLastCanvasPointer);

    jest.spyOn(ObjectUtils, 'getObjectsOfObject').mockImplementation(() => spyResult.ObjectUtils.getObjectsOfObject);
    (objectFactory.getActiveProperties as jest.Mock).mockImplementation(
      () => spyResult.objectFactory.getActiveProperties
    );
    (objectFactory.getIndexedValue as jest.Mock).mockImplementation((label) => label + ' ' + 1);

    (workspaceUtil.getCollidingObjects as jest.Mock).mockReturnValue([]);
  });

  it('should create an instance', () => {
    expect(annotationClipboard).toBeTruthy();
  });

  describe('copy()', () => {
    it("should return if active object on canvas does't exist", () => {
      spyResult.activeObject = null;

      annotationClipboard.copy();

      expect(fabricCanvasMock.getActiveObject).toHaveBeenCalled();
      expect(clipboardRulesService.groupTypeAllowsCopy).not.toHaveBeenCalled();
      expect(clipboardRulesService.objectsAllowCopy).not.toHaveBeenCalled();
    });

    describe('rules', () => {
      const reason = 'warning reason';

      it('should display warning if not groupTypeAllowsCopy', () => {
        spyResult.clipboardRulesServiceStub.groupTypeAllowsCopy = ruleResultFactory.failed(reason);

        annotationClipboard.copy();

        expect(fabricCanvasMock.getActiveObject).toHaveBeenCalled();
        expect(clipboardRulesService.groupTypeAllowsCopy).toHaveBeenCalledWith(spyResult.activeObject);
        expect(toastService.warning).toHaveBeenCalledWith(reason);
        expect(clipboardRulesService.objectsAllowCopy).not.toHaveBeenCalled();
      });

      it('should display warning if not objectsAllowCopy', () => {
        spyResult.clipboardRulesServiceStub.objectsAllowCopy = ruleResultFactory.failed(reason);

        annotationClipboard.copy();

        expect(fabricCanvasMock.getActiveObject).toHaveBeenCalled();
        expect(clipboardRulesService.groupTypeAllowsCopy).toHaveBeenCalledWith(spyResult.activeObject);
        expect(toastService.warning).toHaveBeenCalledWith(reason);
        expect(clipboardRulesService.objectsAllowCopy).toHaveBeenCalledWith(spyResult.activeObject);
      });
    });

    describe('ensureObjects', () => {
      [
        MiscFabricGroupType.polygonCircle,
        MiscFabricGroupType.polygonWorkspaceCircle,
        MiscFabricGroupType.avoidanceAreaCircle,
      ].forEach((circleType) => {
        it(`should select polygon or area for circle type = ${circleType}`, () => {
          const polygon =
            circleType === MiscFabricGroupType.polygonCircle
              ? { groupType: AnnotationGroupType.polygon }
              : circleType === MiscFabricGroupType.avoidanceAreaCircle
                ? { groupType: AnnotationGroupType.avoidanceArea }
                : { groupType: AnnotationGroupType.polygonWorkspace };

          const circle = {
            groupType: circleType,
            type: circleType,
            polygon: Object.assign(spyResult.activeObject, polygon),
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            left: 5,
            top: 5,
          };
          spyResult.activeObject = circle;
          spyResult.ObjectUtils.getObjectsOfObject = [spyResult.activeObject];

          annotationClipboard.copy();

          expect(fabricCanvasMock.getActiveObject).toHaveBeenCalled();

          const clipboard = annotationClipboard.getClipboard();
          expect(clipboard).toEqual(circle.polygon);
        });
      });

      [
        AnnotationGroupType.circle,
        AnnotationGroupType.manualCountTakeoff,
        AnnotationGroupType.autoCountTakeoff,
        AnnotationGroupType.note,
        AnnotationGroupType.rectangle,
        AnnotationGroupType.rectangularWorkspace,
        AnnotationGroupType.polygon,
        AnnotationGroupType.polygonWorkspace,
      ].forEach((groupType) => {
        it(`active object should be the selected annotation for groupType = "${groupType}"`, () => {
          const annotation = { groupType };

          spyResult.activeObject = Object.assign(spyResult.activeObject, annotation);

          spyResult.ObjectUtils.getObjectsOfObject = [spyResult.activeObject];

          annotationClipboard.copy();

          expect(fabricCanvasMock.getActiveObject).toHaveBeenCalled();

          const clipboard = annotationClipboard.getClipboard();
          expect(clipboard).toEqual(spyResult.activeObject);
        });
      });

      it('should select entire group for dimensionLine', () => {
        const groupId = 'groupId';

        let dimensionLine = [
          {
            type: 'amorphousVertex',
            groupType: AnnotationGroupType.dimension,
            ordinal: 1,
            groupId,
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jest.fn(),
            calcACoords: jest.fn(() => ({
              tl: { x: 1, y: 1 },
              tr: { x: 2, y: 1 },
              bl: { x: 1, y: 2 },
              br: { x: 2, y: 2 },
            })),
          },
          {
            type: 'line',
            groupType: AnnotationGroupType.dimension,
            ordinal: 2,
            groupId,
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jest.fn(),
            calcACoords: jest.fn(() => ({
              tl: { x: 1, y: 1 },
              tr: { x: 2, y: 1 },
              bl: { x: 1, y: 2 },
              br: { x: 2, y: 2 },
            })),
          },
          {
            type: 'amorphousVertex',
            groupType: AnnotationGroupType.dimension,
            ordinal: 3,
            groupId,
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jest.fn(),
            calcACoords: jest.fn(() => ({
              tl: { x: 1, y: 1 },
              tr: { x: 2, y: 1 },
              bl: { x: 1, y: 2 },
              br: { x: 2, y: 2 },
            })),
          },
        ];
        spyResult.activeObject = dimensionLine[0]; // amorphousVertex

        spyResult.ObjectUtils.getObjectsOfObject = [spyResult.activeObject];
        spyResult.Selector.getObjectsByGroupId = dimensionLine;

        annotationClipboard.copy();

        expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalledWith(spyResult.activeObject);
        expect(Selector.getObjectGroup).toHaveBeenCalledWith(groupId);

        const clipboard = annotationClipboard.getClipboard();
        expect(clipboard.type).toEqual('group');

        const clipBoardObjects = clipboard.getObjects();
        expect(clipBoardObjects.length).toEqual(3);
        expect(clipBoardObjects[0].type).toEqual('amorphousVertex');
        expect(clipBoardObjects[0].ordinal).toEqual(1);
        expect(clipBoardObjects[0].groupId).toEqual(groupId);
        expect(clipBoardObjects[1].type).toEqual('line');
        expect(clipBoardObjects[1].ordinal).toEqual(2);
        expect(clipBoardObjects[1].groupId).toEqual(groupId);
        expect(clipBoardObjects[2].type).toEqual('amorphousVertex');
        expect(clipBoardObjects[2].ordinal).toEqual(3);
        expect(clipBoardObjects[2].groupId).toEqual(groupId);
      });

      it('should select entire group for arrow', () => {
        const groupId = 'groupId';

        (fabricCanvasMock.getPointer as jest.Mock).mockImplementation((e: MouseEvent) => ({
          x: e.clientX,
          y: e.clientY,
        }));

        let arrow = [
          {
            type: 'circle',
            groupType: AnnotationGroupType.arrow,
            ordinal: 1,
            groupId,
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jest.fn(),
          },
          {
            type: 'line',
            groupType: AnnotationGroupType.arrow,
            ordinal: 2,
            groupId,
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jest.fn(),
          },
          {
            type: 'triangle',
            groupType: AnnotationGroupType.arrow,
            ordinal: 3,
            groupId,
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jest.fn(),
          },
        ];
        spyResult.activeObject = arrow[0];

        spyResult.ObjectUtils.getObjectsOfObject = [spyResult.activeObject];
        spyResult.Selector.getObjectsByGroupId = arrow;

        annotationClipboard.copy();

        expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalledWith(spyResult.activeObject);
        expect(Selector.getObjectGroup).toHaveBeenCalledWith(groupId);

        const clipboard = annotationClipboard.getClipboard();
        expect(clipboard.type).toEqual('group');

        const clipBoardObjects = clipboard.getObjects();
        expect(clipBoardObjects.length).toEqual(3);
        expect(clipBoardObjects[0].type).toEqual('circle');
        expect(clipBoardObjects[0].ordinal).toEqual(1);
        expect(clipBoardObjects[0].groupId).toEqual(groupId);
        expect(clipBoardObjects[1].type).toEqual('line');
        expect(clipBoardObjects[1].ordinal).toEqual(2);
        expect(clipBoardObjects[1].groupId).toEqual(groupId);
        expect(clipBoardObjects[2].type).toEqual('triangle');
        expect(clipBoardObjects[2].ordinal).toEqual(3);
        expect(clipBoardObjects[2].groupId).toEqual(groupId);
      });

      it('should select entire group for pathway', () => {
        const groupId = 'pathwayGroupId';

        const pathwayGroup = [
          {
            type: 'circle',
            groupType: AnnotationGroupType.pathway,
            ordinal: 1,
            groupId,
            customDescription: 'Test Pathway',
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jest.fn(),
          },
          {
            type: 'line',
            groupType: AnnotationGroupType.pathway,
            ordinal: 2,
            groupId,
            customDescription: 'Test Pathway',
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jest.fn(),
          },
          {
            type: 'circle',
            groupType: AnnotationGroupType.pathway,
            ordinal: 3,
            groupId,
            customDescription: 'Test Pathway',
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jest.fn(),
          },
        ];
        spyResult.activeObject = pathwayGroup[0];

        spyResult.ObjectUtils.getObjectsOfObject = [spyResult.activeObject];
        spyResult.Selector.getObjectsByGroupId = pathwayGroup;

        annotationClipboard.copy();

        expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalledWith(spyResult.activeObject);
        expect(Selector.getObjectGroup).toHaveBeenCalledWith(groupId);

        const clipboard = annotationClipboard.getClipboard();
        expect(clipboard.type).toEqual('group');

        const clipBoardObjects = clipboard.getObjects();
        expect(clipBoardObjects.length).toEqual(3);
        expect(clipBoardObjects[0].groupType).toEqual(AnnotationGroupType.pathway);
        expect(clipBoardObjects[0].customDescription).toEqual('Test Pathway');
        expect(clipBoardObjects[1].groupType).toEqual(AnnotationGroupType.pathway);
        expect(clipBoardObjects[2].groupType).toEqual(AnnotationGroupType.pathway);
      });
    });

    it('should select all circles and lines between first and last selected circles for highlighterLine', () => {
      const groupId = 'groupId';
      let annotation;
      const highlighterLine = [];

      for (let i = 0; i < 11; i++) {
        if (i % 2 === 0) {
          //create circle
          annotation = {
            type: AnnotationType.circle,
            groupType: AnnotationGroupType.lineHighlighter,
            ordinal: i + 1,
            groupId,
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jest.fn(),
            calcACoords: jest.fn(() => ({
              tl: { x: 1, y: 1 },
              tr: { x: 2, y: 1 },
              bl: { x: 1, y: 2 },
              br: { x: 2, y: 2 },
            })),
          };
        } else {
          //create line
          annotation = {
            type: AnnotationType.line,
            groupType: AnnotationGroupType.lineHighlighter,
            ordinal: i + 1,
            groupId,
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jest.fn(),
            calcACoords: jest.fn(() => ({
              tl: { x: 1, y: 1 },
              tr: { x: 2, y: 1 },
              bl: { x: 1, y: 2 },
              br: { x: 2, y: 2 },
            })),
          };
        }
        highlighterLine.push(annotation);
      }

      const indexSecondCircle = 2;
      //active object is second circle
      spyResult.activeObject = highlighterLine[indexSecondCircle];
      //select 2 circles
      spyResult.ObjectUtils.getObjectsOfObject = [
        highlighterLine[indexSecondCircle],
        highlighterLine[highlighterLine.length - 3],
      ];
      spyResult.Selector.getObjectsByGroupId = highlighterLine;

      annotationClipboard.copy();

      expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalledWith(spyResult.activeObject);
      expect(Selector.getObjectGroup).toHaveBeenCalledWith(groupId);

      const clipboard = annotationClipboard.getClipboard();
      expect(clipboard.type).toEqual('group');

      const clipBoardObjects = clipboard.getObjects();
      expect(clipBoardObjects.length).toEqual(7);

      clipBoardObjects.forEach((obj, i) => {
        const ordinal = i + indexSecondCircle + 1;
        expect(obj.ordinal).toEqual(ordinal);
        expect(obj.groupId).toEqual(groupId);
        expect(obj.groupType).toEqual(AnnotationGroupType.lineHighlighter);
        if (i % 2 === 0) {
          expect(obj.type).toEqual('circle');
        } else {
          expect(obj.type).toEqual('line');
        }
      });
    });

    it('should write in the clipboard', () => {
      const polygon = { groupType: AnnotationGroupType.polygon };
      const circle = {
        groupType: MiscFabricGroupType.polygonCircle,
        type: MiscFabricGroupType.polygonCircle,
        polygon: Object.assign(spyResult.activeObject, polygon),
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        left: 5,
        top: 5,
      };
      spyResult.activeObject = circle;
      spyResult.ObjectUtils.getObjectsOfObject = [spyResult.activeObject];

      annotationClipboard.copy();

      expect(navigator.clipboard.writeText).toHaveBeenCalled();
    });
  });

  describe('paste()', () => {
    beforeEach(() => {
      //clear all mocks because we have static functions that are not reset
      jest.clearAllMocks();
      spyResult.ObjectUtils.getObjectsOfObject = [spyResult.activeObject];
    });

    it('should return if the clipboard is empty', () => {
      annotationClipboard.paste();

      expect(clipboardRulesService.isValidScale).not.toHaveBeenCalled();
      expect(ObjectUtils.getObjectsOfObject).not.toHaveBeenCalled();
      expect(clipboardRulesService.scaleAllowsObjectsPasted).not.toHaveBeenCalled();
      expect(objectFactory.getActiveProperties).not.toHaveBeenCalled();
      expect(annotationObjectStyler.setSpecialStyle).not.toHaveBeenCalled();
      expect(decoration.bindObjectDecorations).not.toHaveBeenCalled();
    });

    it('should ungroup on canvas if copied annotations are group', () => {
      spyResult.activeObject.type = 'group';

      spyResult.activeObject.ungroupOnCanvas = jest.fn();

      annotationClipboard.copy();
      annotationClipboard.paste();

      const callback = (pasteManager.queuePasteExecution as jest.Mock).mock.calls[
        (pasteManager.queuePasteExecution as jest.Mock).mock.calls.length - 1
      ][0];
      callback();

      expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');
      expect(spyResult.activeObject.ungroupOnCanvas).toHaveBeenCalled();
      expect(decoration.bindObjectDecorations).toHaveBeenCalled();
      expect(fabricCanvasMock.fire).toHaveBeenCalled();
      expect(fabricCanvasMock.setActiveObject).toHaveBeenCalled();
      expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
    });

    it('should fire the "object:moving" and "object:modified" events on canvas on copy annotation', () => {
      annotationClipboard.copy();
      annotationClipboard.paste();

      const callback = (pasteManager.queuePasteExecution as jest.Mock).mock.calls[
        (pasteManager.queuePasteExecution as jest.Mock).mock.calls.length - 1
      ][0];
      callback();

      expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');
      expect(fabricCanvasMock.fire).toHaveBeenCalled();

      const fireCalls = (fabricCanvasMock.fire as jest.Mock).mock.calls;

      expect(fireCalls.length).toEqual(2);
      expect(fireCalls[0][0]).toEqual('object:moving');
      expect(fireCalls[1][0]).toEqual('object:modified');
    });

    it('should setCoords if copied annotations are activeSelection', () => {
      spyResult.activeObject.type = 'activeSelection';
      spyResult.activeObject.setCoords = jest.fn();

      annotationClipboard.copy();
      annotationClipboard.paste();

      const callback = (pasteManager.queuePasteExecution as jest.Mock).mock.calls[
        (pasteManager.queuePasteExecution as jest.Mock).mock.calls.length - 1
      ][0];
      callback();

      expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');
      expect(spyResult.activeObject.setCoords).toHaveBeenCalled();
      expect(decoration.bindObjectDecorations).toHaveBeenCalled();
      expect(fabricCanvasMock.fire).toHaveBeenCalled();
      expect(fabricCanvasMock.setActiveObject).toHaveBeenCalled();

      expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledWith(expect.anything(), {
        actionType: ActionType.paste,
      });
    });

    it('should set coords for originX === "left" and originY === "top"', () => {
      expect(spyResult.activeObject.left).toEqual(5);
      expect(spyResult.activeObject.top).toEqual(5);

      spyResult.activeObject.originX = 'left';
      spyResult.activeObject.originY = 'top';

      annotationClipboard.copy();
      annotationClipboard.paste();

      const callback = (pasteManager.queuePasteExecution as jest.Mock).mock.calls[
        (pasteManager.queuePasteExecution as jest.Mock).mock.calls.length - 1
      ][0];
      callback();

      expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');

      const pastedObj = (ObjectUtils.getObjectsOfObject as jest.Mock).mock.calls[
        (ObjectUtils.getObjectsOfObject as jest.Mock).mock.calls.length - 1
      ][0];

      expect(pastedObj.left).toEqual(100 - 60 / 2);
      expect(pastedObj.top).toEqual(200 - 50 / 2);
    });

    it('should set new values', () => {
      spyResult.activeObject.x1 = 1;
      spyResult.activeObject.x2 = 2;
      spyResult.activeObject.y1 = 3;
      spyResult.activeObject.y2 = 4;

      const initialActiveObject = Object.assign({}, spyResult.activeObject);

      annotationClipboard.copy();
      annotationClipboard.paste();

      const getObjectsOfObjectCalls = (ObjectUtils.getObjectsOfObject as jest.Mock).mock.calls[
        (ObjectUtils.getObjectsOfObject as jest.Mock).mock.calls.length - 1
      ];
      const cloneObj = getObjectsOfObjectCalls[0];
      const callback = (pasteManager.queuePasteExecution as jest.Mock).mock.calls[
        (pasteManager.queuePasteExecution as jest.Mock).mock.calls.length - 1
      ][0];
      callback();

      expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');
      expect(cloneObj.userId).toEqual('userId');
      expect(cloneObj.userName).toEqual('userName');
      expect(cloneObj.drawingId).toEqual('drawingId');
      expect(cloneObj.isIsometric).toEqual(false);
      expect(cloneObj.subJobId).toEqual('');
      expect(cloneObj.left).toEqual(5);
      expect(cloneObj.top).toEqual(5);
      expect(cloneObj.takeoffId).toEqual(null);
      expect(cloneObj.groupId).toBeDefined();
      expect(cloneObj.groupId).not.toEqual(initialActiveObject.groupId);
      expect(cloneObj.id).toBeDefined();
      expect(cloneObj.id).not.toEqual(initialActiveObject.id);

      expect(spyResult.activeObject.x1).toEqual(
        initialActiveObject.x1 + spyResult.CanvasManager.getLastCanvasPointer.x
      );
      expect(spyResult.activeObject.x2).toEqual(
        initialActiveObject.x2 + spyResult.CanvasManager.getLastCanvasPointer.x
      );
      expect(spyResult.activeObject.y1).toEqual(
        initialActiveObject.y1 + spyResult.CanvasManager.getLastCanvasPointer.y
      );
      expect(spyResult.activeObject.y2).toEqual(
        initialActiveObject.y2 + spyResult.CanvasManager.getLastCanvasPointer.y
      );
    });

    it('should save objects', () => {
      annotationClipboard.copy();
      annotationClipboard.paste();

      const callback = (pasteManager.queuePasteExecution as jest.Mock).mock.calls[
        (pasteManager.queuePasteExecution as jest.Mock).mock.calls.length - 1
      ][0];
      callback();

      expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');
      expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
    });

    describe('permissions', () => {
      beforeEach(() => {
        annotationClipboard.copy();
      });

      it('should not paste if scale of active drawing is invalid', () => {
        spyResult.clipboardRulesServiceStub.isValidScale = ruleResultFactory.failed();

        annotationClipboard.paste();

        expect(pasteManager.queuePasteExecution).not.toHaveBeenCalled();
        expect(objectFactory.getActiveProperties).not.toHaveBeenCalled();
      });

      it('should not paste if object(s) copied is/are empty', () => {
        spyResult.ObjectUtils.getObjectsOfObject = [];

        annotationClipboard.paste();

        const callback = (pasteManager.queuePasteExecution as jest.Mock).mock.calls[
          (pasteManager.queuePasteExecution as jest.Mock).mock.calls.length - 1
        ][0];
        callback();

        expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');
        expect(objectFactory.getActiveProperties).not.toHaveBeenCalled();
        expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalled();
        expect(clipboardRulesService.scaleAllowsObjectsPasted).not.toHaveBeenCalled();
      });

      it("should not paste if scale of active drawing doesn't allow paste", () => {
        spyResult.clipboardRulesServiceStub.scaleAllowsObjectsPasted = ruleResultFactory.failed();

        annotationClipboard.paste();

        const callback = (pasteManager.queuePasteExecution as jest.Mock).mock.calls[
          (pasteManager.queuePasteExecution as jest.Mock).mock.calls.length - 1
        ][0];
        callback();

        expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');
        expect(objectFactory.getActiveProperties).not.toHaveBeenCalled();
        expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalled();
        expect(clipboardRulesService.scaleAllowsObjectsPasted).toHaveBeenCalled();
      });
    });

    describe('updateValuesOnClonedObjects()', () => {
      it('should set connections and details scale multiplier for dimensionLine', () => {
        const groupId = 'groupId';

        let startAmorphousVertex = {
          id: 'old-startAmorphousVertex-id',
          type: 'amorphousVertex',
          groupType: AnnotationGroupType.dimension,
          ordinal: 1,
          groupId,
          connectionIds: [] as ObjectConnectionIds[],
          clone: function (cloneCallback) {
            cloneCallback(Object.assign({}, this));
          },
          set: function (propertySet) {
            Object.assign(this, propertySet);
          },
          setCoords: jest.fn(),
          calcACoords: jest.fn(() => ({
            tl: { x: 1, y: 1 },
            tr: { x: 2, y: 1 },
            bl: { x: 1, y: 2 },
            br: { x: 2, y: 2 },
          })),
        };
        let line = {
          id: 'old-line-id',
          type: 'line',
          groupType: AnnotationGroupType.dimension,
          ordinal: 2,
          groupId,
          clone: function (cloneCallback) {
            cloneCallback(Object.assign({}, this));
          },
          set: function (propertySet) {
            Object.assign(this, propertySet);
          },
          setCoords: jest.fn(),
          calcACoords: jest.fn(() => ({
            tl: { x: 1, y: 1 },
            tr: { x: 2, y: 1 },
            bl: { x: 1, y: 2 },
            br: { x: 2, y: 2 },
          })),
        };
        let endAmorphousVertex = {
          id: 'old-endAmorphousVertex-id',
          type: 'amorphousVertex',
          groupType: AnnotationGroupType.dimension,
          ordinal: 3,
          groupId,
          connectionIds: [] as ObjectConnectionIds[],
          clone: function (cloneCallback) {
            cloneCallback(Object.assign({}, this));
          },
          set: function (propertySet) {
            Object.assign(this, propertySet);
          },
          setCoords: jest.fn(),
          calcACoords: jest.fn(() => ({
            tl: { x: 1, y: 1 },
            tr: { x: 2, y: 1 },
            bl: { x: 1, y: 2 },
            br: { x: 2, y: 2 },
          })),
        };

        const connectionStart: ObjectConnectionIds = {
          attach: 'start',
          lineId: line.id,
          mirrorObjId: endAmorphousVertex.id,
        };
        startAmorphousVertex.connectionIds.push(connectionStart);
        const connectionEnd: ObjectConnectionIds = {
          attach: 'end',
          lineId: line.id,
          mirrorObjId: startAmorphousVertex.id,
        };
        endAmorphousVertex.connectionIds.push(connectionEnd);

        const dimensionLine: any[] = [startAmorphousVertex, line, endAmorphousVertex];

        spyResult.activeObject = startAmorphousVertex;

        spyResult.ObjectUtils.getObjectsOfObject = cloneDeep(dimensionLine);
        spyResult.Selector.getObjectsByGroupId = cloneDeep(dimensionLine);

        annotationClipboard.copy();

        annotationClipboard.paste();

        const callback = (pasteManager.queuePasteExecution as jest.Mock).mock.calls[
          (pasteManager.queuePasteExecution as jest.Mock).mock.calls.length - 1
        ][0];
        callback();

        expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');

        const clipboard = annotationClipboard.getClipboard();
        expect(clipboard.type).toEqual('group');

        const clipboardObjects = clipboard.getObjects();
        expect(clipboardObjects.length).toEqual(3);

        expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
        const savedObjects = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls[
          (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls.length - 1
        ][0];
        expect(connection.bindConnectedObjects).toHaveBeenCalledWith(savedObjects);
        expect(workspaceUtil.setObjectsWorkspace).toHaveBeenCalledWith(savedObjects);

        expect(savedObjects[0].connectionIds[0].lineId).toEqual(savedObjects[1].id);
        expect(savedObjects[0].connectionIds[0].mirrorObjId).toEqual(savedObjects[2].id);
        expect(savedObjects[2].connectionIds[0].lineId).toEqual(savedObjects[1].id);
        expect(savedObjects[2].connectionIds[0].mirrorObjId).toEqual(savedObjects[0].id);
      });

      it('should set connections and workspace for pathway', () => {
        const groupId = 'pathwayGroupId';

        let startCircle = {
          id: 'old-startCircle-id',
          type: 'circle',
          groupType: AnnotationGroupType.pathway,
          ordinal: 1,
          groupId,
          customDescription: 'Main Pathway',
          connectionIds: [] as ObjectConnectionIds[],
          clone: function (cloneCallback) {
            cloneCallback(Object.assign({}, this));
          },
          set: function (propertySet) {
            Object.assign(this, propertySet);
          },
          setCoords: jest.fn(),
          calcACoords: jest.fn(() => ({
            tl: { x: 1, y: 1 },
            tr: { x: 2, y: 1 },
            bl: { x: 1, y: 2 },
            br: { x: 2, y: 2 },
          })),
        };
        let line = {
          id: 'old-line-id',
          type: 'line',
          groupType: AnnotationGroupType.pathway,
          ordinal: 2,
          groupId,
          customDescription: 'Main Pathway',
          clone: function (cloneCallback) {
            cloneCallback(Object.assign({}, this));
          },
          set: function (propertySet) {
            Object.assign(this, propertySet);
          },
          setCoords: jest.fn(),
          calcACoords: jest.fn(() => ({
            tl: { x: 1, y: 1 },
            tr: { x: 2, y: 1 },
            bl: { x: 1, y: 2 },
            br: { x: 2, y: 2 },
          })),
        };
        let endCircle = {
          id: 'old-endCircle-id',
          type: 'circle',
          groupType: AnnotationGroupType.pathway,
          ordinal: 3,
          groupId,
          customDescription: 'Main Pathway',
          connectionIds: [] as ObjectConnectionIds[],
          clone: function (cloneCallback) {
            cloneCallback(Object.assign({}, this));
          },
          set: function (propertySet) {
            Object.assign(this, propertySet);
          },
          setCoords: jest.fn(),
          calcACoords: jest.fn(() => ({
            tl: { x: 1, y: 1 },
            tr: { x: 2, y: 1 },
            bl: { x: 1, y: 2 },
            br: { x: 2, y: 2 },
          })),
        };

        const connectionStart: ObjectConnectionIds = {
          attach: 'start',
          lineId: line.id,
          mirrorObjId: endCircle.id,
        };
        startCircle.connectionIds.push(connectionStart);
        const connectionEnd: ObjectConnectionIds = {
          attach: 'end',
          lineId: line.id,
          mirrorObjId: startCircle.id,
        };
        endCircle.connectionIds.push(connectionEnd);

        const pathwayAnnotations: any[] = [startCircle, line, endCircle];

        spyResult.activeObject = startCircle;

        spyResult.ObjectUtils.getObjectsOfObject = cloneDeep(pathwayAnnotations);
        spyResult.Selector.getObjectsByGroupId = cloneDeep(pathwayAnnotations);

        annotationClipboard.copy();

        annotationClipboard.paste();

        const callback = (pasteManager.queuePasteExecution as jest.Mock).mock.calls[
          (pasteManager.queuePasteExecution as jest.Mock).mock.calls.length - 1
        ][0];
        callback();

        expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');

        const clipboard = annotationClipboard.getClipboard();
        expect(clipboard.type).toEqual('group');

        const clipboardObjects = clipboard.getObjects();
        expect(clipboardObjects.length).toEqual(3);

        expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
        const savedObjects = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls[
          (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls.length - 1
        ][0];
        expect(connection.bindConnectedObjects).toHaveBeenCalledWith(savedObjects);
        expect(workspaceUtil.setObjectsWorkspace).toHaveBeenCalledWith(savedObjects);

        expect(savedObjects[0].connectionIds[0].lineId).toEqual(savedObjects[1].id);
        expect(savedObjects[0].connectionIds[0].mirrorObjId).toEqual(savedObjects[2].id);
        expect(savedObjects[2].connectionIds[0].lineId).toEqual(savedObjects[1].id);
        expect(savedObjects[2].connectionIds[0].mirrorObjId).toEqual(savedObjects[0].id);

        savedObjects.forEach((obj) => {
          expect(obj.customDescription).toEqual('Main Pathway');
        });
      });

      [AnnotationGroupType.polygonWorkspace, AnnotationGroupType.rectangularWorkspace].forEach((workspaceGroupType) => {
        it(`should update scale on colliding objects with ${workspaceGroupType}`, () => {
          const workspace = {
            type: workspaceGroupType,
            groupType: workspaceGroupType,
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jest.fn(),
            detailScale: {},
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            left: 5,
            top: 5,
          };
          spyResult.ObjectUtils.getObjectsOfObject = [workspace];

          const line = {
            type: 'line',
            groupType: AnnotationGroupType.lengthTakeoff,
          };

          (workspaceUtil.getCollidingObjects as jest.Mock).mockReturnValue([line]);
          (workspaceUtil.updateAnnotationsScale as jest.Mock).mockReturnValue([line]);

          annotationClipboard.copy();
          annotationClipboard.paste();

          const callback = (pasteManager.queuePasteExecution as jest.Mock).mock.calls[
            (pasteManager.queuePasteExecution as jest.Mock).mock.calls.length - 1
          ][0];
          callback();

          expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');
          expect(workspaceUtil.getCollidingObjects).toHaveBeenCalledWith(workspace);
          expect(workspaceUtil.updateAnnotationsScale).toHaveBeenCalledWith([line], workspace.detailScale);

          expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledWith([workspace, line], {
            actionType: ActionType.paste,
          });
        });
      });
    });

    it('should update connections for highlighterLine', () => {
      const groupId = 'groupId';

      const line = {
        id: 2,
        type: AnnotationType.line,
        groupType: AnnotationGroupType.lineHighlighter,
        ordinal: 2,
        groupId,
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jest.fn(),
        calcACoords: jest.fn(() => ({
          tl: { x: 1, y: 1 },
          tr: { x: 2, y: 1 },
          bl: { x: 1, y: 2 },
          br: { x: 2, y: 2 },
        })),
      };

      const circle1 = {
        id: 1,
        type: AnnotationType.circle,
        groupType: AnnotationGroupType.lineHighlighter,
        ordinal: 1,
        groupId,
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jest.fn(),
        calcACoords: jest.fn(() => ({
          tl: { x: 1, y: 1 },
          tr: { x: 2, y: 1 },
          bl: { x: 1, y: 2 },
          br: { x: 2, y: 2 },
        })),
        connectionIds: [
          {
            attach: 'start',
            lineId: line.id,
          },
        ],
      };

      const circle2 = {
        id: 3,
        type: AnnotationType.circle,
        groupType: AnnotationGroupType.lineHighlighter,
        ordinal: 3,
        groupId,
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jest.fn(),
        calcACoords: jest.fn(() => ({
          tl: { x: 1, y: 1 },
          tr: { x: 2, y: 1 },
          bl: { x: 1, y: 2 },
          br: { x: 2, y: 2 },
        })),
        connectionIds: [
          {
            attach: 'end',
            lineId: line.id,
          },
        ],
      };

      const highlighterLine = [circle1, line, circle2];

      spyResult.activeObject = cloneDeep(highlighterLine);
      spyResult.ObjectUtils.getObjectsOfObject = cloneDeep(highlighterLine);
      spyResult.Selector.getObjectsByGroupId = cloneDeep(highlighterLine);

      annotationClipboard.copy();
      annotationClipboard.paste();

      const callback = (pasteManager.queuePasteExecution as jest.Mock).mock.calls[
        (pasteManager.queuePasteExecution as jest.Mock).mock.calls.length - 1
      ][0];
      callback();

      expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');

      const clipboard = annotationClipboard.getClipboard();
      expect(clipboard.type).toEqual('group');

      const clipboardObjects = clipboard.getObjects();
      expect(clipboardObjects.length).toEqual(3);

      expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
      const savedObjects = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls[
        (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls.length - 1
      ][0];
      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(savedObjects);
      expect(workspaceUtil.setObjectsWorkspace).toHaveBeenCalledWith(savedObjects);
      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(savedObjects);

      expect(savedObjects[0].connectionIds[0].lineId).toEqual(savedObjects[1].id);
      expect(savedObjects[2].connectionIds[0].lineId).toEqual(savedObjects[1].id);
    });

    it('should update connections for connectedLine', () => {
      const groupId = 'test-groupId';
      const takeoffId = 'test-takeoffId';

      const line = {
        id: 2,
        type: AnnotationType.line,
        groupType: AnnotationGroupType.lengthTakeoff,
        ordinal: 2,
        groupId,
        takeoffId,
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jest.fn(),
        calcACoords: jest.fn(() => ({
          tl: { x: 1, y: 1 },
          tr: { x: 2, y: 1 },
          bl: { x: 1, y: 2 },
          br: { x: 2, y: 2 },
        })),
      };

      const circle1 = {
        id: 1,
        type: AnnotationType.circle,
        groupType: AnnotationGroupType.lengthTakeoff,
        ordinal: 1,
        groupId,
        takeoffId,
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jest.fn(),
        calcACoords: jest.fn(() => ({
          tl: { x: 1, y: 1 },
          tr: { x: 2, y: 1 },
          bl: { x: 1, y: 2 },
          br: { x: 2, y: 2 },
        })),
        connectionIds: [
          {
            attach: 'start',
            lineId: line.id,
          },
        ],
      };

      const circle2 = {
        id: 3,
        type: AnnotationType.circle,
        groupType: AnnotationGroupType.lengthTakeoff,
        ordinal: 3,
        groupId,
        takeoffId,
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jest.fn(),
        calcACoords: jest.fn(() => ({
          tl: { x: 1, y: 1 },
          tr: { x: 2, y: 1 },
          bl: { x: 1, y: 2 },
          br: { x: 2, y: 2 },
        })),
        connectionIds: [
          {
            attach: 'end',
            lineId: line.id,
          },
        ],
      };

      const connectedLine = [circle1, line, circle2];

      spyResult.activeObject = cloneDeep(connectedLine);
      spyResult.ObjectUtils.getObjectsOfObject = cloneDeep(connectedLine);
      spyResult.Selector.getObjectsByGroupId = cloneDeep(connectedLine);

      annotationClipboard.copy();
      annotationClipboard.paste();

      const callback = (pasteManager.queuePasteExecution as jest.Mock).mock.calls[
        (pasteManager.queuePasteExecution as jest.Mock).mock.calls.length - 1
      ][0];
      callback();

      expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');

      const clipboard = annotationClipboard.getClipboard();
      expect(clipboard.type).toEqual('group');

      const clipboardObjects = clipboard.getObjects();
      expect(clipboardObjects.length).toEqual(3);

      expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
      const savedObjects = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls[
        (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls.length - 1
      ][0];
      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(savedObjects);
      expect(workspaceUtil.setObjectsWorkspace).toHaveBeenCalledWith(savedObjects);
      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(savedObjects);

      expect(savedObjects[0].connectionIds[0].lineId).toEqual(savedObjects[1].id);
      expect(savedObjects[2].connectionIds[0].lineId).toEqual(savedObjects[1].id);

      expect(savedObjects[0].takeoffId).toBeFalsy();
      expect(savedObjects[1].takeoffId).toBeFalsy();
      expect(savedObjects[2].takeoffId).toBeFalsy();
    });

    it('should update connections for arrow', () => {
      const groupId = 'groupId';

      const line = {
        id: 2,
        groupType: AnnotationGroupType.arrow,
        ordinal: 2,
        groupId,
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jest.fn(),
      };

      const triangle = {
        id: 3,
        groupType: AnnotationGroupType.arrow,
        ordinal: 3,
        groupId,
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jest.fn(),
        connectionIds: [
          {
            attach: 'start',
            lineId: line.id,
          },
        ],
      };

      const circle = {
        id: 1,
        groupType: AnnotationGroupType.arrow,
        ordinal: 1,
        groupId,
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jest.fn(),
        connectionIds: [
          {
            attach: 'end',
            lineId: line.id,
          },
        ],
      };

      const arrowLine = [circle, line, triangle];

      spyResult.activeObject = cloneDeep(arrowLine);
      spyResult.ObjectUtils.getObjectsOfObject = cloneDeep(arrowLine);
      spyResult.Selector.getObjectsByGroupId = cloneDeep(arrowLine);

      annotationClipboard.copy();
      annotationClipboard.paste();

      const callback = (pasteManager.queuePasteExecution as jest.Mock).mock.calls[
        (pasteManager.queuePasteExecution as jest.Mock).mock.calls.length - 1
      ][0];
      callback();

      expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');

      const clipboard = annotationClipboard.getClipboard();
      expect(clipboard.type).toEqual('group');

      const clipboardObjects = clipboard.getObjects();
      expect(clipboardObjects.length).toEqual(3);

      expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
      const savedObjects = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls[
        (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls.length - 1
      ][0];
      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(savedObjects);
      expect(workspaceUtil.setObjectsWorkspace).toHaveBeenCalledWith(savedObjects);
      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(savedObjects);

      expect(savedObjects[0].connectionIds[0].lineId).toEqual(savedObjects[1].id);
      expect(savedObjects[2].connectionIds[0].lineId).toEqual(savedObjects[1].id);
    });
  });

  describe('canCopy()', () => {
    it('should return false if not active object', () => {
      spyResult.activeObject = null;
      expect(annotationClipboard.canCopy()).toBeFalsy();
    });

    describe('active object', () => {
      let activeObject;

      beforeEach(() => {
        activeObject = {};
        spyResult.activeObject = activeObject;
      });

      it("should return false if active object groupType don't allow copy", () => {
        spyResult.clipboardRulesServiceStub.groupTypeAllowsCopy = ruleResultFactory.failed;
        expect(annotationClipboard.canCopy()).toBeFalsy();
      });

      it("should return false if active object don't allow copy", () => {
        spyResult.clipboardRulesServiceStub.objectsAllowCopy = ruleResultFactory.failed;
        expect(annotationClipboard.canCopy()).toBeFalsy();
      });

      it('should return true if active object allow copy', () => {
        expect(annotationClipboard.canCopy()).toBeTruthy();
      });
    });
  });

  describe('canPaste()', () => {
    it('should return false if the clipboard is empty', () => {
      expect(annotationClipboard.canPaste()).toBeFalsy();
    });

    it('should return true if the clipboard is not empty', () => {
      spyResult.ObjectUtils.getObjectsOfObject = [spyResult.activeObject];

      annotationClipboard.copy();
      expect(annotationClipboard.canPaste()).toBeTruthy();
    });
  });
});
