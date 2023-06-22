import { CANVAS_CALLBACK_NAME, MultiPageRunInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { AnnotationGroupType, CircleStyle, DrawingCount } from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationQuantityProcessor,
  AnnotationsConstants,
  ObjectUtils,
} from '@hcworkspace/shared/estimating/annotations/util';
import { AnnotationCanvas } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import Config from '../config/config';
import Constants, { MODES } from '../config/constants';
import Calculate from '../core/calculate';
import CallbackInvoker from '../core/callback-invoker';
import Connection from '../core/connection';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { PolarUtils } from '../core/utilities.polar';
import { UncountUtils } from '../core/utilities.uncount';
import WorkspaceUtil from '../core/utilities.workspace';
import { CursorEventsProcessor } from '../events/cursor-events.processor';
import { DecorationSpecialTypes } from '../models/decoration-special-types';
import ConnectedLineTool from './connected-line';

describe('ConnectedLineTool', () => {
  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let connectedLineTool: ConnectedLineTool;
  let connection: Connection;
  let cursorEventsProcessor: CursorEventsProcessor;
  let dataSerializer: DataSerializer;
  let decoration: Decoration;
  let objectFactory: ObjectFactory;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;
  let spyResults: any;

  let canvas: AnnotationCanvas;

  beforeEach(() => {
    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor);
    spyOnAllFunctions(annotationQuantityProcessor);

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    cursorEventsProcessor = MockService(CursorEventsProcessor);
    spyOnAllFunctions(cursorEventsProcessor);

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);
    (decoration.drawLengthText as jasmine.Spy).and.callFake((text: string, options: any) =>
      Object.assign(
        { specialType: DecorationSpecialTypes.lengthDecoration, text: text, set: jasmine.createSpy('decoration.set') },
        options
      )
    );

    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil);
    spyOnAllFunctions(workspaceUtil);

    connectedLineTool = new ConnectedLineTool(
      annotationQuantityProcessor,
      connection,
      cursorEventsProcessor,
      dataSerializer,
      decoration,
      objectFactory,
      workspaceUtil,
      utilities
    );

    spyResults = {
      canvas: {
        getPointer: {
          x: 2,
          y: 3,
        },
      },
      DisconnectUtils: {
        isDisconnectActive: false,
      },
      ObjectFactory: {
        buildCircle: AnnotationsHelper.generateAnnotationObjects_circles(1, {
          groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
          top: 305,
          left: 387,
        })[0],
        buildLine: AnnotationsHelper.generateAnnotationObjects_lines(1, {
          groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
          x1: 100,
          y1: 200,
          x2: 150,
          y2: 250,
        })[0],
      },
      PolarUtils: {
        isPolarActive: false,
        getPointerOrPolarCoords: { x: 10, y: 20 },
        getPolarCoords: { x: 10, y: 20 },
      },
      Selector: {
        getObjectGroup: AnnotationsHelper.generateAnnotationObjects_connectedLine(2),
      },
      UncountUtils: {
        isUncountActive: false,
      },
    };

    canvas = FabricCanvasMock.getCanvas();
    connectedLineTool.initialize(canvas);

    ActiveTool.setDefaultTool();
    ActiveMode.mode.name = MODES.select;
    ActiveMode.isPanning = false;
    ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.connectedLine;
    ActiveTool.properties.elevation = 0;

    (canvas.getPointer as jasmine.Spy).and.callFake(() => spyResults.canvas.getPointer);

    (annotationQuantityProcessor.getQuantities as jasmine.Spy).and.returnValue({});

    spyOn(Calculate, 'calculatePolarAngle').and.returnValue({ x2: 0, y2: 0 });
    spyOn(Calculate, 'getScaledLineLengths').and.returnValue({ length: 1, rawLength: 1 });

    CallbackInvoker.invoke = () => {};
    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeCancelRunCallback');

    (connection.connect as jasmine.Spy).and.callFake((obj, connections) => {
      obj.connections = [...connections];
      connections[0].line.set(
        connections[0].attach === 'end' ? { x2: obj.left, y2: obj.top } : { x1: obj.left, y1: obj.top }
      );
    });

    (dataSerializer.serializeAllObjects as jasmine.Spy).and.callFake(() => [{ id: 'serialized_object_Id' }]);

    spyOn(Decoration, 'drawAdderText').and.callFake((text: string, options) =>
      Object.assign({ specialType: 'adderDecoration', text: text, set: jasmine.createSpy('decoration.set') }, options)
    );
    spyOn(Decoration, 'drawText').and.callFake((text: string, options) =>
      Object.assign({ specialType: 'textDecoration', text: text, set: jasmine.createSpy('decoration.set') }, options)
    );
    spyOn(Decoration, 'drawElevationText').and.callFake((value: number, uom: string, options) =>
      Object.assign(
        {
          specialType: 'elevationDecoration',
          text: (value > 0 ? '+' : '') + value + uom,
          set: jasmine.createSpy('decoration.set'),
        },
        options
      )
    );
    spyOn(Decoration, 'drawCrossPoint').and.callFake((x: number, y: number, radius: number, style: any) => ({
      line1: { specialType: 'crossPoint', x: x + 1, y: y + 1, radius, strokeDashArray: style } as any,
      line2: { specialType: 'crossPoint', x: x - 1, y: y - 1, radius, strokeDashArray: style } as any,
    }));

    spyOn(DisconnectUtils, 'isDisconnectActive').and.callFake(() => spyResults.DisconnectUtils.isDisconnectActive);

    (objectFactory.buildCircle as jasmine.Spy).and.callFake((options) =>
      Object.assign({}, spyResults.ObjectFactory.buildCircle, options)
    );
    spyOn(ObjectFactory, 'buildLine').and.callFake((options) =>
      Object.assign({}, spyResults.ObjectFactory.buildLine, options)
    );

    spyOn(ObjectUtils, 'generateGuid').and.returnValue('newTestGuid');
    spyOn(ObjectUtils, 'destroy');

    spyOn(PolarUtils, 'getPointerOrPolarCoords').and.callFake(() => spyResults.PolarUtils.getPointerOrPolarCoords);
    spyOn(PolarUtils, 'getPolarCoords').and.callFake(() => spyResults.PolarUtils.getPolarCoords);
    spyOn(PolarUtils, 'isPolarActive').and.callFake(() => spyResults.PolarUtils.isPolarActive);

    spyOn(Selector, 'getObjectGroup').and.callFake(() => spyResults.Selector.getObjectGroup);

    spyOn(UncountUtils, 'isUncountActive').and.callFake(() => spyResults.UncountUtils.isUncountActive);

    (workspaceUtil.getDetailScale as jasmine.Spy).and.returnValue({ workspaceId: '' });
    Config.showPointText = true;
  });

  afterEach(() => {
    ActiveTool.setDefaultTool();
    ActiveRun.run = [];

    ActiveCanvas.isInAdderMode = false;
    ActiveCanvas.adderValue = 0;
    ActiveTool.properties.elevation = 0;
    ActiveRun.valid = false;
    Config.DRAWINGSCALE = Config.getDefaultScale();
    Config.showPointText = true;
  });

  /**
   * Returns options argument (0) of ObjectFactory.buildCircle's most recent call.
   */
  function getBuildCircleOptions() {
    return (objectFactory.buildCircle as jasmine.Spy).calls.mostRecent().args[0];
  }

  function getBuildLineOptions() {
    return (ObjectFactory.buildLine as jasmine.Spy).calls.mostRecent().args[0];
  }

  describe('getDefaultOptions()', function () {
    [
      { propName: 'groupId', expected: '' },
      { propName: 'counted', expected: true },
      { propName: 'takeoffId', expected: undefined },
      { propName: 'takeoffItem', expected: undefined },
      { propName: 'industry', expected: undefined },
      { propName: 'layer', expected: undefined },
      { propName: 'layerId', expected: undefined },
      { propName: 'styleId', expected: undefined },
      { propName: 'counted', expected: true },
      { propName: 'ordinal', expected: 0 },
      { propName: 'elevation', expected: 0 },
      { propName: 'fill', expected: undefined },
      { propName: 'baseFill', expected: undefined },
      { propName: 'baseStroke', expected: undefined },
      { propName: 'baseVertexStroke', expected: undefined },
      { propName: 'stroke', expected: undefined },
      { propName: 'strokeWidth', expected: undefined },
      { propName: 'circleStyle', expected: undefined },
      { propName: 'symbolPointId', expected: undefined },
      { propName: 'radius', expected: undefined },
      { propName: 'vertexStroke', expected: undefined },
      { propName: 'strokeDashArray', expected: undefined },
      { propName: 'opacity', expected: undefined },
      { propName: 'angle', expected: undefined },
      { propName: 'flipX', expected: undefined },
      { propName: 'flipY', expected: undefined },
      { propName: 'detailScaleMultiplier', expected: null },
      { propName: 'workspaceId', expected: '' },
    ].forEach((testCase) =>
      it(`should reset options.${testCase.propName} to ${testCase.expected}`, function () {
        ActiveTool.tool.groupId = 'testGroupId';
        ActiveTool.tool.isAddition = true;

        const lastPoint = {};
        lastPoint[testCase.propName] = 'testValue';
        spyResults.Selector.getObjectGroup = [{}, lastPoint];

        connectedLineTool.onMouseMove({ e: new MouseEvent('test') });
        connectedLineTool.onMouseUp({ e: new MouseEvent('test') });

        connectedLineTool.endRun({});
        const options = connectedLineTool.getDefaultOptions();

        expect(options[testCase.propName]).toEqual(testCase.expected);
      })
    );
  });

  describe('isActive', () => {
    it('should return true if active tool is connected line and drawing has valid scale', () => {
      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.connectedLine;
      spyOn(Config, 'isValidScale').and.returnValue(true);
      const result = connectedLineTool.isActive();
      expect(result).toBe(true);
    });

    it('should return true if active tool is connected line and AnnotationTool active method is `cancelRun`', () => {
      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.connectedLine;
      const result = connectedLineTool.isActive('cancelRun');
      expect(result).toBe(true);
    });

    it('should return false if active tool is NOT connected line', () => {
      ActiveTool.tool.name = 'not_' + AnnotationsConstants.GROUP_TYPE.connectedLine;
      const result = connectedLineTool.isActive();
      expect(result).toBe(false);
    });

    it('should return false if active tool is connected line and drawing has not set a scale', () => {
      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.connectedLine;
      Config.DRAWINGSCALE = Config.getDefaultScale();
      const result = connectedLineTool.isActive();
      expect(result).toBe(false);
    });
  });

  describe('onMouseUp', () => {
    let event: MouseEvent;

    describe('if secondary button (right click) was pressed', () => {
      beforeEach(() => {
        event = new MouseEvent('test', { button: 2 });
      });

      it('should do nothing', () => {
        connectedLineTool.onMouseUp({ e: event });

        expect(ObjectUtils.generateGuid).not.toHaveBeenCalled();
        expect(objectFactory.buildCircle).not.toHaveBeenCalled();
        expect(utilities.setObjectSpecialStyle).not.toHaveBeenCalled();
        expect(canvas.add).not.toHaveBeenCalled();
        expect(canvas.requestRenderAll).not.toHaveBeenCalled();
      });
    });

    describe('if main button (left click) was pressed', () => {
      beforeEach(() => {
        event = new MouseEvent('test');
        Config.showSegmentLength = true;
        ActiveCanvas.isIsoMode = false;
      });

      it('should build circle and line as takeoff', () => {
        ActiveTool.tool.takeoffId = 'test_takeoffId';

        connectedLineTool.onMouseUp({ e: event });

        const circleOptions = getBuildCircleOptions();

        expect(circleOptions).toEqual(
          jasmine.objectContaining({
            counted: true,
            detailScaleMultiplier: undefined,
            elevation: 0,
            groupId: 'newTestGuid',
            groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
            isIsometric: false,
            ordinal: 2,
            takeoffId: 'test_takeoffId',
            takeoffItem: null,
            workspaceId: '',
          })
        );

        const addedCircle = (canvas.add as jasmine.Spy).calls.first().args[0];

        expect(addedCircle).toEqual(
          jasmine.objectContaining({
            circleStyle: 'circle',
            counted: true,
            detailScaleMultiplier: undefined,
            groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
            id: 'circle-id-0',
            left: 387,
            ordinal: 1,
            radius: 7,
            selectable: true,
            strokeWidth: 4,
            top: 305,
            type: 'circle',
            userName: 'Zaphod Beeblebrox',
            visible: true,
            workspaceId: '',
          })
        );

        expect(PolarUtils.getPolarCoords).not.toHaveBeenCalled();
        expect(canvas.getPointer).toHaveBeenCalled();

        const lineOptions = getBuildLineOptions();

        expect(lineOptions).toEqual(
          jasmine.objectContaining({
            counted: true,
            detailScaleMultiplier: undefined,
            elevation: 0,
            groupId: 'newTestGuid',
            groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
            isIsometric: false,
            ordinal: 2,
            takeoffId: 'test_takeoffId',
            takeoffItem: null,
            workspaceId: '',
          })
        );

        const addedLine = (canvas.add as jasmine.Spy).calls.mostRecent().args[0];

        expect(addedLine).toEqual(
          jasmine.objectContaining({
            counted: true,
            detailScaleMultiplier: undefined,
            groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
            id: 'line-id-1',
            left: 5,
            length: 1,
            selectable: true,
            top: 5,
            type: 'line',
            userName: 'Zaphod Beeblebrox',
            visible: true,
            workspaceId: '',
          })
        );
      });

      it('should build circle and line', () => {
        connectedLineTool.onMouseUp({ e: event });

        const circleOptions = getBuildCircleOptions();

        expect(circleOptions).toEqual(
          jasmine.objectContaining({
            counted: true,
            detailScaleMultiplier: undefined,
            elevation: 0,
            groupId: 'newTestGuid',
            groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
            isIsometric: false,
            ordinal: 2,
            workspaceId: '',
          })
        );

        const addedCircle = (canvas.add as jasmine.Spy).calls.first().args[0];

        expect(addedCircle).toEqual(
          jasmine.objectContaining({
            circleStyle: 'circle',
            counted: true,
            detailScaleMultiplier: undefined,
            groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
            id: 'circle-id-0',
            left: 387,
            ordinal: 1,
            radius: 7,
            selectable: true,
            strokeWidth: 4,
            top: 305,
            type: 'circle',
            userName: 'Zaphod Beeblebrox',
            visible: true,
            workspaceId: '',
          })
        );

        expect(PolarUtils.getPolarCoords).not.toHaveBeenCalled();

        const lineOptions = getBuildLineOptions();

        expect(lineOptions).toEqual(
          jasmine.objectContaining({
            counted: true,
            detailScaleMultiplier: undefined,
            elevation: 0,
            groupId: 'newTestGuid',
            groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
            isIsometric: false,
            ordinal: 2,
            workspaceId: '',
          })
        );

        const addedLine = (canvas.add as jasmine.Spy).calls.mostRecent().args[0];

        expect(addedLine).toEqual(
          jasmine.objectContaining({
            counted: true,
            detailScaleMultiplier: undefined,
            groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
            id: 'line-id-1',
            left: 5,
            length: 1,
            selectable: true,
            top: 5,
            type: 'line',
            userName: 'Zaphod Beeblebrox',
            visible: true,
            workspaceId: '',
          })
        );

        expect(ObjectUtils.generateGuid).toHaveBeenCalled();
        expect((canvas.getPointer as jasmine.Spy).calls.argsFor(0)).toEqual([event]);
        expect(PolarUtils.isPolarActive).toHaveBeenCalled();
        expect(ObjectFactory.buildLine).toHaveBeenCalledWith(circleOptions, [2, 3, 2, 3]);
        expect(decoration.drawLengthText).toHaveBeenCalledWith('', {
          groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
        });
        expect(decoration.attach).toHaveBeenCalled();
        expect(UncountUtils.isUncountActive).toHaveBeenCalled();
        expect(objectFactory.buildCircle).toHaveBeenCalledWith(circleOptions, 100, 200);
        expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(addedCircle);
        expect(canvas.add).toHaveBeenCalled();
        expect(workspaceUtil.getDetailScale).toHaveBeenCalled();
        expect(CallbackInvoker.invoke).toHaveBeenCalledWith({
          name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
          type: 'notify',
          data: { currentRun: [{ id: 'serialized_object_Id' }] },
        });
        expect(canvas.requestRenderAll).toHaveBeenCalled();

        expect(PolarUtils.getPolarCoords).not.toHaveBeenCalled();
      });

      [
        {
          uncounted: true,
          disconected: true,
          expectedCountedCircle: false,
          expectedCountedLine: false,
        },
        {
          uncounted: true,
          disconected: false,
          expectedCountedCircle: false,
          expectedCountedLine: true,
        },
        {
          uncounted: false,
          disconected: true,
          expectedCountedCircle: true,
          expectedCountedLine: false,
        },
        {
          uncounted: false,
          disconected: false,
          expectedCountedCircle: true,
          expectedCountedLine: true,
        },
      ].forEach((testCase) => {
        it(`should build ${testCase.expectedCountedCircle ? 'counted' : 'uncounted'} circle and ${
          testCase.expectedCountedLine ? 'counted' : 'uncounted'
        } line on uncounted = ${testCase.uncounted} and disconnected = ${testCase.disconected}`, () => {
          spyResults.UncountUtils.isUncountActive = testCase.uncounted;
          spyResults.DisconnectUtils.isDisconnectActive = testCase.disconected;

          connectedLineTool.onMouseUp({ e: event });

          const circleOptions = getBuildCircleOptions();
          expect(circleOptions.counted).toBe(!testCase.uncounted);

          const addedCircle = (canvas.add as jasmine.Spy).calls.first().args[0];
          expect(addedCircle.counted).toBe(testCase.expectedCountedCircle);

          const lineOptions = getBuildLineOptions();
          expect(lineOptions.counted).toBe(!testCase.uncounted);

          const addedLine = (canvas.add as jasmine.Spy).calls.mostRecent().args[0];
          expect(addedLine.counted).toBe(testCase.expectedCountedLine);
        });
      });

      it('should build polar circles and line when polar mode is active', () => {
        spyResults.PolarUtils.isPolarActive = true;

        connectedLineTool.onMouseUp({ e: event });
        connectedLineTool.onMouseMove({ e: event });
        connectedLineTool.onMouseUp({ e: event });

        expect(ObjectFactory.buildLine).toHaveBeenCalledWith(
          {
            groupId: 'newTestGuid',
            groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
            ordinal: 4,
            counted: true,
            locked: false,
            detailScaleMultiplier: undefined,
            workspaceId: '',
            elevation: 0,
            isIsometric: false,
          },
          [10, 20, 2, 3]
        );
        expect(objectFactory.buildCircle).toHaveBeenCalledWith(
          {
            groupId: 'newTestGuid',
            groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
            ordinal: 4,
            counted: true,
            locked: false,
            detailScaleMultiplier: undefined,
            workspaceId: '',
            elevation: 0,
            isIsometric: false,
          },
          100,
          200
        );

        expect(PolarUtils.isPolarActive).toHaveBeenCalled();
        expect(PolarUtils.getPolarCoords).toHaveBeenCalled();
      });

      it('should build polar circles and line when polar mode is active and isDisconnectActive is true', () => {
        spyResults.PolarUtils.isPolarActive = true;
        spyResults.DisconnectUtils.isDisconnectActive = true;

        connectedLineTool.onMouseUp({ e: event });
        connectedLineTool.onMouseMove({ e: event });
        connectedLineTool.onMouseUp({ e: event });

        expect(ObjectFactory.buildLine).toHaveBeenCalledWith(
          {
            groupId: 'newTestGuid',
            groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
            ordinal: 4,
            counted: true,
            locked: false,
            detailScaleMultiplier: undefined,
            workspaceId: '',
            elevation: 0,
            isIsometric: false,
          },
          [2, 3, 2, 3]
        );
        expect(objectFactory.buildCircle).toHaveBeenCalledWith(
          {
            groupId: 'newTestGuid',
            groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
            ordinal: 4,
            counted: true,
            locked: false,
            detailScaleMultiplier: undefined,
            workspaceId: '',
            elevation: 0,
            isIsometric: false,
          },
          100,
          200
        );

        expect(PolarUtils.isPolarActive).toHaveBeenCalled();
        expect(DisconnectUtils.isDisconnectActive).toHaveBeenCalled();
        expect(PolarUtils.getPolarCoords).not.toHaveBeenCalled();
      });

      it('should build circles and lines with adder value', () => {
        ActiveCanvas.isInAdderMode = true;
        ActiveCanvas.adderValue = 45;

        connectedLineTool.onMouseUp({ e: event });

        const addedCircle = (canvas.add as jasmine.Spy).calls.first().args[0];

        expect(addedCircle.adder).toEqual(45);
        expect(addedCircle.counted).toEqual(true);

        const decorationAttachArgs = (decoration.attach as jasmine.Spy).calls.mostRecent().args;

        expect(decorationAttachArgs[0]).toEqual(addedCircle);
        expect(decoration.attach).toHaveBeenCalledWith(
          addedCircle,
          jasmine.objectContaining({
            specialType: 'adderDecoration',
            text: '45' + Config.DRAWINGSCALE.drawingUoM.abbreviation,
          }),
          true
        );
        expect(decorationAttachArgs[2]).toEqual(true);

        expect(addedCircle.showDecorations).toHaveBeenCalledWith(true);
      });

      describe('pointText', () => {
        it('should add point text decoration, if active point text is defined and tool is NOT addition', () => {
          ActiveCanvas.isInAdderMode = true;
          ActiveTool.tool.isAddition = false;
          const pointText = 'sample text';
          ActiveTool.properties.pointText = pointText;

          connectedLineTool.onMouseUp({ e: event });

          const addedCircle = (canvas.add as jasmine.Spy).calls.first().args[0];

          expect(addedCircle.pointText).toEqual(pointText);

          const decorationAttachArgs = (decoration.attach as jasmine.Spy).calls.mostRecent().args;

          expect(decorationAttachArgs[0]).toEqual(addedCircle);
          expect(decoration.attach).toHaveBeenCalledWith(
            addedCircle,
            jasmine.objectContaining({
              specialType: 'textDecoration',
              text: pointText,
              position: 'bottom-right',
            }),
            true
          );
          expect(decorationAttachArgs[2]).toEqual(true);

          expect(addedCircle.showDecorations).toHaveBeenCalledWith(true);
        });

        it('should NOT add point text decoration, if active point text is NOT defined and tool is NOT addition', () => {
          ActiveTool.properties.pointText = null;
          ActiveTool.tool.isAddition = false;

          connectedLineTool.onMouseMove({ e: new MouseEvent('test', { clientX: 300, clientY: 600 }) });
          connectedLineTool.onMouseUp({ e: new MouseEvent('test', { clientX: 300, clientY: 600 }) });

          const addedCircle = (canvas.add as jasmine.Spy).calls.first().args[0];

          expect(addedCircle.pointText).toBeFalsy();

          expect(Decoration.drawText).not.toHaveBeenCalled();
          expect(addedCircle.showDecorations).not.toHaveBeenCalled();
        });

        it('should NOT add point text decoration, if active point text is defined BUT tool is addition and previous point does not have text', () => {
          ActiveTool.properties.pointText = 'something';
          ActiveTool.tool.isAddition = true;
          spyResults.Selector.getObjectGroup[spyResults.Selector.getObjectGroup.length - 1].pointText = undefined;

          connectedLineTool.onMouseMove({ e: new MouseEvent('test', { clientX: 300, clientY: 600 }) });
          connectedLineTool.onMouseUp({ e: new MouseEvent('test', { clientX: 300, clientY: 600 }) });

          const addedCircle = (canvas.add as jasmine.Spy).calls.first().args[0];

          expect(addedCircle.pointText).toBeFalsy();

          expect(Decoration.drawText).not.toHaveBeenCalled();
          expect(addedCircle.showDecorations).not.toHaveBeenCalled();
        });

        it('should set position of point text to top-right if not in addersAndElevationMode', () => {
          ActiveCanvas.isInAdderMode = false;
          ActiveTool.tool.isAddition = false;
          const pointText = 'sample text';
          ActiveTool.properties.pointText = pointText;

          connectedLineTool.onMouseUp({ e: event });

          const addedCircle = (canvas.add as jasmine.Spy).calls.first().args[0];

          expect(addedCircle.pointText).toEqual(pointText);

          const decorationAttachArgs = (decoration.attach as jasmine.Spy).calls.mostRecent().args;

          expect(decorationAttachArgs[0]).toEqual(addedCircle);
          expect(decoration.attach).toHaveBeenCalledWith(
            addedCircle,
            jasmine.objectContaining({
              specialType: 'textDecoration',
              text: pointText,
              position: 'top-right',
            }),
            true
          );
          expect(decorationAttachArgs[2]).toEqual(true);

          expect(addedCircle.showDecorations).toHaveBeenCalledWith(true);
        });
      });

      it('should build multipage circle on continuedRun', () => {
        const mockDrawingCounts: DrawingCount[] = [];

        const mockRunInfo: MultiPageRunInfo = {
          isNew: false,
          revisionId: 'revisionId',
          drawingName: 'drawingName',
          linkPointId: 'linkPointId',
          additionOptions: {
            layerId: 'layerId',
            styleId: 'styleId',
            baseFill: 'baseFill',
            baseStroke: 'baseStroke',
            baseVertexStroke: 'baseVertexStroke',
            strokeWidth: 3,
            opacity: 1,
            description: 'description',
            takeoffId: 'takeoffId',
          },
          multiPageId: 'multipagerunId',
          groupId: 'mockGroupId',
          groupType: AnnotationGroupType.lengthTakeoff,
          drawingCounts: mockDrawingCounts,
        };

        ActiveTool.tool.continuedRun = true;
        ActiveTool.tool.runInfo = mockRunInfo;
        ActiveCanvas.drawingId = undefined;
        ActiveCanvas.drawingName = undefined;

        connectedLineTool.onMouseUp({ e: event });

        const circleOptions = getBuildCircleOptions();

        expect(circleOptions).toEqual({
          groupId: 'newTestGuid',
          groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
          layerId: mockRunInfo.additionOptions.layerId,
          styleId: mockRunInfo.additionOptions.styleId,
          baseFill: mockRunInfo.additionOptions.baseFill,
          baseStroke: mockRunInfo.additionOptions.baseStroke,
          baseVertexStroke: mockRunInfo.additionOptions.baseVertexStroke,
          strokeWidth: mockRunInfo.additionOptions.strokeWidth,
          ordinal: 2,
          counted: true,
          detailScaleMultiplier: undefined,
          workspaceId: '',
          elevation: 0,
          opacity: mockRunInfo.additionOptions.opacity,
          multiPageId: mockRunInfo.multiPageId,
          isIsometric: false,
          description: mockRunInfo.additionOptions.description,
          takeoffId: mockRunInfo.additionOptions.takeoffId,
        });

        const addedCircle = (canvas.add as jasmine.Spy).calls.first().args[0];

        expect(addedCircle.multiDrawingLink).toEqual({
          linkRevisionId: mockRunInfo.revisionId,
          linkDrawingName: mockRunInfo.drawingName,
          linkPointId: mockRunInfo.linkPointId,
          linkGroupId: mockRunInfo.groupId,
          thisRevisionId: undefined,
          thisDrawingName: undefined,
          allCounts: mockRunInfo.drawingCounts,
        });

        expect(addedCircle.multiPageId).toEqual(mockRunInfo.multiPageId);
      });

      it('should build a circle with new elevation and display crossPoint lines ', () => {
        Config.DRAWINGSCALE.drawingUoM.abbreviation = 'm';
        Config.showPointText = true;
        const obj = {
          decorations: [{}],
          removeDecorations: jasmine.createSpy('obj.removeDecorations'),
        };
        (connectedLineTool as any).objectsToSave.push(obj);
        ActiveTool.properties.pointText = 'text';
        connectedLineTool.onMouseUp({ e: event });
        connectedLineTool.setElevation({ elevation: 55 });
        // mock new annotations before mouseUp
        spyResults.ObjectFactory.buildCircle = AnnotationsHelper.generateAnnotationObjects_circles(1, {
          groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
        })[0];
        spyResults.ObjectFactory.buildLine = AnnotationsHelper.generateAnnotationObjects_lines(1, {
          groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
        })[0];

        connectedLineTool.onMouseUp({ e: event });
        // mock new annotations before mouseUp
        spyResults.ObjectFactory.buildCircle = AnnotationsHelper.generateAnnotationObjects_circles(1, {
          groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
          ordinal: 5,
        })[0];
        spyResults.ObjectFactory.buildLine = AnnotationsHelper.generateAnnotationObjects_lines(1, {
          groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
          ordinal: 6,
        })[0];

        connectedLineTool.onMouseUp({ e: event });
        connectedLineTool.setElevation({ elevation: 85 });

        const addedAnnotations = (canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);

        expect(addedAnnotations[0].elevation).toEqual(55);
        expect(decoration.attach).toHaveBeenCalledWith(
          addedAnnotations[0],
          jasmine.objectContaining({
            specialType: 'elevationDecoration',
            text: '+55' + Config.DRAWINGSCALE.drawingUoM.abbreviation,
          }),
          true
        );
        expect(addedAnnotations[1].elevation).toEqual(55);
        expect(addedAnnotations[2].elevation).toEqual(55);
        expect(addedAnnotations[3].elevation).toEqual(55);
        expect(addedAnnotations[4].elevation).toEqual(85);
        expect(decoration.attach).toHaveBeenCalledWith(
          addedAnnotations[4],
          jasmine.objectContaining({
            radius: 7,
            specialType: 'crossPoint',
            strokeDashArray: [0, 0],
            x: 6,
            y: 6,
          }),
          true
        );
        expect(decoration.attach).toHaveBeenCalledWith(
          addedAnnotations[4],
          jasmine.objectContaining({
            radius: 7,
            specialType: 'crossPoint',
            strokeDashArray: [0, 0],
            x: 4,
            y: 4,
          }),
          true
        );
        expect(decoration.attach).toHaveBeenCalledWith(
          addedAnnotations[4],
          jasmine.objectContaining({
            specialType: 'elevationDecoration',
            text: '+85' + Config.DRAWINGSCALE.drawingUoM.abbreviation,
          }),
          true
        );
        expect(addedAnnotations[5].elevation).toEqual(85);

        expect(canvas.requestRenderAll).toHaveBeenCalled();
        expect(CallbackInvoker.invoke).toHaveBeenCalledWith({
          name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
          type: 'notify',
          data: { currentRun: [{ id: 'serialized_object_Id' }] },
        });
      });
    });
    it('should do nothing and when  panMode is active', () => {
      event = new MouseEvent('test', { button: 2 });
      ActiveMode.mode.name = MODES.pan;
      connectedLineTool.onMouseUp({ e: event });

      expect(ObjectUtils.generateGuid).not.toHaveBeenCalled();
    });
  });

  describe('onMouseMove', () => {
    let event: MouseEvent;
    beforeEach(() => {
      event = new MouseEvent('test');
    });

    it('should set coords x2, y2 for line', () => {
      connectedLineTool.onMouseUp({ e: event });

      const line = (canvas.add as jasmine.Spy).calls.all()[1].args[0];

      expect(line.x1).toBe(387);
      expect(line.x2).toBe(150);
      expect(line.y1).toBe(305);
      expect(line.y2).toBe(250);

      const newPointer = { x: 26, y: 49 };
      spyResults.PolarUtils.getPolarCoords = newPointer;

      connectedLineTool.onMouseMove(event);

      expect(line.x2).toBe(newPointer.x);
      expect(line.y2).toBe(newPointer.y);

      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should build line as uncounted when DisconnectUtils.isDisconnectActive = true', () => {
      connectedLineTool.onMouseUp({ e: event });

      const line = (canvas.add as jasmine.Spy).calls.all()[1].args[0];

      spyResults.DisconnectUtils.isDisconnectActive = true;

      connectedLineTool.onMouseMove(event);

      expect(line.counted).toBeFalsy();
    });

    it('should do nothing if the run is not started', () => {
      connectedLineTool.onMouseMove(event);

      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
    });
  });

  describe('onKeyDown', () => {
    beforeEach(() => {
      spyOn(connectedLineTool, 'endRun');
    });

    it('should end run if key is Enter', () => {
      ActiveRun.valid = true;
      connectedLineTool.onKeyDown({ which: Constants.KEY_CODES.Enter });
      expect(connectedLineTool.endRun).toHaveBeenCalledWith({
        continueRun: false,
        notify: false,
      });
    });

    it('should not end run if key is Enter and ActiveRun.valid = false', () => {
      ActiveRun.valid = false;
      connectedLineTool.onKeyDown({ which: Constants.KEY_CODES.Enter });
      expect(connectedLineTool.endRun).not.toHaveBeenCalled();
    });

    it('should do nothing for other keys', () => {
      connectedLineTool.onKeyDown({ which: 'unknown' });
      expect(connectedLineTool.endRun).not.toHaveBeenCalled();
    });

    it('should set the line in progress as disconected if DisconnectUtils.isDisconnectActive = true', () => {
      const event = new MouseEvent('test');
      connectedLineTool.onMouseUp({ e: event });
      spyResults.DisconnectUtils.isDisconnectActive = true;

      connectedLineTool.onKeyDown(event);

      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('endRun', () => {
    it('should not call saveObjects if these are not set', () => {
      connectedLineTool.endRun({});

      expect(dataSerializer.saveObjects).not.toHaveBeenCalled();
    });

    it('should not call saveObjects args is null', () => {
      connectedLineTool.endRun(null);

      expect(dataSerializer.saveObjects).not.toHaveBeenCalled();
    });

    it('should not call saveObjects args with notify', () => {
      connectedLineTool.endRun({ notify: true });

      expect(dataSerializer.saveObjects).not.toHaveBeenCalled();
    });

    it('should save a valid run', () => {
      connectedLineTool.onMouseUp({ e: new MouseEvent('upTest') });
      connectedLineTool.onMouseMove({ e: new MouseEvent('upTest') });
      connectedLineTool.onMouseUp({ e: new MouseEvent('upTest') });

      const addedObjects = [...ActiveRun.run];

      connectedLineTool.endRun({});

      expect(dataSerializer.saveObjects).toHaveBeenCalledWith(addedObjects, {
        isNew: true,
        unCount: false,
        notify: true,
        context: null,
        runEnded: true,
      });
    });

    it('should reset the adder mode', () => {
      ActiveCanvas.isInAdderMode = true;

      connectedLineTool.endRun({});

      expect(ActiveCanvas.isInAdderMode).toBeFalsy();
    });

    describe('if continuing run', () => {
      it('should save annotations with the "multiDrawingLink" property', () => {
        const mockRunInfo: MultiPageRunInfo = {
          isNew: true,
          revisionId: 'revisionId',
          drawingName: 'drawingName',
          linkPointId: 'linkPointId',
          additionOptions: {
            layerId: 'layerId',
            styleId: 'styleId',
            baseFill: 'baseFill',
            baseStroke: 'baseStroke',
            baseVertexStroke: 'baseVertexStroke',
            strokeWidth: 3,
            opacity: 1,
            description: 'description',
            takeoffId: 'test-takeoffId',
          },
          drawingCounts: [],
          groupId: 'test-group-id',
          groupType: AnnotationGroupType.lengthTakeoff,
          multiPageId: 'test-multi-page-id',
        };

        ActiveTool.tool.runInfo = mockRunInfo;
        ActiveTool.tool.continuedRun = true;
        ActiveTool.tool.isAddition = false;
        ActiveCanvas.drawingId = undefined;
        ActiveCanvas.drawingName = undefined;
        (annotationQuantityProcessor.getQuantities as jasmine.Spy).and.returnValue({
          countedLength: 1,
          countedCount: 2,
          countedSegments: 1,
        });

        connectedLineTool.onMouseUp({ e: new MouseEvent('test') });
        connectedLineTool.onMouseUp({ e: new MouseEvent('test') });

        const lastLine = {
          baseStroke: 'lastLine.baseStroke',
          baseStrokeDashArray: [10, 3],
          customDescription: 'last.customDescription',
          description: 'last.description',
          detailScaleMultiplier: 2.3,
          elevation: 6,
          jobId: 'last.jobId',
          jobName: 'last.jobName',
          layerId: 'last.layerId',
          linePattern: { name: 'lastLine.linePattern', strokeDashArray: null },
          multiPageId: 'last.multiPageId',
          opacity: 0.7,
          ordinal: 2,
          stroke: 'lastLine.baseStroke',
          strokeDashArray: [10, 3],
          strokeWidth: 2,
          styleId: 'last.styleId',
          takeoffId: 'last.takeoffId',
          takeoffItem: null,
        };
        const lastPoint = {
          baseFill: 'lastCircle.baseFill',
          baseVertexStroke: 'lastCircle.baseVertexStroke',
          circleStyle: 'lastCircle.circleStyle',
          customDescription: 'last.customDescription',
          description: 'last.description',
          detailScaleMultiplier: 2.3,
          elevation: 6,
          fill: 'lastCircle.baseFill',
          jobId: 'last.jobId',
          jobName: 'last.jobName',
          layerId: 'last.layerId',
          multiPageId: 'last.multiPageId',
          opacity: 0.7,
          ordinal: 3,
          pointText: 'lastCircle.pointText',
          radius: 11,
          styleId: 'last.styleId',
          symbolPointId: 'lastCircle.symbolPointId',
          takeoffId: 'last.takeoffId',
          takeoffItem: null,
          vertexStroke: 'lastCircle.baseVertexStroke',
          workspaceId: 'last.workspaceId',
        };
        Object.assign(ActiveRun.run[ActiveRun.run.length - 2], lastLine);
        Object.assign(ActiveRun.run[ActiveRun.run.length - 1], lastPoint);

        connectedLineTool.endRun({ continueRun: true });

        const callbackHandlerInvokeArgs = (CallbackInvoker.invoke as jasmine.Spy).calls
          .all()
          .map((call) => call.args[0]);

        const allCounts = [
          {
            count: 2,
            drawingName: undefined,
            groupId: 'newTestGuid',
            length: 1,
            linkPointId: 'circle-id-0',
            revisionId: undefined,
            segment: 1,
          },
          {
            count: 2,
            drawingName: undefined,
            groupId: 'newTestGuid',
            length: 1,
            linkPointId: 'circle-id-0',
            revisionId: undefined,
            segment: 1,
          },
        ];

        const expectedRunInfo: MultiPageRunInfo = {
          isNew: true,
          additionOptions: {
            baseStroke: 'lastLine.baseStroke',
            baseStrokeDashArray: [10, 3],
            circleStyle: 'lastCircle.circleStyle' as CircleStyle,
            customDescription: 'last.customDescription',
            description: 'last.description',
            detailScaleMultiplier: 2.3,
            elevation: 6,
            fill: 'lastCircle.baseFill',
            jobId: 'last.jobId',
            jobName: 'last.jobName',
            layerId: 'last.layerId',
            linePattern: { name: 'lastLine.linePattern', strokeDashArray: null },
            opacity: 0.7,
            radius: 11,
            stroke: 'lastLine.baseStroke',
            strokeDashArray: [10, 3],
            strokeWidth: 2,
            styleId: 'last.styleId',
            symbolPointId: 'lastCircle.symbolPointId',
            takeoffId: 'last.takeoffId',
            vertexStroke: 'lastCircle.baseVertexStroke',
            workspaceId: 'last.workspaceId',
          },
          drawingCounts: allCounts,
          drawingName: undefined,
          groupId: 'newTestGuid',
          groupType: AnnotationGroupType.lengthTakeoff,
          linkPointId: 'circle-id-0',
          revisionId: undefined,
          multiPageId: 'last.multiPageId',
        };
        expect(callbackHandlerInvokeArgs[2]).toEqual({
          name: CANVAS_CALLBACK_NAME.continueRunCallBack,
          type: 'notify',
          data: {
            runInfo: {
              ...expectedRunInfo,
              additionOptions: jasmine.objectContaining(expectedRunInfo.additionOptions),
            },
          },
        });

        expect(dataSerializer.saveObjects).toHaveBeenCalled();
        const saveObjectsArgs = (dataSerializer.saveObjects as jasmine.Spy).calls.mostRecent().args;
        const saveObjects = saveObjectsArgs[0];

        const firstCircle = saveObjects[0];
        const lastCircle = saveObjects[2];

        expect(firstCircle.multiDrawingLink).toEqual({
          allCounts: allCounts,
          linkDrawingName: 'drawingName',
          linkPointId: 'linkPointId',
          linkRevisionId: 'revisionId',
          thisDrawingName: undefined,
          thisRevisionId: undefined,
          linkGroupId: 'test-group-id',
        });

        expect(lastCircle.multiDrawingLink).toEqual({
          linkRevisionId: 'PENDING',
          linkDrawingName: 'PENDING',
          linkPointId: 'PENDING',
          linkGroupId: 'PENDING',
          thisRevisionId: ActiveCanvas.drawingId,
          thisDrawingName: ActiveCanvas.drawingName,
          allCounts: allCounts,
        });

        const options = saveObjectsArgs[1];
        expect(options).toEqual({
          isNew: true,
          unCount: false,
          notify: false,
          context: null,
          runEnded: true,
        });

        expect(canvas.requestRenderAll).toHaveBeenCalled();
      });

      it('should add all counts to previous drawing counts', () => {
        const previousDrawingCounts = [
          {
            count: 5,
            drawingName: 'previous-drawingName',
            groupId: 'previousTestGuid',
            length: 2,
            linkPointId: 'previous-circle-id-0',
            revisionId: 'previous-revisionId',
            segment: 4,
          },
        ];

        const mockRunInfo: MultiPageRunInfo = {
          isNew: false,
          revisionId: 'revisionId',
          drawingName: 'drawingName',
          linkPointId: 'linkPointId',
          additionOptions: {
            layerId: 'layerId',
            styleId: 'styleId',
            baseFill: 'baseFill',
            baseStroke: 'baseStroke',
            baseVertexStroke: 'baseVertexStroke',
            strokeWidth: 3,
            opacity: 1,
            description: 'description',
            takeoffId: '',
          },
          drawingCounts: previousDrawingCounts,
          groupId: 'test-group-id',
          groupType: AnnotationGroupType.lengthTakeoff,
          multiPageId: 'test-multi-page-id',
        };

        ActiveTool.tool.runInfo = mockRunInfo;
        ActiveTool.tool.continuedRun = true;
        const counted = {
          countedLength: 1,
          countedCount: 2,
          countedSegments: 1,
        } as any;
        (annotationQuantityProcessor.getQuantities as jasmine.Spy).and.returnValue(counted);

        connectedLineTool.onMouseUp({ e: new MouseEvent('test') });
        connectedLineTool.onMouseUp({ e: new MouseEvent('test') });

        connectedLineTool.endRun({ continueRun: true });

        const callbackHandlerInvokeArgs = (CallbackInvoker.invoke as jasmine.Spy).calls
          .all()
          .map((call) => call.args[0]);

        const runInfo = callbackHandlerInvokeArgs[2].data.runInfo as MultiPageRunInfo;
        expect(runInfo).not.toBeNull();
        expect(runInfo.drawingCounts.length).toEqual(3);

        expect(runInfo.drawingCounts[0].length).toEqual(previousDrawingCounts[0].length);
        expect(runInfo.drawingCounts[0].count).toEqual(previousDrawingCounts[0].count);
        expect(runInfo.drawingCounts[0].segment).toEqual(previousDrawingCounts[0].segment);

        expect(runInfo.drawingCounts[1].length).toEqual(counted.countedLength);
        expect(runInfo.drawingCounts[1].count).toEqual(counted.countedCount);
        expect(runInfo.drawingCounts[1].segment).toEqual(counted.countedSegments);

        expect(runInfo.drawingCounts[2].length).toEqual(counted.countedLength);
        expect(runInfo.drawingCounts[2].count).toEqual(counted.countedCount);
        expect(runInfo.drawingCounts[2].segment).toEqual(counted.countedSegments);

        expect(dataSerializer.saveObjects).toHaveBeenCalled();
        const saveObjectsArgs = (dataSerializer.saveObjects as jasmine.Spy).calls.mostRecent().args;
        const saveObjects = saveObjectsArgs[0];

        const firstCircle = saveObjects[0];
        const lastCircle = saveObjects[2];

        expect(firstCircle.multiDrawingLink.allCounts.length).toEqual(3);

        expect(firstCircle.multiDrawingLink.allCounts[0].length).toEqual(previousDrawingCounts[0].length);
        expect(firstCircle.multiDrawingLink.allCounts[0].count).toEqual(previousDrawingCounts[0].count);
        expect(firstCircle.multiDrawingLink.allCounts[0].segment).toEqual(previousDrawingCounts[0].segment);

        expect(firstCircle.multiDrawingLink.allCounts[1].length).toEqual(counted.countedLength);
        expect(firstCircle.multiDrawingLink.allCounts[1].count).toEqual(counted.countedCount);
        expect(firstCircle.multiDrawingLink.allCounts[1].segment).toEqual(counted.countedSegments);

        expect(firstCircle.multiDrawingLink.allCounts[2].length).toEqual(counted.countedLength);
        expect(firstCircle.multiDrawingLink.allCounts[2].count).toEqual(counted.countedCount);
        expect(firstCircle.multiDrawingLink.allCounts[2].segment).toEqual(counted.countedSegments);

        expect(lastCircle.multiDrawingLink.allCounts.length).toEqual(3);

        expect(lastCircle.multiDrawingLink.allCounts[0].length).toEqual(previousDrawingCounts[0].length);
        expect(lastCircle.multiDrawingLink.allCounts[0].count).toEqual(previousDrawingCounts[0].count);
        expect(lastCircle.multiDrawingLink.allCounts[0].segment).toEqual(previousDrawingCounts[0].segment);

        expect(lastCircle.multiDrawingLink.allCounts[1].length).toEqual(counted.countedLength);
        expect(lastCircle.multiDrawingLink.allCounts[1].count).toEqual(counted.countedCount);
        expect(lastCircle.multiDrawingLink.allCounts[1].segment).toEqual(counted.countedSegments);

        expect(lastCircle.multiDrawingLink.allCounts[2].length).toEqual(counted.countedLength);
        expect(lastCircle.multiDrawingLink.allCounts[2].count).toEqual(counted.countedCount);
        expect(lastCircle.multiDrawingLink.allCounts[2].segment).toEqual(counted.countedSegments);
      });

      it('should remember multi page is new if it is not addition or continued', () => {
        ActiveTool.tool.isAddition = false;
        ActiveTool.tool.continuedRun = false;
        ActiveTool.tool.runInfo = undefined;

        connectedLineTool.onMouseUp({ e: new MouseEvent('test') });
        connectedLineTool.onMouseUp({ e: new MouseEvent('test') });
        connectedLineTool.endRun({ continueRun: true });

        const continueRunInvokeArgs = (CallbackInvoker.invoke as jasmine.Spy).calls
          .all()
          .find((call) => call.args[0].name === CANVAS_CALLBACK_NAME.continueRunCallBack)?.args[0];
        expect(continueRunInvokeArgs).toBeDefined();
        expect(continueRunInvokeArgs.data.runInfo.isNew).toBe(true);
      });

      it('should remember multi page is not new if it is addition', () => {
        ActiveTool.tool.isAddition = true;
        ActiveTool.tool.continuedRun = false;
        ActiveTool.tool.runInfo = undefined;

        connectedLineTool.onMouseUp({ e: new MouseEvent('test') });
        connectedLineTool.onMouseUp({ e: new MouseEvent('test') });
        connectedLineTool.endRun({ continueRun: true });

        const continueRunInvokeArgs = (CallbackInvoker.invoke as jasmine.Spy).calls
          .all()
          .find((call) => call.args[0].name === CANVAS_CALLBACK_NAME.continueRunCallBack)?.args[0];
        expect(continueRunInvokeArgs).toBeDefined();
        expect(continueRunInvokeArgs.data.runInfo.isNew).toBe(false);
      });

      it('should remember multi page is new if it is continued and was new', () => {
        ActiveTool.tool.isAddition = false;
        ActiveTool.tool.continuedRun = true;
        ActiveTool.tool.runInfo = { isNew: true } as MultiPageRunInfo;

        connectedLineTool.onMouseUp({ e: new MouseEvent('test') });
        connectedLineTool.onMouseUp({ e: new MouseEvent('test') });
        connectedLineTool.endRun({ continueRun: true });

        const continueRunInvokeArgs = (CallbackInvoker.invoke as jasmine.Spy).calls
          .all()
          .find((call) => call.args[0].name === CANVAS_CALLBACK_NAME.continueRunCallBack)?.args[0];
        expect(continueRunInvokeArgs).toBeDefined();
        expect(continueRunInvokeArgs.data.runInfo.isNew).toBe(true);
      });

      it('should remember multi page is not new if it is continued and was not new', () => {
        ActiveTool.tool.isAddition = false;
        ActiveTool.tool.continuedRun = true;
        ActiveTool.tool.runInfo = { isNew: false } as MultiPageRunInfo;

        connectedLineTool.onMouseUp({ e: new MouseEvent('test') });
        connectedLineTool.onMouseUp({ e: new MouseEvent('test') });
        connectedLineTool.endRun({ continueRun: true });

        const continueRunInvokeArgs = (CallbackInvoker.invoke as jasmine.Spy).calls
          .all()
          .find((call) => call.args[0].name === CANVAS_CALLBACK_NAME.continueRunCallBack)?.args[0];
        expect(continueRunInvokeArgs).toBeDefined();
        expect(continueRunInvokeArgs.data.runInfo.isNew).toBe(false);
      });

      it('should add distinct AllCounts on drawingCount from first circle on "Add To Run" for multi page annotations', () => {
        ActiveTool.tool.isAddition = true;
        ActiveTool.tool.continuedRun = false;
        ActiveTool.tool.runInfo = undefined;

        const existFirstCircle = spyResults.Selector.getObjectGroup[0];
        const existingFirstCircleAllCounts = [
          {
            revisionId: 'drawing_A-Id',
            linkPointId: 'drawing_B-link-point-Id',
            groupId: 'drawing_A-group-Id',
            drawingName: 'Drawing_A',
            length: 10,
            count: 2,
            segment: 1,
          },
          {
            revisionId: 'drawing_B-Id',
            linkPointId: 'drawing_A-link-point-Id',
            groupId: 'drawing_B-group-Id',
            drawingName: 'Drawing_B',
            length: 17,
            count: 3,
            segment: 2,
          },
        ];

        existFirstCircle.multiDrawingLink = {
          LinkRevisionId: 'drawing_A-Id',
          linkDrawingName: 'Drawing_A',
          linkPointId: 'drawing_A-link-point-Id',
          linkGroupId: 'drawing_A-group-Id',
          thisRevisionId: 'drawing_B-Id',
          thisDrawingName: 'drawing_B-Id',
          allCounts: existingFirstCircleAllCounts,
        };

        connectedLineTool.onMouseMove({ e: new MouseEvent('test') });
        connectedLineTool.onMouseUp({ e: new MouseEvent('test') });
        connectedLineTool.endRun({ continueRun: true });

        const continueRunCallBack = (CallbackInvoker.invoke as jasmine.Spy).calls
          .all()
          .map((call) => call.args[0])
          .find((c) => c.name === CANVAS_CALLBACK_NAME.continueRunCallBack);

        const runInfo = continueRunCallBack.data.runInfo as MultiPageRunInfo;
        expect(runInfo).not.toBeNull();
        expect(runInfo.drawingCounts.length).toEqual(3);
        expect(runInfo.drawingCounts.includes(existingFirstCircleAllCounts[0])).toEqual(true);
        expect(runInfo.drawingCounts.includes(existingFirstCircleAllCounts[1])).toEqual(true);
      });
    });

    it('should invoke runContinuedSuccessfullyCallBack if ending continued run', () => {
      const mockRunInfo = {
        revisionId: 'revisionId',
        drawingName: 'drawingName',
        linkPointId: 'linkPointId',
      } as MultiPageRunInfo;
      ActiveTool.tool.runInfo = mockRunInfo;
      ActiveTool.tool.continuedRun = true;

      connectedLineTool.onMouseUp({ e: new MouseEvent('test') });
      connectedLineTool.onMouseUp({ e: new MouseEvent('test') });

      connectedLineTool.endRun({ continueRun: false });

      const callbackHandlerInvokeArgs = (CallbackInvoker.invoke as jasmine.Spy).calls.all().map((call) => call.args[0]);

      expect(callbackHandlerInvokeArgs[2]).toEqual({
        name: CANVAS_CALLBACK_NAME.runContinuedSuccessfullyCallBack,
        type: 'notify',
        data: {},
      });
    });

    it('should call cancelRun() if are annotations to save', () => {
      spyOn(connectedLineTool, 'cancelRun');
      connectedLineTool.endRun({});

      expect(connectedLineTool.cancelRun).toHaveBeenCalledWith({ isExternal: false });
    });
  });

  describe('cancelRun', () => {
    let event: MouseEvent;
    beforeEach(() => {
      event = new MouseEvent('test');
    });

    it('should destroy the canvas objects', () => {
      connectedLineTool.onMouseUp({ e: event });
      connectedLineTool.onMouseMove({ e: event });
      connectedLineTool.onMouseUp({ e: event });

      connectedLineTool.cancelRun({});

      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(4);
    });

    [true, false].forEach((isExternal) => {
      it('should return cancelRunCallBack data', () => {
        connectedLineTool.onMouseUp({ e: event });

        (canvas.requestRenderAll as jasmine.Spy).calls.reset();
        (CallbackInvoker.invoke as jasmine.Spy).calls.reset();

        const result = connectedLineTool.cancelRun({ isExternal });

        expect(ObjectUtils.destroy).toHaveBeenCalledTimes(2);

        expect(canvas.requestRenderAll).toHaveBeenCalledTimes(1);

        expect(result).toEqual({
          isExternal,
          groupId: 'newTestGuid',
        });

        expect(utilities.resetActiveTool).toHaveBeenCalled();
      });
    });

    it('should remove connections for the point with start addition on Addition = true', () => {
      ActiveTool.tool.isAddition = true;

      connectedLineTool.onMouseMove({ e: event });
      connectedLineTool.onMouseUp({ e: event });

      const addedObjects = (canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);

      connectedLineTool.cancelRun({});

      expect(spyResults.Selector.getObjectGroup[2].removeConnection).toHaveBeenCalled();
      const destroyArgs = (ObjectUtils.destroy as jasmine.Spy).calls.all().map((call) => call.args[0]);

      for (let i = 0; i < destroyArgs.length; i++) {
        expect(destroyArgs[i]).toEqual(addedObjects[i]);
      }
    });

    it('should reset adderElevationMode', () => {
      ActiveCanvas.isInAdderMode = true;

      connectedLineTool.cancelRun({});

      expect(ActiveCanvas.isInAdderMode).toBeFalsy();
    });
  });

  describe('undoInRun', () => {
    const event = new MouseEvent('test', { button: 0 });

    it('should remove last line and circle', () => {
      connectedLineTool.onMouseUp({ e: event });
      connectedLineTool.onMouseUp({ e: event });

      const addCanvasArgs = (canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);
      const lastCircle = addCanvasArgs[2];
      const lineInProgress = addCanvasArgs[3];

      connectedLineTool.undoInRun();

      const removeArgs = (ObjectUtils.destroy as jasmine.Spy).calls.all().map((call) => call.args[0]);
      expect(removeArgs[0]).toEqual(lineInProgress);
      expect(removeArgs[1]).toEqual(lastCircle);

      expect(canvas.requestRenderAll).toHaveBeenCalled();

      expect(CallbackInvoker.invoke).toHaveBeenCalledWith({
        name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
        type: 'notify',
        data: { currentRun: [{ id: 'serialized_object_Id' }] },
      });

      expect(cursorEventsProcessor.getMostRecentPointer).toHaveBeenCalled();
    });

    it('should remove last line and circle and set the latest saved line as line in progress', () => {
      connectedLineTool.onMouseUp({ e: event });
      connectedLineTool.onMouseUp({ e: event });
      connectedLineTool.onMouseUp({ e: event });

      const addCanvasArgs = (canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);
      const latestSavedLine = addCanvasArgs[3];
      const lastCircle = addCanvasArgs[4];
      const lineInProgress = addCanvasArgs[5];

      const resetRunSpy = spyOn(connectedLineTool, 'resetRun');
      connectedLineTool.undoInRun();

      const removeArgs = (ObjectUtils.destroy as jasmine.Spy).calls.all().map((call) => call.args[0]);
      expect(removeArgs[0]).toEqual(lineInProgress);
      expect(removeArgs[1]).toEqual(lastCircle);

      expect(ActiveRun.run).not.toContain(latestSavedLine);

      expect(canvas.requestRenderAll).toHaveBeenCalled();

      expect(cursorEventsProcessor.getMostRecentPointer).toHaveBeenCalled();

      expect(resetRunSpy).not.toHaveBeenCalled();
    });

    it('should not cancel if last added point is reverted while not adding to run', () => {
      const resetRunSpy = spyOn(connectedLineTool, 'resetRun');
      ActiveTool.tool.isAddition = false;
      connectedLineTool.onMouseMove({ e: event });
      connectedLineTool.onMouseUp({ e: event });

      connectedLineTool.undoInRun();

      expect(canvas.fire).not.toHaveBeenCalled();
      expect(resetRunSpy).toHaveBeenCalled();
    });

    it('should cancel if undo is used when no points have been added while not adding to run', () => {
      const resetRunSpy = spyOn(connectedLineTool, 'resetRun');
      ActiveTool.tool.isAddition = false;
      connectedLineTool.onMouseMove({ e: event });

      connectedLineTool.undoInRun();

      expect(canvas.fire).toHaveBeenCalled();
      expect(resetRunSpy).not.toHaveBeenCalled();
    });

    it('should cancel if last added point is reverted while adding to run', () => {
      const resetRunSpy = spyOn(connectedLineTool, 'resetRun');
      ActiveTool.tool.isAddition = true;
      connectedLineTool.onMouseMove({ e: event });

      connectedLineTool.undoInRun();

      expect(canvas.fire).toHaveBeenCalled();
      expect(resetRunSpy).not.toHaveBeenCalled();
    });
  });

  describe('resetRun', () => {
    let event: MouseEvent;
    beforeEach(() => {
      event = new MouseEvent('test');
    });

    it('should remove connections for the point with start addition on Addition = true', () => {
      ActiveTool.tool.isAddition = true;

      connectedLineTool.onMouseMove({ e: event });
      connectedLineTool.onMouseUp({ e: event });

      const addedObjects = (canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);

      connectedLineTool.resetRun();

      expect(spyResults.Selector.getObjectGroup[2].removeConnection).toHaveBeenCalled();
      const destroyArgs = (ObjectUtils.destroy as jasmine.Spy).calls.all().map((call) => call.args[0]);

      for (let i = 0; i < destroyArgs.length; i++) {
        expect(destroyArgs[i]).toEqual(addedObjects[i]);
      }
    });

    it('should not reset adderElevationMode', () => {
      ActiveCanvas.isInAdderMode = true;

      connectedLineTool.resetRun();

      expect(ActiveCanvas.isInAdderMode).toBeTruthy();
    });
  });

  describe('moveToPointer', () => {
    it('should retain properties after add to run', () => {
      const lastLine = {
        baseStroke: 'lastLine.baseStroke',
        baseStrokeDashArray: 'lastLine.baseStrokeDashArray',
        customDescription: 'last.customDescription',
        description: 'last.description',
        detailScaleMultiplier: 'last.detailScaleMultiplier',
        elevation: 'last.elevation',
        jobId: 'last.jobId',
        jobName: 'last.jobName',
        layerId: 'last.layerId',
        linePattern: 'lastLine.linePattern',
        locked: true,
        multiPageId: 'last.multiPageId',
        opacity: 'last.opacity',
        ordinal: 2,
        stroke: 'lastLine.baseStroke',
        strokeDashArray: 'lastLine.baseStrokeDashArray',
        strokeWidth: 'lastLine.strokeWidth',
        styleId: 'last.styleId',
        takeoffId: 'last.takeoffId',
        takeoffItem: null,
      };
      const lastPoint = {
        baseFill: 'lastCircle.baseFill',
        baseVertexStroke: 'lastCircle.baseVertexStroke',
        circleStyle: 'lastCircle.circleStyle',
        customDescription: 'last.customDescription',
        description: 'last.description',
        detailScaleMultiplier: 'last.detailScaleMultiplier',
        elevation: 'last.elevation',
        fill: 'lastCircle.baseFill',
        jobId: 'last.jobId',
        jobName: 'last.jobName',
        layerId: 'last.layerId',
        locked: true,
        multiPageId: 'last.multiPageId',
        opacity: 'last.opacity',
        ordinal: 3,
        pointText: 'lastCircle.pointText',
        radius: 'lastCircle.radius',
        styleId: 'last.styleId',
        symbolPointId: 'lastCircle.symbolPointId',
        takeoffId: 'last.takeoffId',
        takeoffItem: null,
        vertexStroke: 'lastCircle.baseVertexStroke',
        workspaceId: 'last.workspaceId',
      };
      spyResults.Selector.getObjectGroup = [{ ordinal: 1 }, lastLine, lastPoint];
      ActiveTool.tool.isAddition = true;

      (objectFactory.buildCircle as jasmine.Spy).and.callFake((options, left, top) => {
        expect(options).toEqual(
          jasmine.objectContaining({
            circleStyle: 'lastCircle.circleStyle',
            customDescription: 'last.customDescription',
            description: 'last.description',
            detailScaleMultiplier: 'last.detailScaleMultiplier',
            elevation: 'last.elevation',
            fill: 'lastCircle.baseFill',
            groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
            jobId: 'last.jobId',
            jobName: 'last.jobName',
            layerId: 'last.layerId',
            locked: true,
            multiPageId: 'last.multiPageId',
            opacity: 'last.opacity',
            ordinal: 5,
            radius: 'lastCircle.radius',
            styleId: 'last.styleId',
            symbolPointId: 'lastCircle.symbolPointId',
            takeoffId: 'last.takeoffId',
            takeoffItem: null,
            vertexStroke: 'lastCircle.baseVertexStroke',
            workspaceId: 'last.workspaceId',
          })
        );
        return spyResults.ObjectFactory.buildCircle;
      });

      (ObjectFactory.buildLine as jasmine.Spy).and.callFake((options, left, top) => {
        expect(options).toEqual(
          jasmine.objectContaining({
            baseStroke: 'lastLine.baseStroke',
            baseStrokeDashArray: 'lastLine.baseStrokeDashArray',
            customDescription: 'last.customDescription',
            description: 'last.description',
            detailScaleMultiplier: 'last.detailScaleMultiplier',
            elevation: 'last.elevation',
            groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
            jobId: 'last.jobId',
            jobName: 'last.jobName',
            layerId: 'last.layerId',
            linePattern: 'lastLine.linePattern',
            locked: true,
            multiPageId: 'last.multiPageId',
            opacity: 'last.opacity',
            stroke: 'lastLine.baseStroke',
            strokeDashArray: 'lastLine.baseStrokeDashArray',
            strokeWidth: 'lastLine.strokeWidth',
            styleId: 'last.styleId',
            takeoffId: 'last.takeoffId',
            takeoffItem: null,
            workspaceId: 'last.workspaceId',
          })
        );
        return spyResults.ObjectFactory.buildLine;
      });

      connectedLineTool.onMouseMove({ e: new MouseEvent('test', { clientX: 300, clientY: 600 }) });
      connectedLineTool.onMouseUp({ e: new MouseEvent('test', { clientX: 300, clientY: 600 }) });
    });
  });
});
