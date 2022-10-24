import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/estimating/annotations/util';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import AnnotationsHelper from '../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Config from '../config/config';
import Constants, { MODES } from '../config/constants';
import CallbackInvoker from '../core/callback-invoker';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { PolarUtils } from '../core/utilities.polar';
import PointGroupTool from './point-group';

describe('PointGroupTool', () => {
  let dataSerializer: DataSerializer;
  let utilities: Utilities;
  let pointGroupTool: PointGroupTool;
  let decoration: Decoration;

  let spyResults: any;

  beforeEach(() => {
    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);

    pointGroupTool = new PointGroupTool(dataSerializer, utilities, decoration);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    pointGroupTool.initialize(ActiveCanvas.canvas);

    ActiveTool.setDefaultTool();
    ActiveMode.mode.name = MODES.select;
    ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.pointGroup;
    ActiveMode.isPanning = false;

    spyResults = {
      Selector: {
        getObjectGroup: [AnnotationsHelper.generateAnnotationObjects_circles(1)[0]],
      },
    };

    (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.returnValue({ x: 2, y: 3 });

    CallbackInvoker.invoke = () => {};
    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeCancelRunCallback');

    (dataSerializer.serializeAllObjects as jasmine.Spy).and.callFake(() => [{ id: 'serialized_object_Id' }]);

    spyOn(ObjectFactory, 'buildCircle').and.callFake((options, left, top) =>
      Object.assign(
        {
          type: 'circle',
          left,
          top,
          showDecorations: jasmine.createSpy('fabric.Object.showDecorations'),
          updateDecorations: jasmine.createSpy('fabric.Object.updateDecorations'),
        },
        options
      )
    );
    spyOn(ObjectUtils, 'generateGuid').and.returnValue('newTestGuid');
    spyOn(ObjectUtils, 'destroy');

    spyOn(PolarUtils, 'getPointerOrPolarCoords').and.callFake(() => ({ x: 12, y: 13 }));

    spyOn(Selector, 'getObjectGroup').and.callFake(() => spyResults.Selector.getObjectGroup);

    spyOn(Utilities, 'resetActiveTool');
    Config.showPointText = true;
  });

  afterEach(() => {
    ActiveTool.setDefaultTool();
    ActiveRun.run = [];
    Config.DRAWINGSCALE = Config.getDefaultScale();
  });

  /**
   * Returns options argument (0) of ObjectFactory.buildCircle's most recent call.
   */
  function getBuildCircleOptions() {
    return (ObjectFactory.buildCircle as jasmine.Spy).calls.mostRecent().args[0];
  }

  describe('isActive', () => {
    it('should return true if active tool is points group and drawing has valid scale', () => {
      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.pointGroup;
      spyOn(Config, 'isValidScale').and.returnValue(true);
      const result = pointGroupTool.isActive();
      expect(result).toBe(true);
    });

    it('should return true if active tool is connected line and AnnotationTool active method is `cancelRun`', () => {
      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.pointGroup;
      const result = pointGroupTool.isActive('cancelRun');
      expect(result).toBe(true);
    });

    it('should return false if active tool is NOT points group', () => {
      ActiveTool.tool.name = 'not_' + AnnotationsConstants.GROUP_TYPE.pointGroup;
      const result = pointGroupTool.isActive();
      expect(result).toBe(false);
    });

    it('should return false if active tool is points group and drawing has not set a scale', () => {
      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.pointGroup;
      Config.DRAWINGSCALE = Config.getDefaultScale();
      const result = pointGroupTool.isActive();
      expect(result).toBe(false);
    });
  });

  describe('onMouseUp', () => {
    let event: MouseEvent;
    beforeEach(() => {
      ActiveTool.properties.pointText = null;
    });

    describe('if secondary button (right click) was pressed', () => {
      beforeEach(() => {
        event = new MouseEvent('test', { button: 2 });
      });

      it('should do nothing', () => {
        pointGroupTool.onMouseUp({ e: event });

        expect(ObjectUtils.generateGuid).not.toHaveBeenCalled();
        expect(ObjectFactory.buildCircle).not.toHaveBeenCalled();
        expect(utilities.setObjectSpecialStyle).not.toHaveBeenCalled();
        expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
        expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
      });
    });

    describe('if main button (left click) was pressed', () => {
      beforeEach(() => {
        event = new MouseEvent('test');
        PolarUtils.polarCountEnabled = true;
      });

      it('should build circles as takeoff', () => {
        ActiveTool.tool.takeoffId = 'test_takeoffId';

        pointGroupTool.onMouseUp({ e: event });

        const options = getBuildCircleOptions();

        expect(options).toEqual(
          jasmine.objectContaining({
            groupId: 'newTestGuid',
            counted: true,
            takeoffId: 'test_takeoffId',
            groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
            ordinal: 1,
            decorationText: null,
            takeoffItem: null,
            width: 25,
            height: 25,
          })
        );

        const addedPoint = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0])[0];

        expect(addedPoint).toEqual(
          jasmine.objectContaining({
            groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
            type: 'circle',
            left: 2,
            top: 3,
            groupId: 'newTestGuid',
            ordinal: 1,
            counted: true,
            takeoffId: 'test_takeoffId',
            decorationText: null,
            takeoffItem: null,
            width: 25,
            height: 25,
            selectable: false,
          })
        );

        expect(PolarUtils.getPointerOrPolarCoords).not.toHaveBeenCalled();
        expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalled();
      });

      it('should build circles', () => {
        pointGroupTool.onMouseUp({ e: event });

        const options = getBuildCircleOptions();

        expect(options).toEqual(
          jasmine.objectContaining({
            groupId: 'newTestGuid',
            counted: true,
            groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
            takeoffId: null,
            ordinal: 1,
            decorationText: null,
            width: 25,
            height: 25,
          })
        );

        const addedPoint = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0])[0];

        expect(addedPoint).toEqual(
          jasmine.objectContaining({
            counted: true,
            decorationText: null,
            groupId: 'newTestGuid',
            groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
            takeoffId: null,
            height: 25,
            left: 2,
            ordinal: 1,
            selectable: false,
            top: 3,
            type: 'circle',
            width: 25,
          })
        );

        expect(PolarUtils.getPointerOrPolarCoords).not.toHaveBeenCalled();
        expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalled();
        expect(ObjectFactory.buildCircle).toHaveBeenCalledWith(options, 2, 3);
        expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(addedPoint);
        expect(ActiveCanvas.canvas.add).toHaveBeenCalled();
        expect(CallbackInvoker.invoke).toHaveBeenCalledWith({
          name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
          type: 'notify',
          data: { currentRun: [{ id: 'serialized_object_Id' }] },
        });
        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      });

      it('should build polar mode circles if polar count is enabled', () => {
        pointGroupTool.onMouseUp({ e: event });
        pointGroupTool.onMouseUp({ e: event });
        pointGroupTool.onMouseUp({ e: event });

        const options = getBuildCircleOptions();

        expect(options).toEqual(
          jasmine.objectContaining({
            groupId: 'newTestGuid',
            counted: true,
            groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
            takeoffId: null,
            ordinal: 3,
            decorationText: null,
            width: 25,
            height: 25,
            pointText: null,
          })
        );

        const addedObjects = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);
        const firstPoint = addedObjects[0];
        const secondPoint = addedObjects[1];
        const thirdPoint = addedObjects[2];

        expect(firstPoint).toEqual(
          jasmine.objectContaining({
            groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
            takeoffId: null,
            type: 'circle',
            left: 2,
            top: 3,
            groupId: 'newTestGuid',
            ordinal: 1,
            counted: true,
            decorationText: null,
            width: 25,
            height: 25,
            selectable: false,
          })
        );
        expect(secondPoint).toEqual(
          jasmine.objectContaining({
            groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
            takeoffId: null,
            type: 'circle',
            left: 12,
            top: 13,
            groupId: 'newTestGuid',
            ordinal: 2,
            counted: true,
            decorationText: null,
            width: 25,
            height: 25,
            selectable: false,
          })
        );
        expect(thirdPoint).toEqual(
          jasmine.objectContaining({
            groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
            takeoffId: null,
            type: 'circle',
            left: 12,
            top: 13,
            groupId: 'newTestGuid',
            ordinal: 3,
            counted: true,
            decorationText: null,
            width: 25,
            height: 25,
            selectable: false,
          })
        );

        expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledTimes(1);
        expect(PolarUtils.getPointerOrPolarCoords).toHaveBeenCalledTimes(2);
      });

      it('should not build polar mode circles if polar count is disabled', () => {
        PolarUtils.polarCountEnabled = false;

        pointGroupTool.onMouseUp({ e: event });
        pointGroupTool.onMouseUp({ e: event });
        pointGroupTool.onMouseUp({ e: event });

        expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledTimes(3);
        expect(PolarUtils.getPointerOrPolarCoords).not.toHaveBeenCalled();
      });

      it('should build circle with groupId', () => {
        ActiveTool.tool.groupId = 'defined-groupId';

        pointGroupTool.onMouseUp({ e: event });

        const options = getBuildCircleOptions();

        expect(options).toEqual(
          jasmine.objectContaining({
            groupId: 'defined-groupId',
            counted: true,
            groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
            takeoffId: null,
            ordinal: 1,
            decorationText: null,
            width: 25,
            height: 25,
            pointText: null,
          })
        );

        const addedPoint = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0])[0];

        expect(addedPoint).toEqual(
          jasmine.objectContaining({
            counted: true,
            decorationText: null,
            groupId: 'defined-groupId',
            groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
            takeoffId: null,
            height: 25,
            left: 2,
            ordinal: 1,
            selectable: false,
            top: 3,
            type: 'circle',
            width: 25,
          })
        );
      });

      it('should build addition circles', () => {
        ActiveTool.tool.isAddition = true;

        pointGroupTool.onMouseUp({ e: event });

        const options = getBuildCircleOptions();

        expect(options).toEqual(
          jasmine.objectContaining({
            groupId: 'newTestGuid',
            groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
            ordinal: 2,
            counted: true,
            decorationText: null,
            fill: undefined,
            stroke: undefined,
            radius: 7,
            baseFill: undefined,
            baseStroke: undefined,
            baseVertexStroke: undefined,
            vertexStroke: undefined,
            strokeWidth: 4,
            takeoffId: undefined,
            takeoffItem: undefined,
            jobId: undefined,
            jobName: undefined,
            width: 25,
            height: 25,
            pointText: null,
            description: 'description',
            customDescription: 'customDescription',
          })
        );

        const points = ActiveRun.run;

        expect(points.length).toEqual(2);
        expect(points[0]).toBe(spyResults.Selector.getObjectGroup[0]);
        expect(points[1]).toEqual(
          jasmine.objectContaining({
            type: 'circle',
            left: 12,
            top: 13,
            groupId: 'newTestGuid',
            groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
            ordinal: 2,
            counted: true,
            decorationText: null,
            fill: undefined,
            stroke: undefined,
            radius: 7,
            baseFill: undefined,
            baseStroke: undefined,
            baseVertexStroke: undefined,
            vertexStroke: undefined,
            strokeWidth: 4,
            takeoffId: undefined,
            takeoffItem: undefined,
            jobId: undefined,
            jobName: undefined,
            width: 25,
            height: 25,
            selectable: false,
            pointText: null,
            description: 'description',
            customDescription: 'customDescription',
          })
        );
      });

      it('should build circles and add pointText', () => {
        const pointText = 'sample text';
        ActiveTool.properties.pointText = pointText;

        pointGroupTool.onMouseUp({ e: event });

        const addedCircle = (ActiveCanvas.canvas.add as jasmine.Spy).calls.first().args[0];

        expect(addedCircle.pointText).toEqual(pointText);

        const decorationAttachArgs = (decoration.attach as jasmine.Spy).calls.mostRecent().args;

        expect(decorationAttachArgs[0]).toEqual(addedCircle);
        expect(decoration.attach).toHaveBeenCalledWith(
          addedCircle,
          jasmine.objectContaining({
            specialType: 'textDecoration',
            text: pointText,
          }),
          true
        );
        expect(decorationAttachArgs[2]).toEqual(true);

        expect(addedCircle.showDecorations).toHaveBeenCalledWith(true);
      });

      it('should build circles and not add pointText', () => {
        const pointText = null;
        ActiveTool.properties.pointText = pointText;

        pointGroupTool.onMouseUp({ e: event });

        const addedCircle = (ActiveCanvas.canvas.add as jasmine.Spy).calls.first().args[0];

        expect(addedCircle.pointText).toEqual(pointText);

        expect(decoration.attach).not.toHaveBeenCalled();
        expect(addedCircle.showDecorations).not.toHaveBeenCalled();
      });
    });
    it('should do nothing when panMode is active', () => {
      event = new MouseEvent('test', { button: 2 });
      ActiveMode.mode.name = MODES.pan;
      pointGroupTool.onMouseUp({ e: event });

      expect(ObjectUtils.generateGuid).not.toHaveBeenCalled();
    });
  });

  describe('onKeyDown', () => {
    beforeEach(() => {
      spyOn(pointGroupTool, 'endRun');
    });

    it('should end run if key is enter', () => {
      pointGroupTool.onKeyDown({ which: Constants.KEY_CODES.Enter });
      expect(pointGroupTool.endRun).toHaveBeenCalledWith({});
    });

    it('should do nothing for other keys', () => {
      pointGroupTool.onKeyDown({ which: 'unknown' });
      expect(pointGroupTool.endRun).not.toHaveBeenCalled();
    });
  });

  describe('onObjectModified', () => {
    it('should not draw circles annotations', () => {
      pointGroupTool.onObjectModified();

      pointGroupTool.onMouseUp({ e: new MouseEvent('test') });

      expect(ObjectUtils.generateGuid).not.toHaveBeenCalled();
      expect(ObjectFactory.buildCircle).not.toHaveBeenCalled();
      expect(utilities.setObjectSpecialStyle).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
    });
  });

  describe('endRun', () => {
    it('should not call saveObjects if these are not set', () => {
      pointGroupTool.endRun();

      expect(dataSerializer.saveObjects).not.toHaveBeenCalled();
    });

    it('should save a valid run', () => {
      pointGroupTool.onMouseUp({ e: new MouseEvent('upTest') });
      pointGroupTool.onMouseUp({ e: new MouseEvent('upTest') });
      const addedObjects = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);

      pointGroupTool.endRun({});

      expect(dataSerializer.saveObjects).toHaveBeenCalledWith(addedObjects, {
        isNew: true,
        unCount: false,
        notify: true,
        context: null,
        runEnded: true,
      });
    });
  });

  describe('cancelRun', () => {
    let event: MouseEvent;
    beforeEach(() => {
      event = new MouseEvent('test');
    });

    it('should destroy the canvas objects', () => {
      pointGroupTool.onMouseUp({ e: event });
      pointGroupTool.onMouseUp({ e: event });
      pointGroupTool.onMouseUp({ e: event });

      pointGroupTool.cancelRun({});

      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(3);
    });

    [true, false].forEach((external) => {
      it('should invoke cancelRunCallBack', () => {
        pointGroupTool.onMouseUp({ e: event });

        (ActiveCanvas.canvas.requestRenderAll as jasmine.Spy).calls.reset();
        (CallbackInvoker.invoke as jasmine.Spy).calls.reset();

        const result = pointGroupTool.cancelRun({ isExternal: external });

        expect(ObjectUtils.destroy).toHaveBeenCalledTimes(1);

        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);

        expect(result).toEqual({
          isExternal: external,
          groupId: 'newTestGuid',
        });

        expect(Utilities.resetActiveTool).toHaveBeenCalled();
      });
    });

    it('should do nothing for existing points on addition', () => {
      ActiveTool.tool.isAddition = true;

      // should have 2 point for saving, 1 from addition and 1 from the mouse:up event
      pointGroupTool.onMouseUp({ e: event });

      pointGroupTool.cancelRun({});

      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(1);
    });
  });

  describe('undo', () => {
    it('should remove the point from canvas', () => {
      pointGroupTool.onMouseUp({ e: new MouseEvent('test') });
      pointGroupTool.onMouseUp({ e: new MouseEvent('test') });

      (ActiveCanvas.canvas.requestRenderAll as jasmine.Spy).calls.reset();

      pointGroupTool.undoInRun();

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);
      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(1);

      const addedObjects = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);
      expect(ActiveRun.run).toEqual([addedObjects[0]]);

      expect(CallbackInvoker.invoke).toHaveBeenCalledWith({
        name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
        type: 'notify',
        data: { currentRun: [{ id: 'serialized_object_Id' }] },
      });
    });

    describe('isAddition', () => {
      beforeEach(() => {
        ActiveTool.tool.isAddition = true;
      });

      it('should call cancel if all added points were reverted', () => {
        pointGroupTool.onMouseUp({ e: new MouseEvent('test') });

        pointGroupTool.undoInRun();
        pointGroupTool.undoInRun();

        expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, { isExternal: true });
      });
    });
  });
});
