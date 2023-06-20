import {
  CANVAS_CALLBACK_NAME,
  CANVAS_OBJECT_GROUP_TYPE,
  MultiPageRunInfo,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { AnnotationGroupType, CircleStyle, DrawingCount } from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationQuantityProcessor,
  AnnotationsConstants,
  ObjectUtils,
} from '@hcworkspace/shared/estimating/annotations/util';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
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
  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let dataSerializer: DataSerializer;
  let objectFactory: ObjectFactory;
  let utilities: Utilities;
  let pointGroupTool: PointGroupTool;
  let decoration: Decoration;

  let spyResults: any;

  beforeEach(() => {
    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor);
    spyOnAllFunctions(annotationQuantityProcessor);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);
    spyOn(Decoration, 'drawText').and.callFake((text: string, options) =>
      Object.assign({ specialType: 'textDecoration', text: text, set: jasmine.createSpy('decoration.set') }, options)
    );

    pointGroupTool = new PointGroupTool(
      annotationQuantityProcessor,
      dataSerializer,
      decoration,
      objectFactory,
      utilities
    );

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    pointGroupTool.initialize(ActiveCanvas.canvas);

    ActiveTool.setDefaultTool();
    ActiveMode.mode.name = MODES.select;
    ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.pointGroup;
    ActiveMode.isPanning = false;

    spyResults = {
      Selector: {
        getObjectGroup: [AnnotationsHelper.generateAnnotationObjects_circles(1, { multiPageId: 'multiPageId' })[0]],
      },
    };

    (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.returnValue({ x: 2, y: 3 });

    CallbackInvoker.invoke = () => {};
    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeCancelRunCallback');

    (dataSerializer.serializeAllObjects as jasmine.Spy).and.callFake(() => [{ id: 'serialized_object_Id' }]);
    (annotationQuantityProcessor.getQuantities as jasmine.Spy).and.returnValue({});

    let i = 0;
    (objectFactory.buildCircle as jasmine.Spy).and.callFake((options, left, top) =>
      Object.assign(
        {
          type: 'circle',
          id: 'circle-id-' + i++,
          left,
          top,
          showDecorations: jasmine.createSpy('fabric.Object.showDecorations'),
          updateDecorations: jasmine.createSpy('fabric.Object.updateDecorations'),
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
    spyOn(ObjectUtils, 'generateGuid').and.returnValue('newTestGuid');
    spyOn(ObjectUtils, 'destroy');

    spyOn(PolarUtils, 'getPointerOrPolarCoords').and.callFake(() => ({ x: 12, y: 13 }));

    spyOn(Selector, 'getObjectGroup').and.callFake(() => spyResults.Selector.getObjectGroup);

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
    return (objectFactory.buildCircle as jasmine.Spy).calls.mostRecent().args[0];
  }

  describe('isActive', () => {
    it('should return true if active tool is points group and drawing has valid scale', () => {
      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.pointGroup;
      spyOn(Config, 'isValidScale').and.returnValue(true);
      const result = pointGroupTool.isActive();
      expect(result).toBe(true);
    });

    it('should return true if active tool is point group and AnnotationTool active method is `cancelRun`', () => {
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
        expect(objectFactory.buildCircle).toHaveBeenCalledWith(options, 2, 3);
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

      it('should build addition circle', () => {
        ActiveTool.tool.isAddition = true;
        Object.assign(spyResults.Selector.getObjectGroup[spyResults.Selector.getObjectGroup.length - 1], {
          baseFill: 'lastPoint.baseFill',
          baseStroke: 'lastPoint.baseStroke',
          baseVertexStroke: 'lastPoint.baseVertexStroke',
          circleStyle: 'lastPoint.circleStyle',
          customDescription: 'lastPoint.customDescription',
          description: 'lastPoint.description',
          fill: 'lastPoint.fill',
          id: 'last-circle-id',
          jobId: 'lastPoint.jobId',
          jobName: 'lastPoint.jobName',
          layerId: 'lastPoint.layerId',
          left: 112,
          locked: true,
          multiPageId: 'lastPoint.multiPageId',
          opacity: 0.4,
          ordinal: 1,
          pointText: 'lastPoint.pointText',
          radius: 2,
          stroke: 'lastPoint.stroke',
          strokeWidth: 3,
          styleId: 'lastPoint.styleId',
          symbolPointId: 'lastPoint.symbolPointId',
          takeoffId: 'lastPoint.takeoffId',
          takeoffItem: null,
          top: 113,
          vertexStroke: 'lastPoint.stroke',
        });

        pointGroupTool.onMouseUp({ e: event });

        const points = ActiveRun.run;

        expect(points.length).toEqual(2);
        expect(points[0]).toBe(spyResults.Selector.getObjectGroup[0]);
        expect(points[1]).toEqual(
          jasmine.objectContaining({
            baseFill: 'lastPoint.baseFill',
            baseStroke: 'lastPoint.baseStroke',
            baseVertexStroke: 'lastPoint.baseVertexStroke',
            circleStyle: 'lastPoint.circleStyle',
            counted: true,
            customDescription: 'lastPoint.customDescription',
            description: 'lastPoint.description',
            fill: 'lastPoint.fill',
            groupId: 'newTestGuid',
            groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
            id: 'circle-id-0',
            jobId: 'lastPoint.jobId',
            jobName: 'lastPoint.jobName',
            layerId: 'lastPoint.layerId',
            left: 12,
            multiPageId: 'lastPoint.multiPageId',
            opacity: 0.4,
            ordinal: 2,
            locked: true,
            pointText: 'lastPoint.pointText',
            radius: 2,
            selectable: false,
            stroke: 'lastPoint.stroke',
            strokeWidth: 3,
            styleId: 'lastPoint.styleId',
            symbolPointId: 'lastPoint.symbolPointId',
            takeoffId: 'lastPoint.takeoffId',
            takeoffItem: null,
            top: 13,
            type: 'circle',
            vertexStroke: 'lastPoint.stroke',
          })
        );
      });

      it('should add point text decoration, if active point text is defined and tool is NOT addition', () => {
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

      it('should NOT add point text decoration, if active point text is NOT defined and tool is NOT addition', () => {
        const pointText = null;
        ActiveTool.properties.pointText = pointText;

        pointGroupTool.onMouseUp({ e: event });

        const addedCircle = (ActiveCanvas.canvas.add as jasmine.Spy).calls.first().args[0];

        expect(addedCircle.pointText).toEqual(pointText);

        expect(decoration.attach).not.toHaveBeenCalled();
        expect(addedCircle.showDecorations).not.toHaveBeenCalled();
      });

      it('should NOT add point text decoration, if active point text is defined BUT tool is addition and previous point does not have text', () => {
        ActiveTool.properties.pointText = 'something';
        ActiveTool.tool.isAddition = true;
        spyResults.Selector.getObjectGroup[spyResults.Selector.getObjectGroup.length - 1].pointText = undefined;

        pointGroupTool.onMouseUp({ e: event });

        const addedCircle = (ActiveCanvas.canvas.add as jasmine.Spy).calls.first().args[0];

        expect(addedCircle.pointText).toEqual('');

        expect(decoration.attach).not.toHaveBeenCalled();
        expect(addedCircle.showDecorations).not.toHaveBeenCalled();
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
          groupType: AnnotationGroupType.manualCountTakeoff,
          drawingCounts: mockDrawingCounts,
        };

        ActiveTool.tool.continuedRun = true;
        ActiveTool.tool.runInfo = mockRunInfo;
        ActiveCanvas.drawingId = undefined;
        ActiveCanvas.drawingName = undefined;

        pointGroupTool.onMouseUp({ e: event });

        const circleOptions = getBuildCircleOptions();

        expect(circleOptions).toEqual({
          groupId: 'newTestGuid',
          groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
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
          width: 25,
          height: 25,
        });

        const addedCircle = (ActiveCanvas.canvas.add as jasmine.Spy).calls.first().args[0];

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
      expect(objectFactory.buildCircle).not.toHaveBeenCalled();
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

    describe('if continuing run', () => {
      it('if run is not continued, it should save annotations with the "multiDrawingLink" property', () => {
        ActiveTool.tool.continuedRun = false;
        ActiveTool.tool.isAddition = false;
        ActiveCanvas.drawingId = undefined;
        ActiveCanvas.drawingName = undefined;
        (annotationQuantityProcessor.getQuantities as jasmine.Spy).and.returnValue({
          countedLength: 0,
          countedCount: 2,
          countedSegments: 0,
        });

        pointGroupTool.onMouseUp({ e: new MouseEvent('test') });

        pointGroupTool.onMouseUp({ e: new MouseEvent('test') });

        Object.assign(ActiveRun.run[ActiveRun.run.length - 1], {
          baseFill: 'lastPoint.baseFill',
          baseStroke: 'lastPoint.baseStroke',
          baseVertexStroke: 'lastPoint.baseVertexStroke',
          circleStyle: 'lastPoint.circleStyle',
          customDescription: 'lastPoint.customDescription',
          description: 'lastPoint.description',
          fill: 'lastPoint.fill',
          id: 'last-circle-id',
          jobId: 'lastPoint.jobId',
          jobName: 'lastPoint.jobName',
          layerId: 'lastPoint.layerId',
          left: 112,
          multiPageId: 'lastPoint.multiPageId',
          opacity: 0.4,
          ordinal: 1,
          pointText: 'lastPoint.pointText',
          radius: 2,
          stroke: 'lastPoint.stroke',
          strokeWidth: 3,
          styleId: 'lastPoint.styleId',
          symbolPointId: 'lastPoint.symbolPointId',
          takeoffId: 'lastPoint.takeoffId',
          takeoffItem: null,
          top: 113,
          vertexStroke: 'lastPoint.stroke',
        });

        pointGroupTool.endRun({ continueRun: true });

        const callbackHandlerInvokeArgs = (CallbackInvoker.invoke as jasmine.Spy).calls
          .all()
          .map((call) => call.args[0]);

        const allCounts = [
          {
            count: 2,
            drawingName: undefined,
            groupId: 'newTestGuid',
            length: 0,
            linkPointId: 'last-circle-id',
            revisionId: undefined,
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
            jobId: 'lastPoint.jobId',
            jobName: 'lastPoint.jobName',
            layerId: 'lastPoint.layerId',
            opacity: 0.4,
            ordinal: 1,
            pointText: 'lastPoint.pointText',
            radius: 2,
            stroke: 'lastPoint.stroke',
            strokeWidth: 3,
            styleId: 'lastPoint.styleId',
            symbolPointId: 'lastPoint.symbolPointId',
            takeoffId: 'lastPoint.takeoffId',
            vertexStroke: 'lastPoint.stroke',
          },
          drawingCounts: allCounts,
          drawingName: undefined,
          groupId: 'newTestGuid',
          groupType: AnnotationGroupType.manualCountTakeoff,
          linkPointId: 'last-circle-id',
          revisionId: undefined,
          multiPageId: 'lastPoint.multiPageId',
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
        const lastCircle = saveObjects[1];

        expect(lastCircle.multiDrawingLink).toEqual({
          linkRevisionId: 'PENDING',
          linkDrawingName: 'PENDING',
          linkPointId: 'PENDING',
          linkGroupId: 'PENDING',
          thisRevisionId: ActiveCanvas.drawingId,
          thisDrawingName: ActiveCanvas.drawingName,
          allCounts: allCounts,
        });

        expect(lastCircle.baseFill).toEqual('lastPoint.baseFill');
        expect(lastCircle.baseStroke).toEqual('lastPoint.baseStroke');
        expect(lastCircle.baseVertexStroke).toEqual('lastPoint.baseVertexStroke');
        expect(lastCircle.opacity).toEqual(0.4);
        expect(lastCircle.strokeWidth).toEqual(3);
        expect(lastCircle.counted).toBeTrue();
        expect(lastCircle.description).toEqual('lastPoint.description');
        expect(lastCircle.layerId).toEqual('lastPoint.layerId');
        expect(lastCircle.styleId).toEqual('lastPoint.styleId');
        expect(lastCircle.groupType).toEqual(CANVAS_OBJECT_GROUP_TYPE.pointGroup);

        const options = saveObjectsArgs[1];
        expect(options).toEqual({
          isNew: true,
          unCount: false,
          notify: true,
          context: null,
          runEnded: true,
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

        ActiveTool.tool.runInfo = mockRunInfo;
        ActiveTool.tool.continuedRun = true;
        const expectedQuantities = {
          countedLength: 0,
          countedCount: 2,
          countedSegments: 0,
        } as any;
        (annotationQuantityProcessor.getQuantities as jasmine.Spy).and.returnValue(expectedQuantities);

        pointGroupTool.onMouseUp({ e: new MouseEvent('test') });
        pointGroupTool.onMouseUp({ e: new MouseEvent('test') });

        pointGroupTool.endRun({ continueRun: true });

        const callbackHandlerInvokeArgs = (CallbackInvoker.invoke as jasmine.Spy).calls
          .all()
          .map((call) => call.args[0]);

        const runInfo = callbackHandlerInvokeArgs[2].data.runInfo as MultiPageRunInfo;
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
        expect(runInfo.groupType).toEqual(CANVAS_OBJECT_GROUP_TYPE.pointGroup);
        expect(runInfo.drawingCounts).toEqual(previousDrawingCounts);

        expect(dataSerializer.saveObjects).toHaveBeenCalled();
        const saveObjectsArgs = (dataSerializer.saveObjects as jasmine.Spy).calls.mostRecent().args;
        const saveObjects = saveObjectsArgs[0];

        const firstCircle = saveObjects[0];
        const lastCircle = saveObjects[1];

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
        expect(firstCircle.counted).toBeTrue();
        expect(firstCircle.description).toEqual('description');
        expect(firstCircle.layerId).toEqual('layerId');
        expect(firstCircle.styleId).toEqual('styleId');
        expect(firstCircle.groupType).toEqual(CANVAS_OBJECT_GROUP_TYPE.pointGroup);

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
        expect(lastCircle.counted).toBeTrue();
        expect(lastCircle.description).toEqual('description');
        expect(lastCircle.layerId).toEqual('layerId');
        expect(lastCircle.styleId).toEqual('styleId');
        expect(lastCircle.groupType).toEqual(CANVAS_OBJECT_GROUP_TYPE.pointGroup);
      });

      it('should remember multi page is new if it is not addition or continued', () => {
        ActiveTool.tool.isAddition = false;
        ActiveTool.tool.continuedRun = false;
        ActiveTool.tool.runInfo = undefined;

        pointGroupTool.onMouseUp({ e: new MouseEvent('test') });
        pointGroupTool.onMouseUp({ e: new MouseEvent('test') });
        pointGroupTool.endRun({ continueRun: true });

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

        pointGroupTool.onMouseUp({ e: new MouseEvent('test') });
        pointGroupTool.onMouseUp({ e: new MouseEvent('test') });
        pointGroupTool.endRun({ continueRun: true });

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

        pointGroupTool.onMouseUp({ e: new MouseEvent('test') });
        pointGroupTool.onMouseUp({ e: new MouseEvent('test') });
        pointGroupTool.endRun({ continueRun: true });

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

        pointGroupTool.onMouseUp({ e: new MouseEvent('test') });
        pointGroupTool.onMouseUp({ e: new MouseEvent('test') });
        pointGroupTool.endRun({ continueRun: true });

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

        pointGroupTool.onMouseUp({ e: new MouseEvent('test') });
        pointGroupTool.endRun({ continueRun: true });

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

      pointGroupTool.onMouseUp({ e: new MouseEvent('test') });
      pointGroupTool.onMouseUp({ e: new MouseEvent('test') });

      pointGroupTool.endRun({ continueRun: false });

      const callbackHandlerInvokeArgs = (CallbackInvoker.invoke as jasmine.Spy).calls.all().map((call) => call.args[0]);

      expect(callbackHandlerInvokeArgs[2]).toEqual({
        name: CANVAS_CALLBACK_NAME.runContinuedSuccessfullyCallBack,
        type: 'notify',
        data: {},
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

        expect(utilities.resetActiveTool).toHaveBeenCalled();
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

  describe('undoInRun', () => {
    const event = new MouseEvent('test', { button: 0 });

    it('should handle reverting the last point', () => {
      (ActiveCanvas.canvas.requestRenderAll as jasmine.Spy).calls.reset();

      pointGroupTool.undoInRun();

      expect(ActiveCanvas.canvas.remove).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(ObjectUtils.destroy).not.toHaveBeenCalled();
      expect(CallbackInvoker.invoke).not.toHaveBeenCalled();
    });

    it('should remove the point from canvas', () => {
      pointGroupTool.onMouseUp({ e: event });
      pointGroupTool.onMouseUp({ e: event });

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

    it('should not cancel if last added point is reverted while not adding to run', () => {
      ActiveTool.tool.isAddition = false;
      pointGroupTool.onMouseUp({ e: event });

      pointGroupTool.undoInRun();

      expect(ActiveCanvas.canvas.fire).not.toHaveBeenCalled();
    });

    it('should cancel if last added point is reverted while adding to run', () => {
      ActiveTool.tool.isAddition = true;

      pointGroupTool.undoInRun();

      expect(ActiveCanvas.canvas.fire).toHaveBeenCalled();
    });
  });
});
