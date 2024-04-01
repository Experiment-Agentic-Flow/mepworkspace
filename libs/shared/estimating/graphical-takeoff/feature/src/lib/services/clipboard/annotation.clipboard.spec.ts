import { TestBed } from '@angular/core/testing';
import { ObjectConnectionIds } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import {
  AnnotationObjectStyler,
  CanvasManager,
  Connection,
  CursorEventsProcessor,
  ObjectFactory,
  ObjectUtils,
  PasteManager,
  WorkspaceUtil,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { fabric } from 'fabric';
import FabricCanvasMock from 'libs/shared/estimating/graphical-takeoff/data-access/test/mocks/fabric-canvas-mock.spec';
import cloneDeep from 'lodash/cloneDeep';
import { MockService } from 'ng-mocks';
import { AnnotationClipboard } from './annotation.clipboard';
import { ClipboardRulesService } from './clipboard.rules.service';
import { RuleResultFactory } from './rule-result';

describe('AnnotationClipboard', () => {
  let annotationClipboard: AnnotationClipboard;
  let fabricCanvasMock: fabric.Canvas;
  let ruleResultFactory: RuleResultFactory;
  let canvasManager: CanvasManager;
  let connection: Connection;
  let pasteManager: PasteManager;

  const clipboardRulesServiceStub: ClipboardRulesService = <any>{
    isValidObject() {},
    // copy
    groupTypeAllowsCopy() {},
    objectsAllowCopy() {},
    // paste
    isValidScale() {},
    scaleAllowsObjectsPasted() {},
  };

  const annotationObjectStyler: AnnotationObjectStyler = <any>{
    setSpecialStyle: () => {},
  };

  const toastServiceStub: ToastService = <any>{
    warning: () => {},
  };

  let annotationObjectInfo: AnnotationObjectInfo;
  let cursorEventsProcessor: CursorEventsProcessor;
  let workspaceUtil: WorkspaceUtil;

  beforeEach(() => {
    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    cursorEventsProcessor = MockService(CursorEventsProcessor);

    workspaceUtil = MockService(WorkspaceUtil);
    spyOnAllFunctions(workspaceUtil);

    pasteManager = MockService(PasteManager);
    spyOnAllFunctions(pasteManager);

    spyOn(navigator.clipboard, 'writeText');

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: annotationObjectStyler, useFactory: () => annotationObjectStyler },
        { provide: AnnotationObjectInfo, useFactory: () => annotationObjectInfo },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: Connection, useValue: connection },
        { provide: ClipboardRulesService, useFactory: () => clipboardRulesServiceStub },
        { provide: CursorEventsProcessor, useValue: cursorEventsProcessor },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: PasteManager, useValue: pasteManager },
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
        setCoords: jasmine.createSpy('fabric.Object.setCoords'),
        calcACoords: jasmine.createSpy('fabric.Object.calcACoords').and.returnValue({
          tl: { x: 1, y: 1 },
          tr: { x: 2, y: 1 },
          bl: { x: 1, y: 2 },
          br: { x: 2, y: 2 },
        }),
      },
      clipboardRulesServiceStub: {
        isValidObject: ruleResultFactory.success(),
        groupTypeAllowsCopy: ruleResultFactory.success(),
        objectsAllowCopy: ruleResultFactory.success(),
        isValidScale: ruleResultFactory.success(),
        scaleAllowsObjectsPasted: ruleResultFactory.success(),
      },
      CanvasManager: {
        getActiveDrawingScale: {},
        getLastCanvasPointer: { x: 100, y: 200 },
        getObjectsByGroupId: [],
      },
      ObjectFactory: {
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
    (fabricCanvasMock.getActiveObject as jasmine.Spy).and.callFake(() => spyResult.activeObject);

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
    spyOn(fabric, 'ActiveSelection').and.callFake(fakeGroupConstructor as any);
    spyOn(fabric, 'Group').and.callFake(fakeGroupConstructor);

    (annotationObjectInfo.getAbsoluteCoords as jasmine.Spy).and.returnValue({ left: 34, top: 56 });
    (annotationObjectInfo.getAbsoluteCoordsOffset as jasmine.Spy).and.callFake((annotation) => {
      if (annotation.group) {
        return { left: 78, top: 91 };
      }

      return { left: 0, top: 0 };
    });

    spyOn(clipboardRulesServiceStub, 'isValidObject').and.callFake(
      () => spyResult.clipboardRulesServiceStub.isValidObject
    );
    spyOn(clipboardRulesServiceStub, 'groupTypeAllowsCopy').and.callFake(
      () => spyResult.clipboardRulesServiceStub.groupTypeAllowsCopy
    );
    spyOn(clipboardRulesServiceStub, 'objectsAllowCopy').and.callFake(
      () => spyResult.clipboardRulesServiceStub.objectsAllowCopy
    );
    spyOn(clipboardRulesServiceStub, 'isValidScale').and.callFake(
      () => spyResult.clipboardRulesServiceStub.isValidScale
    );
    spyOn(clipboardRulesServiceStub, 'scaleAllowsObjectsPasted').and.callFake(
      () => spyResult.clipboardRulesServiceStub.scaleAllowsObjectsPasted
    );
    spyOn(annotationObjectStyler, 'setSpecialStyle');

    (canvasManager.getActiveCanvas as jasmine.Spy).and.callFake(() => fabricCanvasMock);
    (canvasManager.getActiveDrawingScale as jasmine.Spy).and.callFake(
      () => spyResult.CanvasManager.getActiveDrawingScale
    );
    (canvasManager.getObjectsByGroupId as jasmine.Spy).and.callFake(() => spyResult.CanvasManager.getObjectsByGroupId);

    spyOn(cursorEventsProcessor, 'getLastCanvasPointer').and.callFake(
      () => spyResult.CanvasManager.getLastCanvasPointer
    );

    spyOn(ObjectUtils, 'getObjectsOfObject').and.callFake(() => spyResult.ObjectUtils.getObjectsOfObject);
    spyOn(ObjectFactory, 'getActiveProperties').and.callFake(() => spyResult.ObjectFactory.getActiveProperties);
    spyOn(ObjectFactory, 'getWorkspaceIndexedLabel').and.callFake((label) => label + ' ' + 1);

    spyOn(toastServiceStub, 'warning');

    (workspaceUtil.getCollidingObjects as jasmine.Spy).and.returnValue([]);
  });

  it('should create an instance', () => {
    expect(annotationClipboard).toBeTruthy();
  });

  describe('copy()', () => {
    it("should return if active object on canvas does't exist", () => {
      spyResult.activeObject = null;

      annotationClipboard.copy();

      expect(fabricCanvasMock.getActiveObject).toHaveBeenCalled();
      expect(clipboardRulesServiceStub.groupTypeAllowsCopy).not.toHaveBeenCalled();
      expect(clipboardRulesServiceStub.objectsAllowCopy).not.toHaveBeenCalled();
    });

    describe('rules', () => {
      const reason = 'warning reason';

      it('should display warning if not groupTypeAllowsCopy', () => {
        spyResult.clipboardRulesServiceStub.groupTypeAllowsCopy = ruleResultFactory.failed(reason);

        annotationClipboard.copy();

        expect(fabricCanvasMock.getActiveObject).toHaveBeenCalled();
        expect(clipboardRulesServiceStub.groupTypeAllowsCopy).toHaveBeenCalledWith(spyResult.activeObject);
        expect(toastServiceStub.warning).toHaveBeenCalledWith(reason);
        expect(clipboardRulesServiceStub.objectsAllowCopy).not.toHaveBeenCalled();
      });

      it('should display warning if not objectsAllowCopy', () => {
        spyResult.clipboardRulesServiceStub.objectsAllowCopy = ruleResultFactory.failed(reason);

        annotationClipboard.copy();

        expect(fabricCanvasMock.getActiveObject).toHaveBeenCalled();
        expect(clipboardRulesServiceStub.groupTypeAllowsCopy).toHaveBeenCalledWith(spyResult.activeObject);
        expect(toastServiceStub.warning).toHaveBeenCalledWith(reason);
        expect(clipboardRulesServiceStub.objectsAllowCopy).toHaveBeenCalledWith(spyResult.activeObject);
      });
    });

    describe('ensureObjects', () => {
      [AnnotationsConstants.GROUP_TYPE.polygonCircle, AnnotationsConstants.GROUP_TYPE.polygonWorkspaceCircle].forEach(
        (circleType) => {
          it(`should select polygon for circle type = ${circleType}`, () => {
            const polygon =
              circleType === AnnotationsConstants.GROUP_TYPE.polygonCircle
                ? { groupType: AnnotationsConstants.GROUP_TYPE.connectedPolygon }
                : { groupType: AnnotationsConstants.GROUP_TYPE.polygonWorkspace };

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
        }
      );

      [
        AnnotationsConstants.GROUP_TYPE.circle,
        AnnotationsConstants.GROUP_TYPE.pointGroup,
        AnnotationsConstants.GROUP_TYPE.searchResults,
        AnnotationsConstants.GROUP_TYPE.stickyNote,
        AnnotationsConstants.GROUP_TYPE.rectangle,
        AnnotationsConstants.GROUP_TYPE.rectangleWorkspace,
        AnnotationsConstants.GROUP_TYPE.connectedPolygon,
        AnnotationsConstants.GROUP_TYPE.polygonWorkspace,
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
            groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine,
            ordinal: 1,
            groupId,
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jasmine.createSpy('fabric.Object.setCoords'),
            calcACoords: jasmine.createSpy('fabric.Object.calcACoords').and.returnValue({
              tl: { x: 1, y: 1 },
              tr: { x: 2, y: 1 },
              bl: { x: 1, y: 2 },
              br: { x: 2, y: 2 },
            }),
          },
          {
            type: 'line',
            groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine,
            ordinal: 2,
            groupId,
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jasmine.createSpy('fabric.Object.setCoords'),
            calcACoords: jasmine.createSpy('fabric.Object.calcACoords').and.returnValue({
              tl: { x: 1, y: 1 },
              tr: { x: 2, y: 1 },
              bl: { x: 1, y: 2 },
              br: { x: 2, y: 2 },
            }),
          },
          {
            type: 'amorphousVertex',
            groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine,
            ordinal: 3,
            groupId,
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jasmine.createSpy('fabric.Object.setCoords'),
            calcACoords: jasmine.createSpy('fabric.Object.calcACoords').and.returnValue({
              tl: { x: 1, y: 1 },
              tr: { x: 2, y: 1 },
              bl: { x: 1, y: 2 },
              br: { x: 2, y: 2 },
            }),
          },
        ];
        spyResult.activeObject = dimensionLine[0]; // amorphousVertex

        spyResult.ObjectUtils.getObjectsOfObject = [spyResult.activeObject];
        spyResult.CanvasManager.getObjectsByGroupId = dimensionLine;

        annotationClipboard.copy();

        expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalledWith(spyResult.activeObject);
        expect(canvasManager.getObjectsByGroupId).toHaveBeenCalledWith(groupId);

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

        (fabricCanvasMock.getPointer as jasmine.Spy).and.callFake((e: MouseEvent) => ({
          x: e.clientX,
          y: e.clientY,
        }));

        let arrow = [
          {
            type: 'circle',
            groupType: AnnotationsConstants.GROUP_TYPE.arrow,
            ordinal: 1,
            groupId,
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jasmine.createSpy('fabric.Object.setCoords'),
          },
          {
            type: 'line',
            groupType: AnnotationsConstants.GROUP_TYPE.arrow,
            ordinal: 2,
            groupId,
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jasmine.createSpy('fabric.Object.setCoords'),
          },
          {
            type: 'triangle',
            groupType: AnnotationsConstants.GROUP_TYPE.arrow,
            ordinal: 3,
            groupId,
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jasmine.createSpy('fabric.Object.setCoords'),
          },
        ];
        spyResult.activeObject = arrow[0];

        spyResult.ObjectUtils.getObjectsOfObject = [spyResult.activeObject];
        spyResult.CanvasManager.getObjectsByGroupId = arrow;

        annotationClipboard.copy();

        expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalledWith(spyResult.activeObject);
        expect(canvasManager.getObjectsByGroupId).toHaveBeenCalledWith(groupId);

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
    });

    it('should select all circles and lines between first and last selected circles for highlighterLine', () => {
      const groupId = 'groupId';
      let annotation;
      const highlighterLine = [];

      for (let i = 0; i < 11; i++) {
        if (i % 2 === 0) {
          //create circle
          annotation = {
            type: AnnotationsConstants.TYPE.circle,
            groupType: AnnotationsConstants.GROUP_TYPE.highlighterLine,
            ordinal: i + 1,
            groupId,
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jasmine.createSpy('fabric.Object.setCoords'),
            calcACoords: jasmine.createSpy('fabric.Object.calcACoords').and.returnValue({
              tl: { x: 1, y: 1 },
              tr: { x: 2, y: 1 },
              bl: { x: 1, y: 2 },
              br: { x: 2, y: 2 },
            }),
          };
        } else {
          //create line
          annotation = {
            type: AnnotationsConstants.TYPE.line,
            groupType: AnnotationsConstants.GROUP_TYPE.highlighterLine,
            ordinal: i + 1,
            groupId,
            clone: function (cloneCallback) {
              cloneCallback(Object.assign({}, this));
            },
            set: function (propertySet) {
              Object.assign(this, propertySet);
            },
            setCoords: jasmine.createSpy('fabric.Object.setCoords'),
            calcACoords: jasmine.createSpy('fabric.Object.calcACoords').and.returnValue({
              tl: { x: 1, y: 1 },
              tr: { x: 2, y: 1 },
              bl: { x: 1, y: 2 },
              br: { x: 2, y: 2 },
            }),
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
      spyResult.CanvasManager.getObjectsByGroupId = highlighterLine;

      annotationClipboard.copy();

      expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalledWith(spyResult.activeObject);
      expect(canvasManager.getObjectsByGroupId).toHaveBeenCalledWith(groupId);

      const clipboard = annotationClipboard.getClipboard();
      expect(clipboard.type).toEqual('group');

      const clipBoardObjects = clipboard.getObjects();
      expect(clipBoardObjects.length).toEqual(7);

      clipBoardObjects.forEach((obj, i) => {
        const ordinal = i + indexSecondCircle + 1;
        expect(obj.ordinal).toEqual(ordinal);
        expect(obj.groupId).toEqual(groupId);
        expect(obj.groupType).toEqual(AnnotationsConstants.GROUP_TYPE.highlighterLine);
        if (i % 2 === 0) {
          expect(obj.type).toEqual('circle');
        } else {
          expect(obj.type).toEqual('line');
        }
      });
    });

    it('should write in the clipboard', () => {
      const polygon = { groupType: AnnotationsConstants.GROUP_TYPE.connectedPolygon };
      const circle = {
        groupType: AnnotationsConstants.GROUP_TYPE.polygonCircle,
        type: AnnotationsConstants.GROUP_TYPE.polygonCircle,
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
      spyResult.ObjectUtils.getObjectsOfObject = [spyResult.activeObject];
    });

    it('should return if the clipboard is empty', () => {
      annotationClipboard.paste();

      expect(canvasManager.getActiveDrawingScale).not.toHaveBeenCalled();
      expect(clipboardRulesServiceStub.isValidScale).not.toHaveBeenCalled();
      expect(canvasManager.getActiveCanvas).not.toHaveBeenCalled();
      expect(ObjectUtils.getObjectsOfObject).not.toHaveBeenCalled();
      expect(clipboardRulesServiceStub.scaleAllowsObjectsPasted).not.toHaveBeenCalled();
      expect(ObjectFactory.getActiveProperties).not.toHaveBeenCalled();
      expect(annotationObjectStyler.setSpecialStyle).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
    });

    it('should ungroup on canvas if copied annotations are group', () => {
      spyResult.activeObject.type = 'group';

      spyResult.activeObject.ungroupOnCanvas = jasmine.createSpy('clipboard.ungroupOnCanvas');

      annotationClipboard.copy();
      annotationClipboard.paste();

      const callback = (pasteManager.queuePasteExecution as jasmine.Spy).calls.mostRecent().args[0];
      callback();

      expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');
      expect(spyResult.activeObject.ungroupOnCanvas).toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(fabricCanvasMock.fire).toHaveBeenCalled();
      expect(fabricCanvasMock.setActiveObject).toHaveBeenCalled();
      expect(canvasManager.saveObjects).toHaveBeenCalled();
    });

    it('should fire the "object:moving" and "object:modified" events on canvas on copy annotation', () => {
      annotationClipboard.copy();
      annotationClipboard.paste();

      const callback = (pasteManager.queuePasteExecution as jasmine.Spy).calls.mostRecent().args[0];
      callback();

      expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');
      expect(fabricCanvasMock.fire).toHaveBeenCalled();

      const fireCalls = (fabricCanvasMock.fire as jasmine.Spy).calls.all();

      expect(fireCalls.length).toEqual(2);
      expect(fireCalls[0].args[0]).toEqual('object:moving');
      expect(fireCalls[1].args[0]).toEqual('object:modified');
    });

    it('should setCoords if copied annotations are activeSelection', () => {
      spyResult.activeObject.type = 'activeSelection';
      spyResult.activeObject.setCoords = jasmine.createSpy('clipboard.setCoords');

      annotationClipboard.copy();
      annotationClipboard.paste();

      const callback = (pasteManager.queuePasteExecution as jasmine.Spy).calls.mostRecent().args[0];
      callback();

      expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');
      expect(spyResult.activeObject.setCoords).toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(fabricCanvasMock.fire).toHaveBeenCalled();
      expect(fabricCanvasMock.setActiveObject).toHaveBeenCalled();
      expect(canvasManager.saveObjects).toHaveBeenCalled();
    });

    it('should set coords for originX === "left" and originY === "top"', () => {
      expect(spyResult.activeObject.left).toEqual(5);
      expect(spyResult.activeObject.top).toEqual(5);

      spyResult.activeObject.originX = 'left';
      spyResult.activeObject.originY = 'top';

      annotationClipboard.copy();
      annotationClipboard.paste();

      const callback = (pasteManager.queuePasteExecution as jasmine.Spy).calls.mostRecent().args[0];
      callback();

      expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');

      const pastedObj = (ObjectUtils.getObjectsOfObject as jasmine.Spy).calls.mostRecent().args[0];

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

      const getObjectsOfObjectCalls = (ObjectUtils.getObjectsOfObject as jasmine.Spy).calls.mostRecent();
      const cloneObj = getObjectsOfObjectCalls.returnValue[0];
      const callback = (pasteManager.queuePasteExecution as jasmine.Spy).calls.mostRecent().args[0];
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

      const callback = (pasteManager.queuePasteExecution as jasmine.Spy).calls.mostRecent().args[0];
      callback();

      expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');
      expect(canvasManager.saveObjects).toHaveBeenCalled();
    });

    describe('permissions', () => {
      beforeEach(() => {
        annotationClipboard.copy();
      });

      it('should not paste if scale of active drawing is invalid', () => {
        spyResult.clipboardRulesServiceStub.isValidScale = ruleResultFactory.failed();

        annotationClipboard.paste();

        expect(pasteManager.queuePasteExecution).not.toHaveBeenCalled();
        expect(ObjectFactory.getActiveProperties).not.toHaveBeenCalled();
        expect(canvasManager.getActiveDrawingScale).toHaveBeenCalled();
      });

      it('should not paste if object(s) copied is/are empty', () => {
        spyResult.ObjectUtils.getObjectsOfObject = [];

        annotationClipboard.paste();

        const callback = (pasteManager.queuePasteExecution as jasmine.Spy).calls.mostRecent().args[0];
        callback();

        expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');
        expect(ObjectFactory.getActiveProperties).not.toHaveBeenCalled();
        expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalled();
        expect(canvasManager.getActiveDrawingScale).toHaveBeenCalled();
        expect(clipboardRulesServiceStub.scaleAllowsObjectsPasted).not.toHaveBeenCalled();
      });

      it("should not paste if scale of active drawing doesn't allow paste", () => {
        spyResult.clipboardRulesServiceStub.scaleAllowsObjectsPasted = ruleResultFactory.failed();

        annotationClipboard.paste();

        const callback = (pasteManager.queuePasteExecution as jasmine.Spy).calls.mostRecent().args[0];
        callback();

        expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');
        expect(ObjectFactory.getActiveProperties).not.toHaveBeenCalled();
        expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalled();
        expect(canvasManager.getActiveDrawingScale).toHaveBeenCalled();
        expect(clipboardRulesServiceStub.scaleAllowsObjectsPasted).toHaveBeenCalled();
      });
    });

    describe('updateValuesOnClonedObjects()', () => {
      it('should set connections and details scale multiplier for dimensionLine', () => {
        const groupId = 'groupId';

        let startAmorphousVertex = {
          id: 'old-startAmorphousVertex-id',
          type: 'amorphousVertex',
          groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine,
          ordinal: 1,
          groupId,
          connectionIds: [] as ObjectConnectionIds[],
          clone: function (cloneCallback) {
            cloneCallback(Object.assign({}, this));
          },
          set: function (propertySet) {
            Object.assign(this, propertySet);
          },
          setCoords: jasmine.createSpy('fabric.Object.setCoords'),
          calcACoords: jasmine.createSpy('fabric.Object.calcACoords').and.returnValue({
            tl: { x: 1, y: 1 },
            tr: { x: 2, y: 1 },
            bl: { x: 1, y: 2 },
            br: { x: 2, y: 2 },
          }),
        };
        let line = {
          id: 'old-line-id',
          type: 'line',
          groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine,
          ordinal: 2,
          groupId,
          clone: function (cloneCallback) {
            cloneCallback(Object.assign({}, this));
          },
          set: function (propertySet) {
            Object.assign(this, propertySet);
          },
          setCoords: jasmine.createSpy('fabric.Object.setCoords'),
          calcACoords: jasmine.createSpy('fabric.Object.calcACoords').and.returnValue({
            tl: { x: 1, y: 1 },
            tr: { x: 2, y: 1 },
            bl: { x: 1, y: 2 },
            br: { x: 2, y: 2 },
          }),
        };
        let endAmorphousVertex = {
          id: 'old-endAmorphousVertex-id',
          type: 'amorphousVertex',
          groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine,
          ordinal: 3,
          groupId,
          connectionIds: [] as ObjectConnectionIds[],
          clone: function (cloneCallback) {
            cloneCallback(Object.assign({}, this));
          },
          set: function (propertySet) {
            Object.assign(this, propertySet);
          },
          setCoords: jasmine.createSpy('fabric.Object.setCoords'),
          calcACoords: jasmine.createSpy('fabric.Object.calcACoords').and.returnValue({
            tl: { x: 1, y: 1 },
            tr: { x: 2, y: 1 },
            bl: { x: 1, y: 2 },
            br: { x: 2, y: 2 },
          }),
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
        spyResult.CanvasManager.getObjectsByGroupId = cloneDeep(dimensionLine);

        annotationClipboard.copy();

        annotationClipboard.paste();

        const callback = (pasteManager.queuePasteExecution as jasmine.Spy).calls.mostRecent().args[0];
        callback();

        expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');

        const clipboard = annotationClipboard.getClipboard();
        expect(clipboard.type).toEqual('group');

        const clipboardObjects = clipboard.getObjects();
        expect(clipboardObjects.length).toEqual(3);

        expect(canvasManager.saveObjects).toHaveBeenCalled();
        const savedObjects = (canvasManager.saveObjects as jasmine.Spy).calls.mostRecent().args[0];
        expect(canvasManager.bindConnectedObjects).toHaveBeenCalledWith(savedObjects);
        expect(workspaceUtil.setObjectsWorkspace).toHaveBeenCalledWith(savedObjects);

        expect(savedObjects[0].connectionIds[0].lineId).toEqual(savedObjects[1].id);
        expect(savedObjects[0].connectionIds[0].mirrorObjId).toEqual(savedObjects[2].id);
        expect(savedObjects[2].connectionIds[0].lineId).toEqual(savedObjects[1].id);
        expect(savedObjects[2].connectionIds[0].mirrorObjId).toEqual(savedObjects[0].id);
      });

      [AnnotationsConstants.GROUP_TYPE.polygonWorkspace, AnnotationsConstants.GROUP_TYPE.rectangleWorkspace].forEach(
        (workspaceGroupType) => {
          it(`should set label on pasted ${workspaceGroupType}`, () => {
            const workspace = {
              type: workspaceGroupType,
              groupType: workspaceGroupType,
              set: function (propertySet) {
                Object.assign(this, propertySet);
              },
              setCoords: jasmine.createSpy('fabric.Object.setCoords'),
              clone: function (cloneCallback) {
                cloneCallback(Object.assign({}, this));
              },
              left: 5,
              top: 5,
            } as any;
            spyResult.ObjectUtils.getObjectsOfObject = [workspace];

            annotationClipboard.copy();
            annotationClipboard.paste();

            const callback = (pasteManager.queuePasteExecution as jasmine.Spy).calls.mostRecent().args[0];
            callback();

            expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');
            expect(ObjectFactory.getWorkspaceIndexedLabel).toHaveBeenCalledWith(
              `canvas.${workspaceGroupType}Label`,
              workspace.groupType,
              workspace.id
            );

            expect(workspace.label).toEqual(`canvas.${workspaceGroupType}Label 1`);
          });
        }
      );

      [AnnotationsConstants.GROUP_TYPE.polygonWorkspace, AnnotationsConstants.GROUP_TYPE.rectangleWorkspace].forEach(
        (workspaceGroupType) => {
          it(`should update scale on colliding objects with ${workspaceGroupType}`, () => {
            const workspace = {
              type: workspaceGroupType,
              groupType: workspaceGroupType,
              set: function (propertySet) {
                Object.assign(this, propertySet);
              },
              setCoords: jasmine.createSpy('fabric.Object.setCoords'),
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
              groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
            };

            (workspaceUtil.getCollidingObjects as jasmine.Spy).and.returnValue([line]);
            (workspaceUtil.updateAnnotationsScale as jasmine.Spy).and.returnValue([line]);

            annotationClipboard.copy();
            annotationClipboard.paste();

            const callback = (pasteManager.queuePasteExecution as jasmine.Spy).calls.mostRecent().args[0];
            callback();

            expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');
            expect(workspaceUtil.getCollidingObjects).toHaveBeenCalledWith(workspace);
            expect(workspaceUtil.updateAnnotationsScale).toHaveBeenCalledWith([line], workspace.detailScale);

            expect(canvasManager.saveObjects).toHaveBeenCalledWith([workspace, line], { isNew: true });
          });
        }
      );
    });

    it('should update connections for highlighterLine', () => {
      const groupId = 'groupId';

      const line = {
        id: 2,
        type: AnnotationsConstants.TYPE.line,
        groupType: AnnotationsConstants.GROUP_TYPE.highlighterLine,
        ordinal: 2,
        groupId,
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jasmine.createSpy('fabric.Object.setCoords'),
        calcACoords: jasmine.createSpy('fabric.Object.calcACoords').and.returnValue({
          tl: { x: 1, y: 1 },
          tr: { x: 2, y: 1 },
          bl: { x: 1, y: 2 },
          br: { x: 2, y: 2 },
        }),
      };

      const circle1 = {
        id: 1,
        type: AnnotationsConstants.TYPE.circle,
        groupType: AnnotationsConstants.GROUP_TYPE.highlighterLine,
        ordinal: 1,
        groupId,
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jasmine.createSpy('fabric.Object.setCoords'),
        calcACoords: jasmine.createSpy('fabric.Object.calcACoords').and.returnValue({
          tl: { x: 1, y: 1 },
          tr: { x: 2, y: 1 },
          bl: { x: 1, y: 2 },
          br: { x: 2, y: 2 },
        }),
        connectionIds: [
          {
            attach: 'start',
            lineId: line.id,
          },
        ],
      };

      const circle2 = {
        id: 3,
        type: AnnotationsConstants.TYPE.circle,
        groupType: AnnotationsConstants.GROUP_TYPE.highlighterLine,
        ordinal: 3,
        groupId,
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jasmine.createSpy('fabric.Object.setCoords'),
        calcACoords: jasmine.createSpy('fabric.Object.calcACoords').and.returnValue({
          tl: { x: 1, y: 1 },
          tr: { x: 2, y: 1 },
          bl: { x: 1, y: 2 },
          br: { x: 2, y: 2 },
        }),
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
      spyResult.CanvasManager.getObjectsByGroupId = cloneDeep(highlighterLine);

      annotationClipboard.copy();
      annotationClipboard.paste();

      const callback = (pasteManager.queuePasteExecution as jasmine.Spy).calls.mostRecent().args[0];
      callback();

      expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');

      const clipboard = annotationClipboard.getClipboard();
      expect(clipboard.type).toEqual('group');

      const clipboardObjects = clipboard.getObjects();
      expect(clipboardObjects.length).toEqual(3);

      expect(canvasManager.saveObjects).toHaveBeenCalled();
      const savedObjects = (canvasManager.saveObjects as jasmine.Spy).calls.mostRecent().args[0];
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalledWith(savedObjects);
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
        type: AnnotationsConstants.TYPE.line,
        groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
        ordinal: 2,
        groupId,
        takeoffId,
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jasmine.createSpy('fabric.Object.setCoords'),
        calcACoords: jasmine.createSpy('fabric.Object.calcACoords').and.returnValue({
          tl: { x: 1, y: 1 },
          tr: { x: 2, y: 1 },
          bl: { x: 1, y: 2 },
          br: { x: 2, y: 2 },
        }),
      };

      const circle1 = {
        id: 1,
        type: AnnotationsConstants.TYPE.circle,
        groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
        ordinal: 1,
        groupId,
        takeoffId,
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jasmine.createSpy('fabric.Object.setCoords'),
        calcACoords: jasmine.createSpy('fabric.Object.calcACoords').and.returnValue({
          tl: { x: 1, y: 1 },
          tr: { x: 2, y: 1 },
          bl: { x: 1, y: 2 },
          br: { x: 2, y: 2 },
        }),
        connectionIds: [
          {
            attach: 'start',
            lineId: line.id,
          },
        ],
      };

      const circle2 = {
        id: 3,
        type: AnnotationsConstants.TYPE.circle,
        groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
        ordinal: 3,
        groupId,
        takeoffId,
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jasmine.createSpy('fabric.Object.setCoords'),
        calcACoords: jasmine.createSpy('fabric.Object.calcACoords').and.returnValue({
          tl: { x: 1, y: 1 },
          tr: { x: 2, y: 1 },
          bl: { x: 1, y: 2 },
          br: { x: 2, y: 2 },
        }),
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
      spyResult.CanvasManager.getObjectsByGroupId = cloneDeep(connectedLine);

      annotationClipboard.copy();
      annotationClipboard.paste();

      const callback = (pasteManager.queuePasteExecution as jasmine.Spy).calls.mostRecent().args[0];
      callback();

      expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');

      const clipboard = annotationClipboard.getClipboard();
      expect(clipboard.type).toEqual('group');

      const clipboardObjects = clipboard.getObjects();
      expect(clipboardObjects.length).toEqual(3);

      expect(canvasManager.saveObjects).toHaveBeenCalled();
      const savedObjects = (canvasManager.saveObjects as jasmine.Spy).calls.mostRecent().args[0];
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalledWith(savedObjects);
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
        groupType: AnnotationsConstants.GROUP_TYPE.arrow,
        ordinal: 2,
        groupId,
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jasmine.createSpy('fabric.Object.setCoords'),
      };

      const triangle = {
        id: 3,
        groupType: AnnotationsConstants.GROUP_TYPE.arrow,
        ordinal: 3,
        groupId,
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jasmine.createSpy('fabric.Object.setCoords'),
        connectionIds: [
          {
            attach: 'start',
            lineId: line.id,
          },
        ],
      };

      const circle = {
        id: 1,
        groupType: AnnotationsConstants.GROUP_TYPE.arrow,
        ordinal: 1,
        groupId,
        clone: function (cloneCallback) {
          cloneCallback(Object.assign({}, this));
        },
        set: function (propertySet) {
          Object.assign(this, propertySet);
        },
        setCoords: jasmine.createSpy('fabric.Object.setCoords'),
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
      spyResult.CanvasManager.getObjectsByGroupId = cloneDeep(arrowLine);

      annotationClipboard.copy();
      annotationClipboard.paste();

      const callback = (pasteManager.queuePasteExecution as jasmine.Spy).calls.mostRecent().args[0];
      callback();

      expect(pasteManager.queuePasteExecution).toHaveBeenCalledWith(callback, 'annotation');

      const clipboard = annotationClipboard.getClipboard();
      expect(clipboard.type).toEqual('group');

      const clipboardObjects = clipboard.getObjects();
      expect(clipboardObjects.length).toEqual(3);

      expect(canvasManager.saveObjects).toHaveBeenCalled();
      const savedObjects = (canvasManager.saveObjects as jasmine.Spy).calls.mostRecent().args[0];
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalledWith(savedObjects);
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
