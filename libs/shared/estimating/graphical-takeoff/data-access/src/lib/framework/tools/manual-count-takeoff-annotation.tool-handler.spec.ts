import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import {
  ActionType,
  AnnotationGroupType,
  CircleStyle,
  DrawingCount,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor, Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasTool,
  FabricManualCountTakeoffAnnotation,
  MODES,
  MultiPageRunInfo,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import Config from '../config/config';
import Constants from '../config/constants';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import Decoration from '../core/decoration';
import { FabricAnnotationConverter } from '../core/fabric-annotation-converter';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import WorkspaceUtil from '../core/utilities.workspace';
import { FabricAnnotationUtils } from '../utils/fabric-annotation-utils';
import { ManualCountTakeoffAnnotationToolHandler } from './manual-count-takeoff-annotation.tool-handler';

describe('ManualCountTakeoffAnnotationToolHandler', () => {
  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let annotationSaveProcessor: AnnotationSaveProcessor;
  let annotationStylesApi: AnnotationStylesApi;
  let decoration: Decoration;
  let fabricAnnotationConverter: FabricAnnotationConverter;
  let fabricAnnotationUtils: FabricAnnotationUtils;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let tool: ManualCountTakeoffAnnotationToolHandler;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;

  let spyResults: any;

  beforeEach(() => {
    annotationStylesApi = MockService(AnnotationStylesApi, {
      get activeStyle() {
        return signal({} as Style);
      },
    });

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor);
    spyOnAllFunctions(annotationQuantityProcessor);

    fabricAnnotationConverter = MockService(FabricAnnotationConverter);
    spyOnAllFunctions(fabricAnnotationConverter);

    fabricAnnotationUtils = MockService(FabricAnnotationUtils, {
      setCurrentAnnotationGroup: jest.fn(),
    });

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: AnnotationGroupType.manualCountTakeoff } as CanvasTool);
      },
      get multiPageRunInfo() {
        return signal(undefined);
      },
      get loadedDrawingId() {
        return signal('loadedDrawingId');
      },
      get loadedDrawingName() {
        return signal('loadedDrawingName');
      },
      get loadedDrawingScale() {
        return signal({
          scaleType: ScaleType.Imperial,
          drawingUoM: { abbreviation: 'ft' },
        } as Scale);
      },
      get takeoffInProgress() {
        return signal(undefined);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    annotationSaveProcessor = MockService(AnnotationSaveProcessor, {
      saveAnnotationObjects: jest
        .fn()
        .mockName('annotationSaveProcessor.saveAnnotationObjects')
        .mockImplementation((objects) => objects),
    });

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);
    jest
      .spyOn(Decoration, 'drawText')
      .mockImplementation((text: string, options) =>
        Object.assign({ specialType: 'textDecoration', text: text, set: jest.fn(() => 'decoration.set') }, options)
      );
    decoration.attach = jest.fn().mockImplementation((objToDecorate) => {
      objToDecorate.decorations = [];
    });

    workspaceUtil = MockService(WorkspaceUtil, {
      getDetailScale: jest.fn().mockReturnValue({ workspaceId: '' }),
    });

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    tool = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessor },
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: AnnotationStylesApi, useValue: annotationStylesApi },
        { provide: Decoration, useValue: decoration },
        { provide: FabricAnnotationConverter, useValue: fabricAnnotationConverter },
        { provide: FabricAnnotationUtils, useValue: fabricAnnotationUtils },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
      ],
    }).inject(ManualCountTakeoffAnnotationToolHandler);
    tool.initialize(ActiveCanvas.canvas);

    ActiveMode.isPanning = false;

    spyResults = {
      Selector: {
        getObjectGroup: [AnnotationsHelper.generateAnnotationObjects_circles(1, { multiPageId: 'multiPageId' })[0]],
      },
    };

    ActiveCanvas.canvas.getPointer = jest.fn().mockReturnValue({ x: 2, y: 3 });

    (annotationQuantityProcessor.getIndividualGroupQuantities as jest.Mock) = jest.fn().mockReturnValue({});
    (fabricAnnotationConverter.toAnnotationGroups as jest.Mock) = jest.fn().mockImplementation((objects) => [
      {
        id: 'test-group-id',
        annotations: objects,
        drawingId: 'test-drawing-id',
        estimateLineItemId: 'test-eli-id',
        estimateId: 'test-estimate-id',
        order: 0,
        user: 'test-user',
      },
    ]);

    let i = 0;
    objectFactory.buildCircle = jest.fn().mockImplementation((options, left, top) =>
      Object.assign(
        {
          type: 'circle',
          id: 'circle-id-' + i++,
          left,
          top,
          showDecorations: jest.fn().mockName('fabric.Object.showDecorations'),
          updateDecorations: jest.fn().mockName('fabric.Object.updateDecorations'),
          layerId: 'defaultLayerId',
          styleId: 'defaultStyleId',
          baseFill: 'defaultBaseFill',
          baseStroke: 'defaultBaseStroke',
          baseVertexStroke: 'defaultBaseVertexStroke',
          strokeWidth: 1,
          opacity: 1,
          description: 'defaultDescription',
        },
        options
      )
    );
    jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValue('newTestGuid');
    jest.spyOn(ObjectUtils, 'destroy');

    jest.spyOn(PolarUtils, 'getPointerOrPolarCoords').mockImplementation(() => ({ x: 12, y: 13 }));

    jest.spyOn(Selector, 'getObjectGroup').mockImplementation(() => spyResults.Selector.getObjectGroup);

    Config.showPointText = true;
  });

  /**
   * Returns options argument (0) of ObjectFactory.buildCircle's most recent call.
   */
  function getBuildCircleOptions() {
    return (objectFactory.buildCircle as jest.Mock).mock.lastCall[0];
  }

  describe('isActive', () => {
    it('should return true if active tool is points group and drawing has valid scale', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockReturnValue({ name: AnnotationGroupType.manualCountTakeoff });
      jest.spyOn(Config, 'isValidScale').mockReturnValue(true);
      const result = tool.isActive();
      expect(result).toBe(true);
    });

    it('should return true if active tool is point group and CanvasToolHandler active method is `cancelRun`', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.manualCountTakeoff }));
      const result = tool.isActive('cancelRun');
      expect(result).toBe(true);
    });

    it('should return false if active tool is NOT points group', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));
      const result = tool.isActive();
      expect(result).toBe(false);
    });

    it('should return false if active tool is points group and drawing has not set a scale', () => {
      jest.restoreAllMocks();
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.manualCountTakeoff }));
      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingScale').mockImplementation(
        signal({
          scaleType: ScaleType.NoScale,
        } as Scale)
      );
      const result = tool.isActive();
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
        tool.onMouseUp({ e: event });

        expect(ObjectUtils.generateGuid).not.toHaveBeenCalled();
        expect(objectFactory.buildCircle).not.toHaveBeenCalled();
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
        jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress').mockReturnValue({
          annotationGroupType: AnnotationGroupType.manualCountTakeoff,
          takeoffId: 'test_takeoffId',
        } as TakeoffInProgress);

        tool.onMouseUp({ e: event });

        const options = getBuildCircleOptions();

        expect(options).toEqual(
          expect.objectContaining({
            groupId: 'newTestGuid',
            counted: true,
            takeoffId: 'test_takeoffId',
            groupType: AnnotationGroupType.manualCountTakeoff,
            ordinal: 1,
            decorationText: null,
          })
        );

        const addedPoint = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls[0][0];

        expect(addedPoint).toEqual(
          expect.objectContaining({
            groupType: AnnotationGroupType.manualCountTakeoff,
            type: 'circle',
            left: 2,
            top: 3,
            groupId: 'newTestGuid',
            ordinal: 1,
            counted: true,
            takeoffId: 'test_takeoffId',
            decorationText: null,

            selectable: false,
          })
        );

        expect(PolarUtils.getPointerOrPolarCoords).not.toHaveBeenCalled();
        expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalled();
      });

      it('should build circles', () => {
        tool.onMouseUp({ e: event });

        const options = getBuildCircleOptions();

        expect(options).toEqual(
          expect.objectContaining({
            groupId: 'newTestGuid',
            counted: true,
            groupType: AnnotationGroupType.manualCountTakeoff,
            takeoffId: null,
            ordinal: 1,
            decorationText: null,
          })
        );

        const addedPoint = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls[0][0];

        expect(addedPoint).toEqual(
          expect.objectContaining({
            counted: true,
            decorationText: null,
            groupId: 'newTestGuid',
            groupType: AnnotationGroupType.manualCountTakeoff,
            takeoffId: null,

            left: 2,
            ordinal: 1,
            selectable: false,
            top: 3,
            type: 'circle',
          })
        );

        expect(PolarUtils.getPointerOrPolarCoords).not.toHaveBeenCalled();
        expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalled();
        expect(objectFactory.buildCircle).toHaveBeenCalledWith(options, 2, 3);
        expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(addedPoint);
        expect(ActiveCanvas.canvas.add).toHaveBeenCalled();
        expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledWith([addedPoint]);
        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      });

      it('should build polar mode circles if polar count is enabled', () => {
        tool.onMouseUp({ e: event });
        tool.onMouseUp({ e: event });
        tool.onMouseUp({ e: event });

        const options = getBuildCircleOptions();

        expect(options).toEqual(
          expect.objectContaining({
            groupId: 'newTestGuid',
            counted: true,
            groupType: AnnotationGroupType.manualCountTakeoff,
            takeoffId: null,
            ordinal: 3,
            decorationText: null,
            pointText: null,
          })
        );

        const addedObjects = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls.map((call) => call[0]);
        const firstPoint = addedObjects[0];
        const secondPoint = addedObjects[1];
        const thirdPoint = addedObjects[2];

        expect(firstPoint).toEqual(
          expect.objectContaining({
            groupType: AnnotationGroupType.manualCountTakeoff,
            takeoffId: null,
            type: 'circle',
            left: 2,
            top: 3,
            groupId: 'newTestGuid',
            ordinal: 1,
            counted: true,
            decorationText: null,
            selectable: false,
          })
        );
        expect(secondPoint).toEqual(
          expect.objectContaining({
            groupType: AnnotationGroupType.manualCountTakeoff,
            takeoffId: null,
            type: 'circle',
            left: 12,
            top: 13,
            groupId: 'newTestGuid',
            ordinal: 2,
            counted: true,
            decorationText: null,
            selectable: false,
          })
        );
        expect(thirdPoint).toEqual(
          expect.objectContaining({
            groupType: AnnotationGroupType.manualCountTakeoff,
            takeoffId: null,
            type: 'circle',
            left: 12,
            top: 13,
            groupId: 'newTestGuid',
            ordinal: 3,
            counted: true,
            decorationText: null,

            selectable: false,
          })
        );

        expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledTimes(1);
        expect(PolarUtils.getPointerOrPolarCoords).toHaveBeenCalledTimes(2);
      });

      it('should not build polar mode circles if polar count is disabled', () => {
        PolarUtils.polarCountEnabled = false;
        jest.spyOn(PolarUtils, 'getPointerOrPolarCoords').mockClear();

        tool.onMouseUp({ e: event });
        tool.onMouseUp({ e: event });
        tool.onMouseUp({ e: event });

        expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledTimes(3);
        expect(PolarUtils.getPointerOrPolarCoords).not.toHaveBeenCalled();
      });

      it('should build circle with addToGroupId', () => {
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
          .mockImplementation(
            signal({ name: AnnotationGroupType.manualCountTakeoff, addToGroupId: 'defined-groupId' })
          );

        tool.onMouseUp({ e: event });

        const options = getBuildCircleOptions();

        expect(options).toEqual(
          expect.objectContaining({
            groupId: 'defined-groupId',
            counted: true,
            groupType: AnnotationGroupType.manualCountTakeoff,
            takeoffId: undefined,
            ordinal: 1 + 1, // add to run
            decorationText: null,
            pointText: '',
          })
        );

        const addedPoint = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls[0][0];

        expect(addedPoint).toEqual(
          expect.objectContaining({
            counted: true,
            decorationText: null,
            groupId: 'defined-groupId',
            groupType: AnnotationGroupType.manualCountTakeoff,
            takeoffId: undefined,
            left: 12,
            ordinal: 1 + 1, // add to run
            selectable: false,
            top: 13,
            type: 'circle',
          })
        );
      });

      it('should build addition circle', () => {
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
          .mockImplementation(
            signal({ name: AnnotationGroupType.manualCountTakeoff, addToGroupId: 'existing-group-id' })
          );
        Object.assign(spyResults.Selector.getObjectGroup[spyResults.Selector.getObjectGroup.length - 1], {
          baseFill: 'lastPoint.baseFill',
          baseStroke: 'lastPoint.baseStroke',
          baseVertexStroke: 'lastPoint.baseVertexStroke',
          circleStyle: 'lastPoint.circleStyle',
          customDescription: 'lastPoint.customDescription',
          description: 'lastPoint.description',
          fill: 'lastPoint.fill',
          id: 'last-circle-id',
          layerId: 'lastPoint.layerId',
          left: 112,
          locked: true,
          multiPageId: 'lastPoint.multiPageId',
          opacity: 0.4,
          ordinal: 1,
          pointText: 'lastPoint.pointText',
          pointTextBackground: 'lastPoint.pointTextBackground',
          pointTextColor: 'lastPoint.pointTextColor',
          radius: 2,
          stroke: 'lastPoint.stroke',
          strokeWidth: 3,
          styleId: 'lastPoint.styleId',
          symbolPointId: 'lastPoint.symbolPointId',
          takeoffId: 'lastPoint.takeoffId',
          top: 113,
          vertexStroke: 'lastPoint.stroke',
        });

        tool.onMouseUp({ e: event });

        const points = jest.spyOn(fabricAnnotationUtils, 'setCurrentAnnotationGroup').mock.calls[0][0];

        expect(points.length).toEqual(2);
        expect(points[0]).toBe(spyResults.Selector.getObjectGroup[0]);
        expect(points[1]).toEqual(
          expect.objectContaining({
            baseFill: 'lastPoint.baseFill',
            baseStroke: 'lastPoint.baseStroke',
            baseVertexStroke: 'lastPoint.baseVertexStroke',
            circleStyle: 'lastPoint.circleStyle',
            counted: true,
            customDescription: 'lastPoint.customDescription',
            description: 'lastPoint.description',
            fill: 'lastPoint.fill',
            groupId: 'existing-group-id',
            groupType: AnnotationGroupType.manualCountTakeoff,
            id: 'circle-id-0',
            layerId: 'lastPoint.layerId',
            left: 12,
            multiPageId: 'lastPoint.multiPageId',
            opacity: 0.4,
            ordinal: 2,
            locked: true,
            pointText: 'lastPoint.pointText',
            pointTextBackground: 'lastPoint.pointTextBackground',
            pointTextColor: 'lastPoint.pointTextColor',
            radius: 2,
            selectable: false,
            stroke: 'lastPoint.stroke',
            strokeWidth: 3,
            styleId: 'lastPoint.styleId',
            symbolPointId: 'lastPoint.symbolPointId',
            takeoffId: 'lastPoint.takeoffId',
            top: 13,
            type: 'circle',
            vertexStroke: 'lastPoint.stroke',
          })
        );
      });

      it('should add point text decoration, if active point text is defined and tool is NOT addition', () => {
        const pointText = 'sample text';
        jest.spyOn(annotationStylesApi, 'activeStyle').mockImplementation(signal({ pointText } as Style));

        tool.onMouseUp({ e: event });

        const addedCircle: any = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls[0][0];

        expect(addedCircle.pointText).toEqual(pointText);

        const decorationAttachArgs = jest.spyOn(decoration, 'attach').mock.lastCall;

        expect(decorationAttachArgs[0]).toEqual(addedCircle);
        expect(decoration.attach).toHaveBeenCalledWith(
          addedCircle,
          expect.objectContaining({
            specialType: 'textDecoration',
            text: pointText,
          }),
          true
        );
        expect(decorationAttachArgs[2]).toEqual(true);

        expect(addedCircle.showDecorations).toHaveBeenCalledWith(true);
      });

      it('should NOT add point text decoration, if active point text is NOT defined and tool is NOT addition', () => {
        const pointText = null;
        jest.spyOn(annotationStylesApi, 'activeStyle').mockImplementation(signal({ pointText } as Style));

        tool.onMouseUp({ e: event });

        const addedCircle: any = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls[0][0];

        expect(addedCircle.pointText).toEqual(pointText);

        expect(decoration.attach).not.toHaveBeenCalled();
        expect(addedCircle.showDecorations).not.toHaveBeenCalled();
      });

      it('should NOT add point text decoration, if active point text is defined BUT tool is addition and previous point does not have text', () => {
        jest.spyOn(annotationStylesApi, 'activeStyle').mockImplementation(signal({ pointText: 'something' } as Style));
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
          .mockImplementation(
            signal({ name: AnnotationGroupType.manualCountTakeoff, addToGroupId: 'existing-group-id' })
          );
        spyResults.Selector.getObjectGroup[spyResults.Selector.getObjectGroup.length - 1].pointText = undefined;

        tool.onMouseUp({ e: event });

        const addedCircle: any = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls[0][0];

        expect(addedCircle.pointText).toEqual('');

        expect(decoration.attach).not.toHaveBeenCalled();
        expect(addedCircle.showDecorations).not.toHaveBeenCalled();
      });

      it('should set workspaceId', () => {
        jest.spyOn(workspaceUtil, 'getDetailScale').mockReturnValue({ workspaceId: 'workspaceId' });
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
          .mockImplementation(
            signal({ name: AnnotationGroupType.manualCountTakeoff, addToGroupId: 'existing-group-id' })
          );

        tool.onMouseUp({ e: event });

        const addedCircle = jest.spyOn(ActiveCanvas.canvas, 'add').mock
          .calls[0][0] as FabricManualCountTakeoffAnnotation;

        expect(addedCircle.workspaceId).toEqual('workspaceId');
      });

      it('should build multi-page circle on continuedRun', () => {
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
          groupType: AnnotationGroupType.manualCountTakeoff,
          drawingCounts: mockDrawingCounts,
        };

        jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(mockRunInfo));

        tool.onMouseUp({ e: event });

        const circleOptions = getBuildCircleOptions();

        expect(circleOptions).toEqual({
          groupId: 'newTestGuid',
          groupType: AnnotationGroupType.manualCountTakeoff,
          layerId: mockRunInfo.additionOptions.layerId,
          styleId: mockRunInfo.additionOptions.styleId,
          baseFill: mockRunInfo.additionOptions.baseFill,
          baseStroke: mockRunInfo.additionOptions.baseStroke,
          baseVertexStroke: mockRunInfo.additionOptions.baseVertexStroke,
          strokeWidth: mockRunInfo.additionOptions.strokeWidth,
          ordinal: 1,
          counted: true,
          detailScaleMultiplier: null,
          workspaceId: '',
          elevation: 0,
          opacity: mockRunInfo.additionOptions.opacity,
          multiPageId: mockRunInfo.multiPageId,
          description: mockRunInfo.additionOptions.description,
          takeoffId: mockRunInfo.additionOptions.takeoffId,
        });

        const addedCircle: any = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls[0][0];

        expect(addedCircle.multiDrawingLink).toEqual({
          linkRevisionId: mockRunInfo.revisionId,
          linkDrawingName: mockRunInfo.drawingName,
          linkPointId: mockRunInfo.linkPointId,
          linkGroupId: mockRunInfo.groupId,
          thisRevisionId: sharedGraphicalTakeoffFacade.loadedDrawingId(),
          thisDrawingName: sharedGraphicalTakeoffFacade.loadedDrawingName(),
          allCounts: mockRunInfo.drawingCounts,
        });

        expect(addedCircle.multiPageId).toEqual(mockRunInfo.multiPageId);
      });
    });

    it('should do nothing when panMode is active', () => {
      event = new MouseEvent('test', { button: 2 });
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);
      jest.spyOn(ObjectUtils, 'generateGuid').mockClear();
      tool.onMouseUp({ e: event });

      expect(ObjectUtils.generateGuid).not.toHaveBeenCalled();
    });
  });

  describe('onKeyDown', () => {
    beforeEach(() => {
      jest.spyOn(tool, 'endRun');
    });

    it('should end run if key is enter', () => {
      tool.onKeyDown({ which: Constants.KEY_CODES.Enter });
      expect(tool.endRun).toHaveBeenCalledWith({});
    });

    it('should do nothing for other keys', () => {
      tool.onKeyDown({ which: 'unknown' });
      expect(tool.endRun).not.toHaveBeenCalled();
    });
  });

  describe('endRun', () => {
    it('should not call saveObjects if these are not set', () => {
      tool.endRun();

      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
    });

    it('should save a valid run', () => {
      tool.onMouseUp({ e: new MouseEvent('upTest') });
      tool.onMouseUp({ e: new MouseEvent('upTest') });
      tool.endRun({});

      const saveCall = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls[0];
      const savedObjects = saveCall[0];
      const saveOptions = saveCall[1];

      expect(savedObjects.length).toBeGreaterThanOrEqual(2);
      savedObjects.forEach((obj, idx) => {
        expect(obj.groupId).toBe('newTestGuid');
        expect(obj.groupType).toBe(AnnotationGroupType.manualCountTakeoff);
        expect(obj.type).toBe('circle');
        expect(obj.ordinal).toBe(idx + 1);
      });
      expect(saveOptions).toEqual(
        expect.objectContaining({
          isNew: true,
          notify: true,
          context: null,
          runEnded: true,
          actionType: ActionType.createGroup,
        })
      );

      expect(utilities.moveObjectsToMainCanvas).toHaveBeenCalledBefore(
        annotationSaveProcessor.saveAnnotationObjects as jest.Mock
      );
    });

    describe('if continuing run', () => {
      it('if run is not continued, it should save annotations with the "multiDrawingLink" property', () => {
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
          .mockImplementation(signal({ name: AnnotationGroupType.manualCountTakeoff, addToGroupId: undefined }));
        jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(undefined));
        (annotationQuantityProcessor.getIndividualGroupQuantities as jest.Mock).mockReturnValue({
          countedLength: 0,
          countedCount: 2,
          countedSegments: 0,
        } as Quantities);

        const continueRun = true;
        tool.onMouseUp({ e: new MouseEvent('test') });

        (objectFactory.buildCircle as jest.Mock).mockClear().mockImplementation((options, left, top) => {
          return Object.assign(
            {
              left,
              top,
              showDecorations: jest.fn().mockName('fabric.Object.showDecorations'),
              updateDecorations: jest.fn().mockName('fabric.Object.updateDecorations'),
            },
            options,
            {
              baseFill: 'lastPoint.baseFill',
              baseStroke: 'lastPoint.baseStroke',
              baseVertexStroke: 'lastPoint.baseVertexStroke',
              circleStyle: 'lastPoint.circleStyle',
              customDescription: 'lastPoint.customDescription',
              description: 'lastPoint.description',
              fill: 'lastPoint.fill',
              id: 'last-circle-id',
              layerId: 'lastPoint.layerId',
              left: 112,
              multiPageId: 'lastPoint.multiPageId',
              opacity: 0.4,
              ordinal: 1,
              pointText: 'lastPoint.pointText',
              pointTextBackground: 'lastPoint.pointTextBackground',
              pointTextColor: 'lastPoint.pointTextColor',
              radius: 2,
              stroke: 'lastPoint.stroke',
              strokeWidth: 3,
              styleId: 'lastPoint.styleId',
              symbolPointId: 'lastPoint.symbolPointId',
              takeoffId: 'lastPoint.takeoffId',
              top: 113,
              vertexStroke: 'lastPoint.stroke',
            }
          );
        });

        tool.onMouseUp({ e: new MouseEvent('test') });

        tool.endRun({ continueRun: continueRun });

        const allCounts = [
          {
            count: 2,
            drawingName: sharedGraphicalTakeoffFacade.loadedDrawingName(),
            groupId: 'newTestGuid',
            length: 0,
            linkPointId: 'last-circle-id',
            revisionId: sharedGraphicalTakeoffFacade.loadedDrawingId(),
            segment: 0,
          },
        ];

        const expectedRunInfo: MultiPageRunInfo = {
          isNew: true,
          additionOptions: {
            baseFill: 'lastPoint.baseFill',
            baseStroke: 'lastPoint.baseStroke',
            baseVertexStroke: 'lastPoint.baseVertexStroke',
            circleStyle: 'lastPoint.circleStyle' as CircleStyle,
            customDescription: 'lastPoint.customDescription',
            description: 'lastPoint.description',
            fill: 'lastPoint.fill',
            layerId: 'lastPoint.layerId',
            opacity: 0.4,
            ordinal: 1,
            pointText: 'lastPoint.pointText',
            pointTextBackground: 'lastPoint.pointTextBackground',
            pointTextColor: 'lastPoint.pointTextColor',
            radius: 2,
            stroke: 'lastPoint.stroke',
            strokeWidth: 3,
            styleId: 'lastPoint.styleId',
            symbolPointId: 'lastPoint.symbolPointId',
            takeoffId: 'lastPoint.takeoffId',
            vertexStroke: 'lastPoint.stroke',
          },
          drawingCounts: allCounts,
          drawingName: sharedGraphicalTakeoffFacade.loadedDrawingName(),
          groupId: 'newTestGuid',
          groupType: AnnotationGroupType.manualCountTakeoff,
          linkPointId: 'last-circle-id',
          revisionId: sharedGraphicalTakeoffFacade.loadedDrawingId(),
          multiPageId: 'lastPoint.multiPageId',
        };
        expect(sharedGraphicalTakeoffFacade.setMultiPageRunInfo).toHaveBeenCalledWith({
          ...expectedRunInfo,
          additionOptions: expect.objectContaining(expectedRunInfo.additionOptions),
        });

        expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
        const saveObjectsArgs = jest.spyOn(annotationSaveProcessor, 'saveAnnotationObjects').mock.lastCall;
        const saveObjects = saveObjectsArgs[0];
        const lastCircle: any = saveObjects[1];

        expect(lastCircle.multiDrawingLink).toEqual({
          linkRevisionId: 'PENDING',
          linkDrawingName: 'PENDING',
          linkPointId: 'PENDING',
          linkGroupId: 'PENDING',
          thisRevisionId: sharedGraphicalTakeoffFacade.loadedDrawingId(),
          thisDrawingName: sharedGraphicalTakeoffFacade.loadedDrawingName(),
          allCounts: allCounts,
        });

        expect(lastCircle.baseFill).toEqual('lastPoint.baseFill');
        expect(lastCircle.baseStroke).toEqual('lastPoint.baseStroke');
        expect(lastCircle.baseVertexStroke).toEqual('lastPoint.baseVertexStroke');
        expect(lastCircle.opacity).toEqual(0.4);
        expect(lastCircle.strokeWidth).toEqual(3);
        expect(lastCircle.counted).toEqual(true);
        expect(lastCircle.description).toEqual('lastPoint.description');
        expect(lastCircle.layerId).toEqual('lastPoint.layerId');
        expect(lastCircle.styleId).toEqual('lastPoint.styleId');
        expect(lastCircle.groupType).toEqual(AnnotationGroupType.manualCountTakeoff);

        const options = saveObjectsArgs[1];
        expect(options).toEqual({
          isNew: true,
          notify: true,
          context: null,
          runEnded: !continueRun,
          actionType: ActionType.createGroup,
        });

        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      });

      it('if run is continued, it should add all counts to previous drawing counts', () => {
        const previousDrawingCounts = [
          {
            count: 5,
            drawingName: 'previous-drawingName',
            groupId: 'previousTestGuid',
            length: 0,
            linkPointId: 'previous-circle-id-0',
            revisionId: 'previous-revisionId',
            segment: 0,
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
            strokeWidth: 1,
            opacity: 1,
            description: 'description',
            takeoffId: '',
          },
          drawingCounts: previousDrawingCounts,
          groupId: 'test-group-id',
          groupType: AnnotationGroupType.manualCountTakeoff,
          multiPageId: 'test-multi-page-id',
        };

        jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(mockRunInfo));
        const expectedQuantities = {
          countedLength: 0,
          countedCount: 2,
          countedSegments: 0,
        } as any;
        (annotationQuantityProcessor.getIndividualGroupQuantities as jest.Mock).mockReturnValue(expectedQuantities);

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

        expect(runInfo.drawingCounts[1].length).toEqual(expectedQuantities.countedLength);
        expect(runInfo.drawingCounts[1].count).toEqual(expectedQuantities.countedCount);
        expect(runInfo.drawingCounts[1].segment).toEqual(expectedQuantities.countedSegments);

        expect(runInfo.drawingCounts[2].length).toEqual(expectedQuantities.countedLength);
        expect(runInfo.drawingCounts[2].count).toEqual(expectedQuantities.countedCount);
        expect(runInfo.drawingCounts[2].segment).toEqual(expectedQuantities.countedSegments);

        expect(runInfo.additionOptions.baseFill).toEqual('baseFill');
        expect(runInfo.additionOptions.baseStroke).toEqual('baseStroke');
        expect(runInfo.additionOptions.baseVertexStroke).toEqual('baseVertexStroke');
        expect(runInfo.additionOptions.strokeWidth).toEqual(1);
        expect(runInfo.additionOptions.opacity).toEqual(1);
        expect(runInfo.additionOptions.layerId).toEqual('layerId');
        expect(runInfo.additionOptions.styleId).toEqual('styleId');
        expect(runInfo.linkPointId).toEqual('circle-id-1');
        expect(runInfo.isNew).toEqual(false);
        expect(runInfo.additionOptions.description).toEqual('description');
        expect(runInfo.multiPageId).toEqual('test-multi-page-id');
        expect(runInfo.groupType).toEqual(AnnotationGroupType.manualCountTakeoff);
        expect(runInfo.drawingCounts).toEqual([
          previousDrawingCounts[0],
          {
            count: 2,
            drawingName: 'loadedDrawingName',
            groupId: 'newTestGuid',
            length: 0,
            linkPointId: 'circle-id-0',
            revisionId: 'loadedDrawingId',
            segment: 0,
          },
          {
            count: 2,
            drawingName: 'loadedDrawingName',
            groupId: 'newTestGuid',
            length: 0,
            linkPointId: 'circle-id-1',
            revisionId: 'loadedDrawingId',
            segment: 0,
          },
        ]);

        expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
        const saveObjectsArgs = jest.spyOn(annotationSaveProcessor, 'saveAnnotationObjects').mock.lastCall;
        const saveObjects = saveObjectsArgs[0];

        const firstCircle = saveObjects[0] as any;
        const lastCircle = saveObjects[1] as any;

        expect(firstCircle.multiDrawingLink.allCounts.length).toEqual(3);

        expect(firstCircle.multiDrawingLink.allCounts[0].length).toEqual(previousDrawingCounts[0].length);
        expect(firstCircle.multiDrawingLink.allCounts[0].count).toEqual(previousDrawingCounts[0].count);
        expect(firstCircle.multiDrawingLink.allCounts[0].segment).toEqual(previousDrawingCounts[0].segment);

        expect(firstCircle.multiDrawingLink.allCounts[1].length).toEqual(expectedQuantities.countedLength);
        expect(firstCircle.multiDrawingLink.allCounts[1].count).toEqual(expectedQuantities.countedCount);
        expect(firstCircle.multiDrawingLink.allCounts[1].segment).toEqual(expectedQuantities.countedSegments);

        expect(firstCircle.multiDrawingLink.allCounts[2].length).toEqual(expectedQuantities.countedLength);
        expect(firstCircle.multiDrawingLink.allCounts[2].count).toEqual(expectedQuantities.countedCount);
        expect(firstCircle.multiDrawingLink.allCounts[2].segment).toEqual(expectedQuantities.countedSegments);

        expect(firstCircle.baseFill).toEqual('baseFill');
        expect(firstCircle.baseStroke).toEqual('baseStroke');
        expect(firstCircle.baseVertexStroke).toEqual('baseVertexStroke');
        expect(firstCircle.opacity).toEqual(1);
        expect(firstCircle.strokeWidth).toEqual(1);
        expect(firstCircle.counted).toEqual(true);
        expect(firstCircle.description).toEqual('description');
        expect(firstCircle.layerId).toEqual('layerId');
        expect(firstCircle.styleId).toEqual('styleId');
        expect(firstCircle.groupType).toEqual(AnnotationGroupType.manualCountTakeoff);

        expect(lastCircle.multiDrawingLink.allCounts.length).toEqual(3);

        expect(lastCircle.multiDrawingLink.allCounts[0].length).toEqual(previousDrawingCounts[0].length);
        expect(lastCircle.multiDrawingLink.allCounts[0].count).toEqual(previousDrawingCounts[0].count);
        expect(lastCircle.multiDrawingLink.allCounts[0].segment).toEqual(previousDrawingCounts[0].segment);

        expect(lastCircle.multiDrawingLink.allCounts[1].length).toEqual(expectedQuantities.countedLength);
        expect(lastCircle.multiDrawingLink.allCounts[1].count).toEqual(expectedQuantities.countedCount);
        expect(lastCircle.multiDrawingLink.allCounts[1].segment).toEqual(expectedQuantities.countedSegments);

        expect(lastCircle.multiDrawingLink.allCounts[2].length).toEqual(expectedQuantities.countedLength);
        expect(lastCircle.multiDrawingLink.allCounts[2].count).toEqual(expectedQuantities.countedCount);
        expect(lastCircle.multiDrawingLink.allCounts[2].segment).toEqual(expectedQuantities.countedSegments);

        expect(lastCircle.baseFill).toEqual('baseFill');
        expect(lastCircle.baseStroke).toEqual('baseStroke');
        expect(lastCircle.baseVertexStroke).toEqual('baseVertexStroke');
        expect(lastCircle.opacity).toEqual(1);
        expect(lastCircle.strokeWidth).toEqual(1);
        expect(lastCircle.counted).toEqual(true);
        expect(lastCircle.description).toEqual('description');
        expect(lastCircle.layerId).toEqual('layerId');
        expect(lastCircle.styleId).toEqual('styleId');
        expect(lastCircle.groupType).toEqual(AnnotationGroupType.manualCountTakeoff);
      });

      it('should not set pending links if last point has a multiDrawingLink defined', () => {
        const previousDrawingCounts = [
          {
            count: 5,
            drawingName: 'previous-drawingName',
            groupId: 'previousTestGuid',
            length: 0,
            linkPointId: 'previous-circle-id-0',
            revisionId: 'previous-revisionId',
            segment: 0,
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
            strokeWidth: 1,
            opacity: 1,
            description: 'description',
            takeoffId: '',
          },
          drawingCounts: previousDrawingCounts,
          groupId: 'test-group-id',
          groupType: AnnotationGroupType.manualCountTakeoff,
          multiPageId: 'test-multi-page-id',
        };

        jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(mockRunInfo));
        const expectedQuantities = {
          countedLength: 0,
          countedCount: 2,
          countedSegments: 0,
        } as any;
        (annotationQuantityProcessor.getIndividualGroupQuantities as jest.Mock).mockReturnValue(expectedQuantities);

        tool.onMouseUp({ e: new MouseEvent('test') });

        tool.endRun({ continueRun: true });

        const runInfo = (sharedGraphicalTakeoffFacade.setMultiPageRunInfo as jest.Mock).mock
          .lastCall[0] as MultiPageRunInfo;

        expect(runInfo).not.toBeNull();
        expect(runInfo.drawingCounts.length).toEqual(3);

        expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalled();
        const saveObjectsArgs = jest.spyOn(annotationSaveProcessor, 'saveAnnotationObjects').mock.lastCall;
        const saveObjects = saveObjectsArgs[0];

        const lastCircle = saveObjects[0] as any;

        expect(lastCircle.multiDrawingLink.linkRevisionId).toEqual('revisionId');
        expect(lastCircle.multiDrawingLink.linkDrawingName).toEqual('drawingName');
        expect(lastCircle.multiDrawingLink.linkGroupId).toEqual('test-group-id');
        expect(lastCircle.multiDrawingLink.linkPointId).toEqual('linkPointId');
      });

      it('should remember multi page is new if it is not addition or continued', () => {
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
          .mockImplementation(signal({ name: AnnotationGroupType.manualCountTakeoff, addToGroupId: undefined }));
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
          .mockImplementation(
            signal({ name: AnnotationGroupType.manualCountTakeoff, addToGroupId: 'existing-group-id' })
          );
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
          .mockImplementation(signal({ name: AnnotationGroupType.manualCountTakeoff, addToGroupId: undefined }));
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo')
          .mockImplementation(
            signal({ groupType: AnnotationGroupType.manualCountTakeoff, isNew: true } as MultiPageRunInfo)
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
          .mockImplementation(signal({ name: AnnotationGroupType.manualCountTakeoff, addToGroupId: undefined }));
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo')
          .mockImplementation(
            signal({ groupType: AnnotationGroupType.manualCountTakeoff, isNew: false } as MultiPageRunInfo)
          );

        tool.onMouseUp({ e: new MouseEvent('test') });
        tool.onMouseUp({ e: new MouseEvent('test') });
        tool.endRun({ continueRun: true });

        const runInfo = (sharedGraphicalTakeoffFacade.setMultiPageRunInfo as jest.Mock).mock
          .lastCall[0] as MultiPageRunInfo;
        expect(runInfo).toBeDefined();
        expect(runInfo.isNew).toBe(false);
      });

      it('should add distinct AllCounts on drawingCount from first circle on "Add To Run" for multi page annotations', () => {
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
          .mockImplementation(
            signal({ name: AnnotationGroupType.manualCountTakeoff, addToGroupId: 'existing-group-id' })
          );
        jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(undefined));

        const existFirstCircle = spyResults.Selector.getObjectGroup[0];
        const existingFirstCircleAllCounts = [
          {
            revisionId: 'drawing_A-Id',
            linkPointId: 'drawing_B-link-point-Id',
            groupId: 'drawing_A-group-Id',
            drawingName: 'Drawing_A',
            length: 0,
            count: 2,
            segment: 0,
          },
          {
            revisionId: 'drawing_B-Id',
            linkPointId: 'drawing_A-link-point-Id',
            groupId: 'drawing_B-group-Id',
            drawingName: 'Drawing_B',
            length: 0,
            count: 3,
            segment: 0,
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

        tool.onMouseUp({ e: new MouseEvent('test') });
        tool.endRun({ continueRun: true });

        const runInfo = (sharedGraphicalTakeoffFacade.setMultiPageRunInfo as jest.Mock).mock
          .lastCall[0] as MultiPageRunInfo;
        expect(runInfo).not.toBeNull();
        expect(runInfo.drawingCounts.length).toEqual(3);
        expect(runInfo.drawingCounts.includes(existingFirstCircleAllCounts[0])).toEqual(true);
        expect(runInfo.drawingCounts.includes(existingFirstCircleAllCounts[1])).toEqual(true);
      });
    });

    describe('cancelRun', () => {
      let event: MouseEvent;
      beforeEach(() => {
        event = new MouseEvent('test');
        (ObjectUtils.destroy as jest.Mock).mockClear();
      });

      it('should destroy the canvas objects', () => {
        tool.onMouseUp({ e: event });
        tool.onMouseUp({ e: event });
        tool.onMouseUp({ e: event });

        tool.cancelRun({});

        expect(ObjectUtils.destroy).toHaveBeenCalledTimes(3);
      });

      [true, false].forEach((external) => {
        it('should invoke cancelRunCallBack', () => {
          tool.onMouseUp({ e: event });

          (ActiveCanvas.canvas.requestRenderAll as jest.Mock).mockClear();

          const result = tool.cancelRun({ isExternal: external });

          expect(ObjectUtils.destroy).toHaveBeenCalledTimes(1);

          expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);

          expect(result).toEqual({
            isExternal: external,
            groupId: 'newTestGuid',
          });

          expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
        });
      });

      it('should do nothing for existing points on addition', () => {
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
          .mockImplementation(
            signal({ name: AnnotationGroupType.manualCountTakeoff, addToGroupId: 'existing-group-id' })
          );

        // should have 2 point for saving, 1 from addition and 1 from the mouse:up event
        tool.onMouseUp({ e: event });

        tool.cancelRun({});

        expect(ObjectUtils.destroy).toHaveBeenCalledTimes(1);
      });
    });

    describe('undoInRun', () => {
      let event: MouseEvent;
      beforeEach(() => {
        jest.clearAllMocks();
        event = new MouseEvent('test', { button: 0 });
      });

      it('should handle reverting the last point', () => {
        (ActiveCanvas.canvas.requestRenderAll as jest.Mock).mockClear();

        tool.undoInRun();

        expect(ActiveCanvas.canvas.remove).not.toHaveBeenCalled();
        expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
        expect(ObjectUtils.destroy).not.toHaveBeenCalled();
        expect(fabricAnnotationUtils.setCurrentAnnotationGroup).not.toHaveBeenCalled();
      });

      it('should remove the point from canvas', () => {
        tool.onMouseUp({ e: event });
        tool.onMouseUp({ e: event });

        ActiveCanvas.canvas.requestRenderAll = jest.fn().mockClear();

        (fabricAnnotationUtils.setCurrentAnnotationGroup as jest.Mock).mockClear();
        tool.undoInRun();

        expect(ActiveCanvas.canvas.remove).toHaveBeenCalledTimes(1);
        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);
        expect(ObjectUtils.destroy).toHaveBeenCalledTimes(1);

        const addedObjects = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls.map((call) => call[0]);
        expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledWith([addedObjects[0]]);
      });

      it('should not cancel if last added point is reverted while not adding to run', () => {
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
          .mockImplementation(signal({ name: AnnotationGroupType.manualCountTakeoff, addToGroupId: undefined }));
        tool.onMouseUp({ e: event });

        tool.undoInRun();

        expect(ActiveCanvas.canvas.fire).not.toHaveBeenCalled();
      });

      it('should cancel if last added point is reverted while adding to run', () => {
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
          .mockImplementation(
            signal({ name: AnnotationGroupType.manualCountTakeoff, addToGroupId: 'existing-group-id' })
          );

        tool.undoInRun();

        expect(ActiveCanvas.canvas.fire).toHaveBeenCalled();
      });
    });
  });
});
