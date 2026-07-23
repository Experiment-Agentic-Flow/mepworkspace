import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupType,
  CircleStyle,
  DrawingCount,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasTool,
  DecorationSpecialTypes,
  FabricLengthTakeoffAnnotation,
  FabricLengthTakeoffCircleAnnotation,
  FabricLengthTakeoffLineAnnotation,
  MODES,
  MultiPageRunInfo,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepCanvas } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import Config from '../config/config';
import Constants from '../config/constants';
import { AnnotationSaveProcessor } from '../core/annotation-save-processor';
import Calculate from '../core/calculate';
import Connection from '../core/connection';
import Decoration from '../core/decoration';
import { FabricAnnotationConverter } from '../core/fabric-annotation-converter';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import { UncountUtils } from '../core/utilities.uncount';
import WorkspaceUtil from '../core/utilities.workspace';
import { CursorEventsProcessor } from '../events/cursor-events.processor';
import { FabricAnnotationUtils } from '../utils/fabric-annotation-utils';
import { LengthTakeoffAnnotationToolHandler } from './length-takeoff-annotation.tool-handler';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';

describe('LengthTakeoffAnnotationToolHandler', () => {
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let annotationsApi: AnnotationsApi;
  let annotationSaveProcessor: AnnotationSaveProcessor;
  let annotationStylesApi: AnnotationStylesApi;
  let calculate: Calculate;
  let connection: Connection;
  let cursorEventsProcessor: CursorEventsProcessor;
  let decoration: Decoration;
  let fabricAnnotationConverter: FabricAnnotationConverter;
  let fabricAnnotationUtils: FabricAnnotationUtils;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;
  let sharedUserCompanySettingsApi: SharedUserCompanySettingsApi;
  let tool: LengthTakeoffAnnotationToolHandler;
  let spyResults: any;
  let canvas: MepCanvas;

  beforeEach(() => {
    annotationsApi = MockService(AnnotationsApi, {
      setPendingAnnotationGroups: jest.fn().mockName('setPendingAnnotationGroups').mockImplementation(),
      commitPendingAnnotationGroupsByMultiPageId: jest
        .fn()
        .mockName('commitPendingAnnotationGroupsByMultiPageId')
        .mockImplementation(),
    });

    annotationStylesApi = MockService(AnnotationStylesApi, {
      get activeStyle() {
        return signal({} as Style);
      },
    });

    sharedUserCompanySettingsApi = MockService(SharedUserCompanySettingsApi);
    spyOnAllFunctions(sharedUserCompanySettingsApi);

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor);
    spyOnAllFunctions(annotationQuantityProcessor);
    (annotationQuantityProcessor.getIndividualGroupQuantities as jest.Mock).mockReturnValue({});

    calculate = MockService(Calculate);
    spyOnAllFunctions(calculate);

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    cursorEventsProcessor = MockService(CursorEventsProcessor);
    spyOnAllFunctions(cursorEventsProcessor);

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);
    jest.spyOn(decoration, 'showSegmentLengths', 'get').mockReturnValue('whenSelected');
    (decoration.drawLengthText as jest.Mock).mockImplementation((text: string, options: any) =>
      Object.assign(
        { specialType: DecorationSpecialTypes.lengthDecoration, text: text, set: jest.fn().mockName('decoration.set') },
        options
      )
    );
    
    fabricAnnotationConverter = MockService(FabricAnnotationConverter);
    spyOnAllFunctions(fabricAnnotationConverter);

    fabricAnnotationUtils = MockService(FabricAnnotationUtils, {
      setCurrentAnnotationGroup: jest.fn(),
    });

    fabricAnnotationConverter = MockService(FabricAnnotationConverter, {
      toAnnotationGroups: jest.fn().mockName('toAnnotationGroups').mockReturnValue([]),
    });

    annotationSaveProcessor = MockService(AnnotationSaveProcessor);
    spyOnAllFunctions(annotationSaveProcessor);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: AnnotationGroupType.lengthTakeoff } as CanvasTool);
      },
      get loadedDrawingId() {
        return signal('test-drawing-id');
      },
      get loadedDrawingName() {
        return signal('test-drawing-name');
      },
      get loadedDrawingScale() {
        return signal({
          scaleType: ScaleType.Imperial,
          drawingUoM: { abbreviation: 'ft' },
        } as Scale);
      },
      get loadedDrawingScaleMultiplier() {
        return signal(1);
      },
      get dpi() {
        return signal(96);
      },
      get isIsometric() {
        return signal(false);
      },
      get multiPageRunInfo() {
        return signal(undefined);
      },
      get takeoffInProgress() {
        return signal(undefined);
      },
      get verticalLengthEnabled() {
        return signal(false);
      },
      get isAdderEnabled() {
        return signal(false);
      },
      get adderOrElevationValue() {
        return signal(0);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil);
    spyOnAllFunctions(workspaceUtil);

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessor },
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: AnnotationStylesApi, useValue: annotationStylesApi },
        { provide: Calculate, useValue: calculate },
        { provide: Connection, useValue: connection },
        { provide: CursorEventsProcessor, useValue: cursorEventsProcessor },
        { provide: Decoration, useValue: decoration },
        { provide: FabricAnnotationConverter, useValue: fabricAnnotationConverter },
        { provide: FabricAnnotationUtils, useValue: fabricAnnotationUtils },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
        { provide: SharedUserCompanySettingsApi, useValue: sharedUserCompanySettingsApi },
      ],
    }).inject(LengthTakeoffAnnotationToolHandler);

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
          groupType: AnnotationGroupType.lengthTakeoff,
          top: 305,
          left: 387,
        })[0],
        buildLine: AnnotationsHelper.generateAnnotationObjects_lines(1, {
          groupType: AnnotationGroupType.lengthTakeoff,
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
    tool.initialize(canvas);

    ActiveMode.isPanning = false;

    (canvas.getPointer as jest.Mock).mockImplementation(() => spyResults.canvas.getPointer);

    jest.spyOn(Calculate, 'calculatePolarAngle').mockReturnValue({ x2: 0, y2: 0 });
    (calculate.getScaledLineLengths as jest.Mock).mockReturnValue({ length: 1, rawLength: 1 });

    (connection.connect as jest.Mock).mockImplementation((obj, connections) => {
      const existingConnections = obj.connections || [];
      obj.connections = existingConnections.concat(connections);
      connections[0].line.set(
        connections[0].attach === 'end' ? { x2: obj.left, y2: obj.top } : { x1: obj.left, y1: obj.top }
      );
    });

    jest
      .spyOn(Decoration, 'drawAdderText')
      .mockImplementation((text: string, options) =>
        Object.assign(
          { specialType: 'adderDecoration', text: text, set: jest.fn().mockName('decoration.set') },
          options
        )
      );
    jest
      .spyOn(Decoration, 'drawText')
      .mockImplementation((text: string, options) =>
        Object.assign({ specialType: 'textDecoration', text: text, set: jest.fn(() => 'decoration.set') }, options)
      );
    jest.spyOn(Decoration, 'drawElevationText').mockImplementation((value: number, uom: string) => {
      return {
        specialType: 'elevationDecoration',
        text: (value > 0 ? '+' : '') + value + uom,
        set: jest.fn().mockName('decoration.set'),
      } as any;
    });
    jest.spyOn(Decoration, 'drawCrossPoint').mockImplementation((x: number, y: number, radius: number, style: any) => ({
      line1: { specialType: 'crossPoint', x: x + 1, y: y + 1, radius, strokeDashArray: style } as any,
      line2: { specialType: 'crossPoint', x: x - 1, y: y - 1, radius, strokeDashArray: style } as any,
    }));
    jest
      .spyOn(Decoration, 'drawLink')
      .mockImplementation((options: any) =>
        Object.assign(
          { specialType: DecorationSpecialTypes.linkDecoration, setCoords: jest.fn().mockName('decoration.setCoords') },
          options
        )
      );

    jest
      .spyOn(DisconnectUtils, 'isDisconnectActive')
      .mockImplementation(() => spyResults.DisconnectUtils.isDisconnectActive);

    (objectFactory.buildCircle as jest.Mock).mockImplementation((options) =>
      Object.assign({}, spyResults.ObjectFactory.buildCircle, options)
    );
    (objectFactory.buildLine as jest.Mock).mockImplementation((options) =>
      Object.assign({}, spyResults.ObjectFactory.buildLine, options)
    );

    jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValue('newTestGuid');
    jest.spyOn(ObjectUtils, 'destroy').mockImplementation();

    jest
      .spyOn(PolarUtils, 'getPointerOrPolarCoords')
      .mockImplementation(() => spyResults.PolarUtils.getPointerOrPolarCoords);
    jest.spyOn(PolarUtils, 'getPolarCoords').mockImplementation(() => spyResults.PolarUtils.getPolarCoords);
    jest.spyOn(PolarUtils, 'isPolarActive').mockImplementation(() => spyResults.PolarUtils.isPolarActive);

    jest.spyOn(Selector, 'getObjectGroup').mockImplementation(() => spyResults.Selector.getObjectGroup);

    jest.spyOn(UncountUtils, 'isUncountActive').mockImplementation(() => spyResults.UncountUtils.isUncountActive);

    (workspaceUtil.getDetailScale as jest.Mock).mockReturnValue({ workspaceId: '' });
    jest.spyOn(decoration, 'showPointText', 'get').mockReturnValue('always');
  });

  /**
   * Returns options argument (0) of ObjectFactory.buildCircle's most recent call.
   */
  function getBuildCircleOptions() {
    return (objectFactory.buildCircle as jest.Mock).mock.lastCall[0];
  }

  function getBuildLineOptions() {
    return (objectFactory.buildLine as jest.Mock).mock.lastCall[0];
  }

  describe('getDefaultOptions()', function () {
    [
      { propName: 'groupId', expected: '' },
      { propName: 'counted', expected: true },
      { propName: 'takeoffId', expected: undefined },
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
      { propName: 'detailScaleMultiplier', expected: 1 },
      { propName: 'workspaceId', expected: '' },
    ].forEach((testCase) =>
      it(`should reset options.${testCase.propName} to ${testCase.expected}`, function () {
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
          .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: 'testGroupId' }));

        const lastLine = {} as FabricLengthTakeoffLineAnnotation;
        const lastPoint = {
          connections: [{ line: lastLine, attach: 'end' }],
        } as FabricLengthTakeoffCircleAnnotation;
        lastPoint[testCase.propName] = 'testValue';
        spyResults.Selector.getObjectGroup = [lastLine, lastPoint];

        tool.onMouseMove({ e: new MouseEvent('test') });
        tool.onMouseUp({ e: new MouseEvent('test') });

        tool.endRun({});
        const options = tool.getDefaultOptions();

        expect(options[testCase.propName]).toEqual(testCase.expected);
      })
    );
  });

  describe('isActive', () => {
    beforeEach(() => {
      jest.restoreAllMocks();
    });

    it('should return true if active tool is connected line and drawing has valid scale', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff }));
      jest.spyOn(Config, 'isValidScale').mockReturnValue(true);
      const result = tool.isActive();
      expect(result).toBe(true);
    });

    it('should return true if active tool is connected line and CanvasToolHandler active method is `cancelRun`', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff }));
      const result = tool.isActive('cancelRun');
      expect(result).toBe(true);
    });

    it('should return false if active tool is NOT connected line', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));
      const result = tool.isActive();
      expect(result).toBe(false);
    });

    it('should return false if active tool is connected line and drawing has not set a scale', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff }));
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingScale')
        .mockImplementation(signal({ scaleType: ScaleType.NoScale } as Scale));

      const result = tool.isActive();
      expect(result).toBe(false);
    });
  });

  describe('onMouseUp', () => {
    let event: MouseEvent;

    beforeEach(() => {
      jest.clearAllMocks();
    });

    describe('if secondary button (right click) was pressed', () => {
      beforeEach(() => {
        event = new MouseEvent('test', { button: 2 });
      });

      it('should do nothing', () => {
        tool.onMouseUp({ e: event });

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
        jest.spyOn(decoration, 'showSegmentLengths', 'get').mockReturnValue('whenSelected');
      });

      it('should build circle and line as takeoff', () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress').mockReturnValue({
          annotationGroupType: AnnotationGroupType.lengthTakeoff,
          takeoffId: 'test_takeoffId',
        } as TakeoffInProgress);

        tool.onMouseUp({ e: event });

        const circleOptions = getBuildCircleOptions();

        expect(circleOptions).toEqual(
          expect.objectContaining({
            counted: true,
            detailScaleMultiplier: undefined,
            elevation: 0,
            groupId: 'newTestGuid',
            groupType: AnnotationGroupType.lengthTakeoff,
            isIsometric: false,
            ordinal: 2,
            takeoffId: 'test_takeoffId',
            workspaceId: '',
          })
        );

        const addedCircle = jest.spyOn(canvas, 'add').mock.calls[0][0];

        expect(addedCircle).toEqual(
          expect.objectContaining({
            circleStyle: 'circle',
            counted: true,
            detailScaleMultiplier: undefined,
            groupType: AnnotationGroupType.lengthTakeoff,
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
          expect.objectContaining({
            counted: true,
            detailScaleMultiplier: undefined,
            elevation: 0,
            groupId: 'newTestGuid',
            groupType: AnnotationGroupType.lengthTakeoff,
            isIsometric: false,
            ordinal: 2,
            takeoffId: 'test_takeoffId',
            workspaceId: '',
          })
        );

        const addedLine = jest.spyOn(canvas, 'add').mock.lastCall[0];

        expect(addedLine).toEqual(
          expect.objectContaining({
            counted: true,
            detailScaleMultiplier: undefined,
            groupType: AnnotationGroupType.lengthTakeoff,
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
        tool.onMouseUp({ e: event });

        const circleOptions = getBuildCircleOptions();

        expect(decoration.setSessionOverrides).toHaveBeenCalledWith({ showSegmentLengths: 'always' });

        expect(circleOptions).toEqual(
          expect.objectContaining({
            counted: true,
            detailScaleMultiplier: undefined,
            elevation: 0,
            groupId: 'newTestGuid',
            groupType: AnnotationGroupType.lengthTakeoff,
            isIsometric: false,
            ordinal: 2,
            workspaceId: '',
          })
        );

        const addedCircle = jest.spyOn(canvas, 'add').mock.calls[0][0];

        expect(addedCircle).toEqual(
          expect.objectContaining({
            circleStyle: 'circle',
            counted: true,
            detailScaleMultiplier: undefined,
            groupType: AnnotationGroupType.lengthTakeoff,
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
          expect.objectContaining({
            counted: true,
            detailScaleMultiplier: undefined,
            elevation: 0,
            groupId: 'newTestGuid',
            groupType: AnnotationGroupType.lengthTakeoff,
            isIsometric: false,
            ordinal: 2,
            workspaceId: '',
          })
        );

        const addedLine = jest.spyOn(canvas, 'add').mock.lastCall[0];

        expect(addedLine).toEqual(
          expect.objectContaining({
            counted: true,
            detailScaleMultiplier: undefined,
            groupType: AnnotationGroupType.lengthTakeoff,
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
        expect((canvas.getPointer as jest.Mock).mock.calls[0]).toEqual([event]);
        expect(PolarUtils.isPolarActive).toHaveBeenCalled();
        expect(objectFactory.buildLine).toHaveBeenCalledWith(circleOptions, [2, 3, 2, 3]);
        expect(decoration.drawLengthText).toHaveBeenCalledWith();
        expect(decoration.attach).toHaveBeenCalled();
        expect(UncountUtils.isUncountActive).toHaveBeenCalled();
        expect(objectFactory.buildCircle).toHaveBeenCalledWith(circleOptions, 100, 200);
        expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(addedCircle);
        expect(canvas.add).toHaveBeenCalled();
        expect(workspaceUtil.getDetailScale).toHaveBeenCalled();
        expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledWith([]);
        expect(canvas.requestRenderAll).toHaveBeenCalled();
        expect(PolarUtils.getPolarCoords).not.toHaveBeenCalled();
      });

      [
        {
          uncounted: true,
          disconnected: true,
          expectedCountedCircle: false,
          expectedCountedLine: false,
        },
        {
          uncounted: true,
          disconnected: false,
          expectedCountedCircle: false,
          expectedCountedLine: true,
        },
        {
          uncounted: false,
          disconnected: true,
          expectedCountedCircle: true,
          expectedCountedLine: false,
        },
        {
          uncounted: false,
          disconnected: false,
          expectedCountedCircle: true,
          expectedCountedLine: true,
        },
      ].forEach((testCase) => {
        it(`should build ${testCase.expectedCountedCircle ? 'counted' : 'uncounted'} circle and ${
          testCase.expectedCountedLine ? 'counted' : 'uncounted'
        } line on uncounted = ${testCase.uncounted} and disconnected = ${testCase.disconnected}`, () => {
          spyResults.UncountUtils.isUncountActive = testCase.uncounted;
          spyResults.DisconnectUtils.isDisconnectActive = testCase.disconnected;

          tool.onMouseUp({ e: event });

          const circleOptions = getBuildCircleOptions();
          expect(circleOptions.counted).toBe(!testCase.uncounted);

          const addedCircle = jest.spyOn(canvas, 'add').mock.calls[0][0] as any;
          expect(addedCircle.counted).toBe(testCase.expectedCountedCircle);

          const lineOptions = getBuildLineOptions();
          expect(lineOptions.counted).toBe(!testCase.uncounted);

          const addedLine = jest.spyOn(canvas, 'add').mock.lastCall[0] as any;
          expect(addedLine.counted).toBe(testCase.expectedCountedLine);
        });
      });

      it('should build polar circles and line when polar mode is active', () => {
        spyResults.PolarUtils.isPolarActive = true;

        tool.onMouseUp({ e: event });
        tool.onMouseMove({ e: event });
        tool.onMouseUp({ e: event });

        expect(objectFactory.buildLine).toHaveBeenCalledWith(
          {
            groupId: 'newTestGuid',
            groupType: AnnotationGroupType.lengthTakeoff,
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
            groupType: AnnotationGroupType.lengthTakeoff,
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

        tool.onMouseUp({ e: event });
        tool.onMouseMove({ e: event });
        tool.onMouseUp({ e: event });

        expect(objectFactory.buildLine).toHaveBeenCalledWith(
          {
            groupId: 'newTestGuid',
            groupType: AnnotationGroupType.lengthTakeoff,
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
            groupType: AnnotationGroupType.lengthTakeoff,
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
        // Arrange
        jest.spyOn(sharedGraphicalTakeoffFacade, 'isAdderEnabled').mockImplementation(signal(true));
        jest.spyOn(sharedGraphicalTakeoffFacade, 'adderOrElevationValue').mockImplementation(signal(45));

        // Act
        tool.onMouseUp({ e: event });

        // Assert
        const addedCircle = jest.spyOn(canvas, 'add').mock.calls[0][0] as any;

        expect(addedCircle.adder).toEqual(45);
        expect(addedCircle.counted).toEqual(true);

        const decorationAttachArgs = (decoration.attach as any as jest.Mock).mock.lastCall;

        expect(decorationAttachArgs[0]).toEqual(addedCircle);
        expect(decoration.attach).toHaveBeenCalledWith(
          addedCircle,
          expect.objectContaining({
            specialType: 'adderDecoration',
            text: '45' + sharedGraphicalTakeoffFacade.loadedDrawingScale().drawingUoM.abbreviation,
          }),
          true
        );
        expect(decorationAttachArgs[2]).toEqual(true);

        expect(addedCircle.showDecorations).toHaveBeenCalledWith(true);

        // per HON-28528: When the user clicks on the drawing to place the next point, then the adder pop-up disappears
        expect(sharedGraphicalTakeoffFacade.toggleAddersAndElevations).toHaveBeenCalledAfter(
          sharedGraphicalTakeoffFacade.isAdderEnabled as any
        );
      });

      it('should not build circles with adder if adder value is 0', () => {
        // Arrange
        jest.spyOn(sharedGraphicalTakeoffFacade, 'isAdderEnabled').mockImplementation(signal(true));
        jest.spyOn(sharedGraphicalTakeoffFacade, 'adderOrElevationValue').mockImplementation(signal(0));

        // Act
        tool.onMouseUp({ e: event });

        // Assert
        const addedCircle = jest.spyOn(canvas, 'add').mock.calls[0][0] as any;
        expect(addedCircle.adder).toBeFalsy();
        expect(addedCircle.showDecorations).not.toHaveBeenCalled();

        expect(sharedGraphicalTakeoffFacade.toggleAddersAndElevations).not.toHaveBeenCalled();
      });

      describe('pointText', () => {
        it('should add point text decoration, if active point text is defined and tool is NOT addition', () => {
          jest.spyOn(sharedGraphicalTakeoffFacade, 'isAdderEnabled').mockImplementation(signal(true));
          jest.spyOn(sharedGraphicalTakeoffFacade, 'verticalLengthEnabled').mockImplementation(signal(true));
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
            .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: undefined }));
          const pointText = 'sample text';
          jest.spyOn(annotationStylesApi, 'activeStyle').mockImplementation(signal({ pointText } as Style));

          tool.onMouseUp({ e: event });

          const addedCircle = jest.spyOn(canvas, 'add').mock.calls[0][0] as any;

          expect(addedCircle.pointText).toEqual(pointText);

          const decorationAttachArgs = (decoration.attach as any as jest.Mock).mock.lastCall;

          expect(decorationAttachArgs[0]).toEqual(addedCircle);
          expect(decoration.attach).toHaveBeenCalledWith(
            addedCircle,
            expect.objectContaining({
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
          jest.spyOn(annotationStylesApi, 'activeStyle').mockImplementation(signal({ pointText: null } as Style));
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
            .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: undefined }));

          tool.onMouseMove({ e: new MouseEvent('test', { clientX: 300, clientY: 600 }) });
          tool.onMouseUp({ e: new MouseEvent('test', { clientX: 300, clientY: 600 }) });

          const addedCircle = jest.spyOn(canvas, 'add').mock.calls[0][0] as any;

          expect(addedCircle.pointText).toBeFalsy();

          expect(Decoration.drawText).not.toHaveBeenCalled();
          expect(addedCircle.showDecorations).not.toHaveBeenCalled();
        });

        it('should NOT add point text if the circle is uncounted', () => {
          jest
            .spyOn(annotationStylesApi, 'activeStyle')
            .mockImplementation(signal({ pointText: 'something' } as Style));
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
            .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: undefined }));

          spyResults.UncountUtils.isUncountActive = true;
          tool.onMouseUp({ e: new MouseEvent('test', { clientX: 300, clientY: 600 }) });

          const addedCircle = jest.spyOn(canvas, 'add').mock.lastCall[0] as any;

          expect(addedCircle.pointText).toBeFalsy();
          expect(Decoration.drawText).not.toHaveBeenCalled();
          expect(addedCircle.showDecorations).not.toHaveBeenCalled();
        });

        it('should NOT add point text decoration, if active point text is defined BUT tool is addition and previous point does not have text', () => {
          jest
            .spyOn(annotationStylesApi, 'activeStyle')
            .mockImplementation(signal({ pointText: 'something' } as Style));
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
            .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: 'existing-group-id' }));
          spyResults.Selector.getObjectGroup[spyResults.Selector.getObjectGroup.length - 1].pointText = undefined;

          tool.onMouseMove({ e: new MouseEvent('test', { clientX: 300, clientY: 600 }) });
          tool.onMouseUp({ e: new MouseEvent('test', { clientX: 300, clientY: 600 }) });

          const addedCircle = jest.spyOn(canvas, 'add').mock.calls[0][0] as any;

          expect(addedCircle.pointText).toBeFalsy();

          expect(Decoration.drawText).not.toHaveBeenCalled();
          expect(addedCircle.showDecorations).not.toHaveBeenCalled();
        });

        it('should set position of point text to top-right if vertical length is not enabled', () => {
          jest.spyOn(sharedGraphicalTakeoffFacade, 'verticalLengthEnabled').mockImplementation(signal(false));
          jest
            .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
            .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: undefined }));
          const pointText = 'sample text';
          jest.spyOn(annotationStylesApi, 'activeStyle').mockImplementation(signal({ pointText } as Style));

          tool.onMouseUp({ e: event });

          const addedCircle = jest.spyOn(canvas, 'add').mock.calls[0][0] as any;

          expect(addedCircle.pointText).toEqual(pointText);

          const decorationAttachArgs = (decoration.attach as any as jest.Mock).mock.lastCall;

          expect(decorationAttachArgs[0]).toEqual(addedCircle);
          expect(decoration.attach).toHaveBeenCalledWith(
            addedCircle,
            expect.objectContaining({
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

      it('should build multi-page circle on continuedRun and display multi-page link', () => {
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
          multiPageId: 'multiPageRunId',
          groupId: 'mockGroupId',
          groupType: AnnotationGroupType.lengthTakeoff,
          drawingCounts: mockDrawingCounts,
        };

        jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(mockRunInfo));

        tool.onMouseUp({ e: event });

        const circleOptions = getBuildCircleOptions();

        expect(circleOptions).toEqual({
          groupId: 'newTestGuid',
          groupType: AnnotationGroupType.lengthTakeoff,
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

        const addedCircle = jest.spyOn(canvas, 'add').mock.calls[0][0] as any;

        expect(addedCircle.multiDrawingLink).toEqual({
          linkRevisionId: mockRunInfo.revisionId,
          linkDrawingName: mockRunInfo.drawingName,
          linkPointId: mockRunInfo.linkPointId,
          linkGroupId: mockRunInfo.groupId,
          thisRevisionId: 'test-drawing-id',
          thisDrawingName: 'test-drawing-name',
          allCounts: mockRunInfo.drawingCounts,
        });

        expect(addedCircle.multiPageId).toEqual(mockRunInfo.multiPageId);
        expect(addedCircle.showDecorations).toHaveBeenCalledWith(true);

        expect(Decoration.drawLink).toHaveBeenCalledWith({
          position: 'left',
          multiDrawingLink: addedCircle.multiDrawingLink,
        });

        const resultsFromDrawLink = (Decoration.drawLink as jest.Mock).mock.results;
        const linkDecoration = resultsFromDrawLink[0].value;
        expect(linkDecoration).toEqual(
          expect.objectContaining({
            specialType: DecorationSpecialTypes.linkDecoration,
            position: 'left',
            multiDrawingLink: addedCircle.multiDrawingLink,
          })
        );
        expect(linkDecoration.setCoords).toHaveBeenCalled();

        expect(decoration.attach).toHaveBeenCalledWith(addedCircle, linkDecoration, true);
      });

      it('should build a circle with new elevation and display crossPoint lines', () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingScale').mockImplementation(
          signal({
            drawingUoM: { abbreviation: 'm' },
          } as Scale)
        );

        jest.spyOn(decoration, 'showPointText', 'get').mockReturnValue('always');
        jest.spyOn(annotationStylesApi, 'activeStyle').mockImplementation(signal({ pointText: 'text' } as Style));
        tool.onMouseUp({ e: event });
        tool.setElevation({ elevation: 55 });
        //mock new annotations before mouseUp
        spyResults.ObjectFactory.buildCircle = AnnotationsHelper.generateAnnotationObjects_circles(1, {
          groupType: AnnotationGroupType.lengthTakeoff,
        })[0];
        spyResults.ObjectFactory.buildLine = AnnotationsHelper.generateAnnotationObjects_lines(1, {
          groupType: AnnotationGroupType.lengthTakeoff,
        })[0];

        tool.onMouseUp({ e: event });
        //mock new annotations before mouseUp
        spyResults.ObjectFactory.buildCircle = AnnotationsHelper.generateAnnotationObjects_circles(1, {
          groupType: AnnotationGroupType.lengthTakeoff,
          ordinal: 5,
        })[0];
        spyResults.ObjectFactory.buildLine = AnnotationsHelper.generateAnnotationObjects_lines(1, {
          groupType: AnnotationGroupType.lengthTakeoff,
          ordinal: 6,
        })[0];

        tool.onMouseUp({ e: event });
        (fabricAnnotationUtils.setCurrentAnnotationGroup as jest.Mock).mockClear();
        tool.setElevation({ elevation: 85 });

        const addedAnnotations = jest.spyOn(canvas, 'add').mock.calls.map((call) => call[0]) as any;

        expect(addedAnnotations[0].elevation).toEqual(55);
        expect(decoration.attach).toHaveBeenCalledWith(
          addedAnnotations[0],
          expect.objectContaining({
            specialType: 'elevationDecoration',
            text: '+55' + sharedGraphicalTakeoffFacade.loadedDrawingScale().drawingUoM.abbreviation,
          }),
          true
        );
        expect(addedAnnotations[1].elevation).toEqual(55);
        expect(addedAnnotations[2].elevation).toEqual(55);
        expect(addedAnnotations[3].elevation).toEqual(55);
        expect(addedAnnotations[4].elevation).toEqual(85);
        expect(decoration.attach).toHaveBeenCalledWith(
          addedAnnotations[4],
          expect.objectContaining({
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
          expect.objectContaining({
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
          expect.objectContaining({
            specialType: 'elevationDecoration',
            text: '+85' + sharedGraphicalTakeoffFacade.loadedDrawingScale().drawingUoM.abbreviation,
          }),
          true
        );
        expect(addedAnnotations[5].elevation).toEqual(85);

        expect(canvas.requestRenderAll).toHaveBeenCalled();

        const objectsToSave = [...addedAnnotations];
        objectsToSave.length = 5; // exclude the line in progress which is not part of objectsToSave yet
        expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledWith(objectsToSave);
      });
    });

    it('should do nothing and when panMode is active', () => {
      event = new MouseEvent('test', { button: 2 });
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockImplementation(signal<MODES>(MODES.pan));
      tool.onMouseUp({ e: event });

      expect(ObjectUtils.generateGuid).not.toHaveBeenCalled();
    });
  });

  describe('onMouseMove', () => {
    let event: MouseEvent;
    beforeEach(() => {
      event = new MouseEvent('test');
    });

    it('should set coords x2, y2 for line', () => {
      tool.onMouseUp({ e: event });

      const line = jest.spyOn(canvas, 'add').mock.calls[1][0] as any;

      expect(line.x1).toBe(387);
      expect(line.x2).toBe(150);
      expect(line.y1).toBe(305);
      expect(line.y2).toBe(250);

      const newPointer = { x: 26, y: 49 };
      spyResults.PolarUtils.getPolarCoords = newPointer;

      tool.onMouseMove(event);

      expect(line.x2).toBe(newPointer.x);
      expect(line.y2).toBe(newPointer.y);

      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should skip the text decorator if in iso mode', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'isIsometric').mockImplementation(signal(true));
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: 'existing-group-id' }));

      tool.onMouseMove(event);

      expect(decoration.drawLengthText).not.toHaveBeenCalled();
      expect(decoration.attach).not.toHaveBeenCalled();

      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should build line as uncounted when DisconnectUtils.isDisconnectActive = true', () => {
      tool.onMouseUp({ e: event });

      const line = jest.spyOn(canvas, 'add').mock.calls[1][0] as any;

      spyResults.DisconnectUtils.isDisconnectActive = true;

      tool.onMouseMove(event);

      expect(line.counted).toBeFalsy();
    });

    it('should do nothing if the run is not started', () => {
      tool.onMouseMove(event);

      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    it('if run is not started, but addition tool is active, it should start addition for the addition start point', () => {
      const group = AnnotationsHelper.generateAnnotationObjects_connectedLine(3) as FabricLengthTakeoffAnnotation[];
      spyResults.Selector.getObjectGroup = group;
      const startPoint = group[2] as FabricLengthTakeoffCircleAnnotation;
      const existingStartPointConnections = [...startPoint.connections];

      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(
        signal({
          name: AnnotationGroupType.lengthTakeoff,
          addToGroupId: 'existing-group-id',
          additionStartId: startPoint.id,
        })
      );
      tool.onMouseMove(event);
      const results = jest.spyOn(objectFactory, 'buildLine').mock.results;
      const length = results.length;
      const lineInProgress = results[length - 1].value;
      expect(startPoint.connections).toEqual([
        ...existingStartPointConnections,
        {
          attach: 'start',
          line: lineInProgress,
        },
      ]);
    });
  });

  describe('onKeyDown', () => {
    beforeEach(() => {
      jest.spyOn(tool, 'endRun');
    });

    it('should end run if key is Enter', () => {
      tool.onKeyDown({ which: Constants.KEY_CODES.Enter });
      expect(tool.endRun).toHaveBeenCalledWith({
        continueRun: false,
        notify: false,
      });
    });

    it('should do nothing for other keys', () => {
      tool.onKeyDown({ which: 'unknown' });
      expect(tool.endRun).not.toHaveBeenCalled();
    });

    it('should not set line as disconnected if no line in progress', () => {
      const event = new MouseEvent('test');
      spyResults.DisconnectUtils.isDisconnectActive = true;

      tool.onKeyDown(event);

      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    it('should set the line in progress as disconnected if DisconnectUtils.isDisconnectActive = true', () => {
      const event = new MouseEvent('test');
      tool.onMouseUp({ e: event });
      spyResults.DisconnectUtils.isDisconnectActive = true;

      tool.onKeyDown(event);

      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('endRun', () => {
    it('should not call saveAnnotationObjects if these are not set', () => {
      tool.endRun({});

      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
    });

    it('should not call saveAnnotationObjects args is null', () => {
      tool.endRun(null);

      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
    });

    it('should not call saveAnnotationObjects args with notify', () => {
      tool.endRun({ notify: true });

      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
    });

    it('should save a valid new run', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: undefined }));

      tool.onMouseUp({ e: new MouseEvent('upTest') });
      tool.onMouseMove({ e: new MouseEvent('upTest') });
      tool.onMouseUp({ e: new MouseEvent('upTest') });

      tool.endRun({});

      expect(decoration.clearSessionOverrides).toHaveBeenCalled();

      const saveCall = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls[0];
      expect(saveCall[0].length).toBeGreaterThanOrEqual(3);
      expect(saveCall[1]).toEqual(
        expect.objectContaining({
          actionType: ActionType.createGroup,
        })
      );

      expect(utilities.moveObjectsToMainCanvas).toHaveBeenCalledBefore(
        annotationSaveProcessor.saveAnnotationObjects as jest.Mock
      );
    });

    it('should convert objects to annotation group and calculate quantities in endRun', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: undefined }));

      const mockQuantities = {
        countedLength: 100,
        countedCount: 2,
        countedSegments: 1,
      };
      (annotationQuantityProcessor.getIndividualGroupQuantities as jest.Mock).mockReturnValue(mockQuantities);

      const mockAnnotationGroup = {
        id: 'test-group-id',
        annotations: [{ id: 'testAnnotationId', groupType: AnnotationGroupType.lengthTakeoff }],
      } as AnnotationGroup;

      (fabricAnnotationConverter.toAnnotationGroups as jest.Mock).mockReturnValue([mockAnnotationGroup]);

      tool.onMouseUp({ e: new MouseEvent('upTest') });
      tool.onMouseMove({ e: new MouseEvent('upTest') });
      tool.onMouseUp({ e: new MouseEvent('upTest') });

      tool.endRun({});
      expect(fabricAnnotationConverter.toAnnotationGroups).toHaveBeenCalled();

      const annotationGroup = (fabricAnnotationConverter.toAnnotationGroups as jest.Mock).mock.results[0].value[0];
      expect(annotationGroup).toBeDefined();
      expect(annotationGroup.id).toBe('test-group-id');
      expect(annotationGroup.annotations).toBeDefined();
      expect(annotationQuantityProcessor.getIndividualGroupQuantities).toHaveBeenCalledWith(annotationGroup);
    });

    it('should save an addition to a run', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: 'existing-group-id' }));
      tool.onMouseUp({ e: new MouseEvent('upTest') });
      tool.onMouseMove({ e: new MouseEvent('upTest') });
      tool.onMouseUp({ e: new MouseEvent('upTest') });

      tool.endRun({});

      const additionSaveCall = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls[0];
      expect(additionSaveCall[0].length).toBeGreaterThanOrEqual(3);
      expect(additionSaveCall[1]).toEqual(
        expect.objectContaining({
          actionType: ActionType.addToRun,
        })
      );
    });

    it('should commit pending annotations groups for multi-page', () => {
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

      jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(mockRunInfo));
      tool.onMouseUp({ e: new MouseEvent('upTest') });
      tool.onMouseMove({ e: new MouseEvent('upTest') });
      tool.onMouseUp({ e: new MouseEvent('upTest') });

      tool.endRun({});

      expect(annotationsApi.setPendingAnnotationGroups).toHaveBeenCalledExactlyOnceWith([]);
      expect(annotationsApi.commitPendingAnnotationGroupsByMultiPageId).toHaveBeenCalledExactlyOnceWith(
        mockRunInfo.multiPageId
      );
      expect(sharedGraphicalTakeoffFacade.clearMultiPageRunInfo).toHaveBeenCalledOnce();
      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
    });

    describe('if continuing run', () => {
      it('should set pending annotations group with the multiDrawingLink property', () => {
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
        const continueRun = true;

        jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(mockRunInfo));
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
          .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: undefined }));

        (annotationQuantityProcessor.getIndividualGroupQuantities as jest.Mock).mockReturnValue({
          countedLength: 1,
          countedCount: 2,
          countedSegments: 1,
        });

        const lastLine = {
          baseStroke: 'lastLine.baseStroke',
          baseStrokeDashArray: [10, 3],
          customDescription: 'last.customDescription',
          description: 'last.description',
          detailScaleMultiplier: 2.3,
          elevation: 6,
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
        };
        (objectFactory.buildLine as jest.Mock)
          .mockClear()
          .mockImplementation((options) => Object.assign({}, spyResults.ObjectFactory.buildLine, options, lastLine));

        tool.onMouseUp({ e: new MouseEvent('test') });

        const lastPoint = {
          baseFill: 'lastCircle.baseFill',
          baseVertexStroke: 'lastCircle.baseVertexStroke',
          circleStyle: 'lastCircle.circleStyle',
          customDescription: 'last.customDescription',
          description: 'last.description',
          detailScaleMultiplier: 2.3,
          elevation: 6,
          fill: 'lastCircle.baseFill',
          layerId: 'last.layerId',
          multiPageId: 'last.multiPageId',
          opacity: 0.7,
          ordinal: 3,
          pointText: 'lastCircle.pointText',
          pointTextBackground: 'lastCircle.pointTextBackground',
          pointTextColor: 'lastCircle.pointTextColor',
          radius: 11,
          styleId: 'last.styleId',
          symbolPointId: 'lastCircle.symbolPointId',
          takeoffId: 'last.takeoffId',
          vertexStroke: 'lastCircle.baseVertexStroke',
          workspaceId: 'last.workspaceId',
        };

        (objectFactory.buildCircle as jest.Mock).mockClear().mockImplementation((options) => {
          const point = Object.assign({}, spyResults.ObjectFactory.buildCircle, options, lastPoint);
          options.multiPageId = point.multiPageId;
          return point;
        });

        tool.onMouseUp({ e: new MouseEvent('test') });

        tool.endRun({ continueRun: continueRun });

        const allCounts = [
          {
            count: 2,
            drawingName: 'test-drawing-name',
            groupId: 'newTestGuid',
            length: 1,
            linkPointId: 'circle-id-0',
            revisionId: 'test-drawing-id',
            segment: 1,
          },
          {
            count: 2,
            drawingName: 'test-drawing-name',
            groupId: 'newTestGuid',
            length: 1,
            linkPointId: 'circle-id-0',
            revisionId: 'test-drawing-id',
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
          drawingName: 'test-drawing-name',
          groupId: 'newTestGuid',
          groupType: AnnotationGroupType.lengthTakeoff,
          linkPointId: 'circle-id-0',
          revisionId: 'test-drawing-id',
          multiPageId: 'last.multiPageId',
        };
        expect(sharedGraphicalTakeoffFacade.setMultiPageRunInfo).toHaveBeenCalledWith({
          ...expectedRunInfo,
          additionOptions: expect.objectContaining(expectedRunInfo.additionOptions),
        });

        const savedObjects = (fabricAnnotationConverter.toAnnotationGroups as jest.Mock).mock.lastCall[0];

        expect(savedObjects.length).toBeGreaterThanOrEqual(3);
        const types = savedObjects.map((o) => o.type);
        expect(types.filter((t) => t === 'circle').length).toBeGreaterThanOrEqual(1);
        expect(types.filter((t) => t === 'line').length).toBeGreaterThanOrEqual(1);
        savedObjects.forEach((o) => {
          expect(o.groupId).toBe('newTestGuid');
          expect(o.groupType).toBe(AnnotationGroupType.lengthTakeoff);
        });

        expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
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

        jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(mockRunInfo));
        const counted = {
          countedLength: 1,
          countedCount: 2,
          countedSegments: 1,
        } as any;
        (annotationQuantityProcessor.getIndividualGroupQuantities as jest.Mock).mockReturnValue(counted);

        tool.onMouseUp({ e: new MouseEvent('test') });
        tool.onMouseUp({ e: new MouseEvent('test') });

        tool.endRun({ continueRun: true });

        const runInfo = (sharedGraphicalTakeoffFacade.setMultiPageRunInfo as jest.Mock).mock
          .lastCall[0] as MultiPageRunInfo;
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

        expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
        const annotationObjectsArgs = (fabricAnnotationConverter.toAnnotationGroups as jest.Mock).mock.lastCall;
        const annotationObjects = annotationObjectsArgs[0];

        const firstCircle = annotationObjects[0];
        const lastCircle = annotationObjects[2];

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
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
          .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: undefined }));
        jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(undefined));

        tool.onMouseUp({ e: new MouseEvent('test') });
        tool.onMouseUp({ e: new MouseEvent('test') });
        tool.endRun({ continueRun: true });

        const runInfo = (sharedGraphicalTakeoffFacade.setMultiPageRunInfo as jest.Mock).mock
          .lastCall[0] as MultiPageRunInfo;
        expect(runInfo).toBeDefined();
        expect(runInfo.isNew).toBe(true);
      });

      it('should remember multi page is not new if it is addition', () => {
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
          .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: 'existing-group-id' }));
        jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(undefined));

        tool.onMouseUp({ e: new MouseEvent('test') });
        tool.onMouseUp({ e: new MouseEvent('test') });
        tool.endRun({ continueRun: true });

        const runInfo = (sharedGraphicalTakeoffFacade.setMultiPageRunInfo as jest.Mock).mock
          .lastCall[0] as MultiPageRunInfo;
        expect(runInfo).toBeDefined();
        expect(runInfo.isNew).toBe(false);
      });

      it('should remember multi page is new if it is continued and was new', () => {
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
          .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: undefined }));
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo')
          .mockImplementation(
            signal({ groupType: AnnotationGroupType.lengthTakeoff, isNew: true } as MultiPageRunInfo)
          );

        tool.onMouseUp({ e: new MouseEvent('test') });
        tool.onMouseUp({ e: new MouseEvent('test') });
        tool.endRun({ continueRun: true });

        const runInfo = (sharedGraphicalTakeoffFacade.setMultiPageRunInfo as jest.Mock).mock
          .lastCall[0] as MultiPageRunInfo;
        expect(runInfo).toBeDefined();
        expect(runInfo.isNew).toBe(true);
      });

      it('should remember multi page is not new if it is continued and was not new', () => {
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
          .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: undefined }));
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo')
          .mockImplementation(
            signal({ groupType: AnnotationGroupType.lengthTakeoff, isNew: false } as MultiPageRunInfo)
          );

        tool.onMouseUp({ e: new MouseEvent('test') });
        tool.onMouseUp({ e: new MouseEvent('test') });
        tool.endRun({ continueRun: true });

        const runInfo = (sharedGraphicalTakeoffFacade.setMultiPageRunInfo as jest.Mock).mock
          .lastCall[0] as MultiPageRunInfo;
        expect(runInfo).toBeDefined();
        expect(runInfo.isNew).toBe(false);
      });

      it('should add distinct AllCounts on drawingCount from circle which contains multi-page information on "Add To Run" for multi page annotations', () => {
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
          .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: 'existing-group-id' }));
        jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(undefined));

        const existingAllCounts = [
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

        (annotationObjectInfo.getNonPendingMultiDrawingLink as jest.Mock).mockReturnValue({
          linkRevisionId: 'drawing_A-Id',
          linkDrawingName: 'Drawing_A',
          linkPointId: 'drawing_A-link-point-Id',
          linkGroupId: 'drawing_A-group-Id',
          thisRevisionId: 'drawing_B-Id',
          thisDrawingName: 'drawing_B-Id',
          allCounts: existingAllCounts,
        });

        tool.onMouseMove({ e: new MouseEvent('test') });
        tool.onMouseUp({ e: new MouseEvent('test') });
        tool.endRun({ continueRun: true });

        const runInfo = (sharedGraphicalTakeoffFacade.setMultiPageRunInfo as jest.Mock).mock
          .lastCall[0] as MultiPageRunInfo;
        expect(runInfo).not.toBeNull();
        expect(runInfo.drawingCounts.length).toEqual(3);
        expect(runInfo.drawingCounts.includes(existingAllCounts[0])).toEqual(true);
        expect(runInfo.drawingCounts.includes(existingAllCounts[1])).toEqual(true);
      });
    });

    it('should call cancelRun() if there are not a minimum of 2 points and a line', () => {
      jest.spyOn(tool, 'cancelRun');
      tool.endRun({});

      expect(tool.cancelRun).toHaveBeenCalledWith({ isExternal: false });
    });

    it('should call request Iso Input if isometric', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'isIsometric').mockImplementation(signal(true));

      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: undefined }));

      const expectedAnnotationGroups = [
        {
          annotations: [{ id: 'testAnnotationsId', groupType: AnnotationGroupType.lengthTakeoff }],
        },
      ] as AnnotationGroup[];

      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue(expectedAnnotationGroups);

      tool.onMouseUp({ e: new MouseEvent('upTest') });
      tool.onMouseMove({ e: new MouseEvent('upTest') });
      tool.onMouseUp({ e: new MouseEvent('upTest') });

      tool.endRun({});

      expect(sharedGraphicalTakeoffFacade.requestIsoInput).toHaveBeenCalledExactlyOnceWith(expectedAnnotationGroups[0]);
      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
    });
  });

  describe('cancelRun', () => {
    let event: MouseEvent;
    beforeEach(() => {
      event = new MouseEvent('test');
      jest.spyOn(ObjectUtils, 'destroy').mockClear();
    });

    it('should destroy the canvas objects', () => {
      tool.onMouseUp({ e: event });
      tool.onMouseMove({ e: event });
      tool.onMouseUp({ e: event });

      tool.cancelRun({});

      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(4);
      expect(decoration.clearSessionOverrides).toHaveBeenCalled();
    });

    [true, false].forEach((isExternal) => {
      it('should return cancelRunCallBack data', () => {
        tool.onMouseUp({ e: event });

        (canvas.requestRenderAll as jest.Mock).mockReset();

        const result = tool.cancelRun({ isExternal });

        expect(ObjectUtils.destroy).toHaveBeenCalledTimes(2);

        expect(canvas.requestRenderAll).toHaveBeenCalledTimes(1);

        expect(result).toEqual({
          isExternal,
          groupId: 'newTestGuid',
        });

        expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
        expect(decoration.clearSessionOverrides).toHaveBeenCalled();
      });
    });

    it('should remove connections for the point with start addition on Addition = true', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: 'existing-group-id' }));

      tool.onMouseMove({ e: event });
      tool.onMouseUp({ e: event });

      const addedObjects = (jest.spyOn(canvas, 'add').mock.calls as any[]).map((call) => call[0]);

      tool.cancelRun({});

      expect(spyResults.Selector.getObjectGroup[2].removeConnection).toHaveBeenCalled();
      const destroyArgs = (jest.spyOn(ObjectUtils, 'destroy').mock.calls as any[]).map((call) => call[0]);

      for (let i = 0; i < destroyArgs.length; i++) {
        expect(destroyArgs[i]).toEqual(addedObjects[i]);
      }
    });
  });

  describe('undoInRun', () => {
    const event = new MouseEvent('test', { button: 0 });

    beforeEach(() => {
      jest.spyOn(ObjectUtils, 'destroy').mockClear();
    });

    it('should remove last line and circle', () => {
      tool.onMouseUp({ e: event });
      tool.onMouseUp({ e: event });

      const addCanvasArgs = (jest.spyOn(canvas, 'add').mock.calls as any[]).map((call) => call[0]);
      const lastCircle = addCanvasArgs[2];
      const lineInProgress = addCanvasArgs[3];

      tool.undoInRun();

      const removeArgs = (jest.spyOn(ObjectUtils, 'destroy').mock.calls as any[]).map((call) => call[0]);
      expect(removeArgs[0]).toEqual(lineInProgress);
      expect(removeArgs[1]).toEqual(lastCircle);

      expect(canvas.requestRenderAll).toHaveBeenCalled();

      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledWith([]);
      expect(cursorEventsProcessor.getMostRecentPointer).toHaveBeenCalled();
    });

    it('should remove last line and circle and set the latest saved line as line in progress', () => {
      tool.onMouseUp({ e: event });
      tool.onMouseUp({ e: event });
      tool.onMouseUp({ e: event });

      const addCanvasArgs = (jest.spyOn(canvas, 'add').mock.calls as any[]).map((call) => call[0]);
      const latestSavedLine = addCanvasArgs[3];
      const lastCircle = addCanvasArgs[4];
      const lineInProgress = addCanvasArgs[5];

      const resetRunSpy = jest.spyOn(tool, 'resetRun');
      tool.undoInRun();

      const removeArgs = (jest.spyOn(ObjectUtils, 'destroy').mock.calls as any[]).map((call) => call[0]);
      expect(removeArgs[0]).toEqual(lineInProgress);
      expect(removeArgs[1]).toEqual(lastCircle);

      const addedObjects = (fabricAnnotationUtils.setCurrentAnnotationGroup as jest.Mock).mock.lastCall[0];
      expect(addedObjects).not.toContain(latestSavedLine);
      expect(canvas.requestRenderAll).toHaveBeenCalled();

      expect(cursorEventsProcessor.getMostRecentPointer).toHaveBeenCalled();

      expect(resetRunSpy).not.toHaveBeenCalled();
    });

    it('should not cancel if last added point is reverted while not adding to run', () => {
      const resetRunSpy = jest.spyOn(tool, 'resetRun');
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: undefined }));
      tool.onMouseMove({ e: event });
      tool.onMouseUp({ e: event });

      tool.undoInRun();

      expect(canvas.fire).not.toHaveBeenCalled();
      expect(resetRunSpy).toHaveBeenCalled();
    });

    it('should cancel if undo is used when no points have been added while not adding to run', () => {
      const resetRunSpy = jest.spyOn(tool, 'resetRun');
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: undefined }));
      tool.onMouseMove({ e: event });

      tool.undoInRun();

      expect(canvas.fire).toHaveBeenCalled();
      expect(resetRunSpy).not.toHaveBeenCalled();
    });

    it('should cancel if last added point is reverted while adding to run', () => {
      const resetRunSpy = jest.spyOn(tool, 'resetRun');
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: 'existing-group-id' }));
      tool.onMouseMove({ e: event });

      tool.undoInRun();

      expect(canvas.fire).toHaveBeenCalled();
      expect(resetRunSpy).not.toHaveBeenCalled();
    });
  });

  describe('resetRun', () => {
    let event: MouseEvent;
    beforeEach(() => {
      event = new MouseEvent('test');
      jest.spyOn(ObjectUtils, 'destroy').mockClear();
    });

    it('should reset current annotation run', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: 'existing-group-id' }));

      tool.onMouseMove({ e: event });
      tool.onMouseUp({ e: event });

      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledTimes(1);

      tool.resetRun();

      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(3);
      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledTimes(2);
      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenLastCalledWith([]);
    });

    it('should remove connections for the point with start addition on Addition = true', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: 'existing-group-id' }));

      tool.onMouseMove({ e: event });
      tool.onMouseUp({ e: event });

      const addedObjects = jest.spyOn(canvas, 'add').mock.calls.map((call) => call[0]);

      tool.resetRun();

      expect(spyResults.Selector.getObjectGroup[2].removeConnection).toHaveBeenCalled();
      const destroyArgs = (ObjectUtils.destroy as jest.Mock).mock.calls.map((call) => call[0]);

      for (let i = 0; i < destroyArgs.length; i++) {
        expect(destroyArgs[i]).toEqual(addedObjects[i]);
      }
    });
  });

  describe('moveToPointer', () => {
    it('should retain properties after add to run', () => {
      const lastLine = {
        baseStroke: 'lastLine.baseStroke',
        baseStrokeDashArray: [8, 9],
        customDescription: 'last.customDescription',
        description: 'last.description',
        detailScaleMultiplier: 0.4,
        elevation: 5,
        layerId: 'last.layerId',
        linePattern: {
          name: 'lastLine.linePattern',
        },
        locked: true,
        multiPageId: 'last.multiPageId',
        opacity: 0.6,
        ordinal: 2,
        stroke: 'lastLine.baseStroke',
        strokeDashArray: [8, 9],
        strokeWidth: 10,
        styleId: 'last.styleId',
        takeoffId: 'last.takeoffId',
      } as FabricLengthTakeoffLineAnnotation;
      const lastPoint = {
        baseFill: 'lastCircle.baseFill',
        baseVertexStroke: 'lastCircle.baseVertexStroke',
        circleStyle: CircleStyle.crossDiagonal,
        customDescription: 'last.customDescription',
        description: 'last.description',
        detailScaleMultiplier: 0.4,
        elevation: 5,
        fill: 'lastCircle.baseFill',
        layerId: 'last.layerId',
        locked: true,
        multiPageId: 'last.multiPageId',
        opacity: 0.6,
        ordinal: 3,
        pointText: 'lastCircle.pointText',
        pointTextBackground: 'lastCircle.pointTextBackground',
        pointTextColor: 'lastCircle.pointTextColor',
        radius: 7,
        styleId: 'last.styleId',
        symbolPointId: 'lastCircle.symbolPointId',
        takeoffId: 'last.takeoffId',
        workspaceId: 'last.workspaceId',
        connections: [{ attach: 'end', line: lastLine }],
      } as FabricLengthTakeoffCircleAnnotation;
      spyResults.Selector.getObjectGroup = [{ ordinal: 1 }, lastLine, lastPoint];
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.lengthTakeoff, addToGroupId: 'existing-group-id' }));

      (objectFactory.buildCircle as jest.Mock).mockImplementation((options, left, top) => {
        expect(options).toEqual(
          expect.objectContaining({
            circleStyle: CircleStyle.crossDiagonal,
            customDescription: 'last.customDescription',
            description: 'last.description',
            detailScaleMultiplier: 0.4,
            elevation: 5,
            fill: 'lastCircle.baseFill',
            groupType: AnnotationGroupType.lengthTakeoff,
            layerId: 'last.layerId',
            locked: true,
            multiPageId: 'last.multiPageId',
            opacity: 0.6,
            ordinal: 5,
            radius: 7,
            styleId: 'last.styleId',
            symbolPointId: 'lastCircle.symbolPointId',
            takeoffId: 'last.takeoffId',
            vertexStroke: 'lastCircle.baseVertexStroke',
            workspaceId: 'last.workspaceId',
          })
        );
        return spyResults.ObjectFactory.buildCircle;
      });

      (objectFactory.buildLine as jest.Mock).mockImplementation((options, left, top) => {
        expect(options).toEqual(
          expect.objectContaining({
            baseStroke: 'lastLine.baseStroke',
            baseStrokeDashArray: [8, 9],
            customDescription: 'last.customDescription',
            description: 'last.description',
            detailScaleMultiplier: 0.4,
            elevation: 5,
            groupType: AnnotationGroupType.lengthTakeoff,
            layerId: 'last.layerId',
            linePattern: {
              name: 'lastLine.linePattern',
            },
            locked: true,
            multiPageId: 'last.multiPageId',
            opacity: 0.6,
            stroke: 'lastLine.baseStroke',
            strokeDashArray: [8, 9],
            strokeWidth: 10,
            styleId: 'last.styleId',
            takeoffId: 'last.takeoffId',
            workspaceId: 'last.workspaceId',
          })
        );
        return spyResults.ObjectFactory.buildLine;
      });

      tool.onMouseMove({ e: new MouseEvent('test', { clientX: 300, clientY: 600 }) });
      tool.onMouseUp({ e: new MouseEvent('test', { clientX: 300, clientY: 600 }) });
    });
  });
});
