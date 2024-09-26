import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CANVAS_CALLBACK_NAME, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import Constants from '../config/constants';
import CallbackInvoker from '../core/callback-invoker';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { AutoCountTakeoffAnnotationToolHandler } from './auto-count-takeoff-annotation.tool';

describe('AutoCountTakeoffAnnotationToolHandler', () => {
  let tool: AutoCountTakeoffAnnotationToolHandler;
  let spyResults: any;

  let dataSerializer: DataSerializer;
  let decoration: Decoration;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;

  let event: any;

  beforeEach(() => {
    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);
    (dataSerializer.serializeAllObjects as jasmine.Spy).and.callFake((objects) => {
      objects.forEach((obj) => {
        obj.rawShape = JSON.stringify(obj);
      });

      return objects;
    });

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);
    (decoration.attach as any as jasmine.Spy).and.callFake((objToDecorate) => {
      objToDecorate.decorations = [];
    });

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
    });

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: DataSerializer, useValue: dataSerializer },
        { provide: Decoration, useValue: decoration },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
      ],
    }).inject(AutoCountTakeoffAnnotationToolHandler);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    tool.initialize(ActiveCanvas.canvas);

    spyResults = {
      canvas: {
        getPointer: {
          x: 5,
          y: 10,
        },
      },
      ObjectFactory: {
        buildCircle: AnnotationsHelper.generateAnnotationObjects_circles(1, {
          groupType: AnnotationGroupType.autoCountTakeoff,
          top: 200,
          left: 250,
        })[0],
      },
      Selector: {
        getObjectGroup: [
          AnnotationsHelper.generateAnnotationObjects_circles(1, {
            ordinal: 1,
            groupType: AnnotationGroupType.autoCountTakeoff,
            pointText: 'sample test',
            pointTextBackground: '#fff000',
            pointTextColor: '#000fff',
          })[0],
        ],
      },
    };

    event = new MouseEvent('test');

    (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.callFake(() => spyResults.canvas.getPointer);

    ActiveTool.setDefaultTool();

    ActiveMode.isPanning = false;
    ActiveTool.tool.name = AnnotationGroupType.autoCountTakeoff;
    ActiveRun.run = [];

    CallbackInvoker.invoke = () => {};
    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeCancelRunCallback');

    (objectFactory.buildCircle as jasmine.Spy).and.callFake((options) =>
      Object.assign({}, spyResults.ObjectFactory.buildCircle, options)
    );

    spyOn(Selector, 'getObjectGroup').and.callFake(() => spyResults.Selector.getObjectGroup);

    spyOn(Decoration, 'drawText').and.callFake((text: string, options) =>
      Object.assign({ specialType: 'textDecoration', text: text, set: jasmine.createSpy('decoration.set') }, options)
    );

    spyOn(ObjectUtils, 'generateGuid').and.returnValue('testId');
    spyOn(ObjectUtils, 'destroy');
  });

  afterEach(() => {
    ActiveTool.setDefaultTool();
    ActiveRun.run = [];
  });

  function getBuildCircleOptions() {
    return (objectFactory.buildCircle as jasmine.Spy).calls.mostRecent().args[0];
  }

  describe('isActive', () => {
    it('should return false if tool name is not search-result', () => {
      ActiveTool.tool.name = '';

      const result = tool.isActive();
      expect(result).toBe(false);
    });

    it('should return false if mode name has value MODES.pan', () => {
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasMode', 'get').and.returnValue(signal<MODES>(MODES.pan));

      const result = tool.isActive();
      expect(result).toBe(false);
    });

    it('should return true if tool name is search-result and mode name is not MODES.pan', () => {
      ActiveTool.tool.name = AnnotationGroupType.autoCountTakeoff;

      const result = tool.isActive();
      expect(result).toBe(true);
    });
  });

  describe('onMouseUp', () => {
    it('should do nothing if pan mode is active', () => {
      event = new MouseEvent('test', { button: 2 });
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasMode', 'get').and.returnValue(signal<MODES>(MODES.pan));
      tool.onMouseUp({ e: event });

      expect(ObjectUtils.generateGuid).not.toHaveBeenCalled();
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

      const circleOptions = getBuildCircleOptions();

      expect(circleOptions).toEqual(
        jasmine.objectContaining({
          baseFill: 'lastPoint.baseFill',
          baseStroke: 'lastPoint.baseStroke',
          baseVertexStroke: 'lastPoint.baseVertexStroke',
          circleStyle: 'lastPoint.circleStyle',
          counted: true,
          customDescription: 'lastPoint.customDescription',
          description: 'lastPoint.description',
          fill: 'lastPoint.fill',
          groupId: 'testId',
          groupType: AnnotationGroupType.autoCountTakeoff,
          layerId: 'lastPoint.layerId',
          locked: true,
          multiPageId: 'lastPoint.multiPageId',
          opacity: 0.4,
          ordinal: 2,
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
        })
      );

      const addedCircle = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0])[0];
      const points = ActiveRun.run;

      expect(points.length).toEqual(2);
      expect(points[0]).toBe(spyResults.Selector.getObjectGroup[0]);

      expect(ActiveCanvas.canvas.getPointer as any).toHaveBeenCalledWith(event);
      expect(objectFactory.buildCircle).toHaveBeenCalledWith(circleOptions, 5, 10);
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(addedCircle);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(dataSerializer.serializeAllObjects).toHaveBeenCalled();
      expect(CallbackInvoker.invoke).toHaveBeenCalled();
      const invokeArgs = (CallbackInvoker.invoke as jasmine.Spy).calls.mostRecent().args[0];
      expect(invokeArgs).toEqual(
        jasmine.objectContaining({
          name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
          type: 'notify',
        })
      );
    });

    it('should build circle', () => {
      ActiveTool.tool.isAddition = false;
      tool.onMouseUp({ e: event });

      const addedCircle = (ActiveCanvas.canvas.add as jasmine.Spy).calls.first().args[0];
      const points = ActiveRun.run;

      expect(points.length).toEqual(1);
      expect(points[0]).not.toBe(spyResults.Selector.getObjectGroup[0]);

      expect(ActiveCanvas.canvas.getPointer as any).toHaveBeenCalledWith(event);
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(addedCircle);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();

      expect(dataSerializer.serializeAllObjects).toHaveBeenCalled();
      expect(CallbackInvoker.invoke).toHaveBeenCalled();
      const invokeArgs = (CallbackInvoker.invoke as jasmine.Spy).calls.mostRecent().args[0];
      expect(invokeArgs).toEqual(
        jasmine.objectContaining({
          name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
          type: 'notify',
        })
      );
    });

    it('should add pointText and point colors to build circles', () => {
      ActiveTool.tool.isAddition = true;
      tool.onMouseUp({ e: event });

      const addedCircle = (ActiveCanvas.canvas.add as jasmine.Spy).calls.first().args[0];

      expect(addedCircle.pointText).toEqual('sample test');
      expect(addedCircle.pointTextBackground).toEqual('#fff000');
      expect(addedCircle.pointTextColor).toEqual('#000fff');
      expect(Decoration.drawText).toHaveBeenCalledWith('sample test', { position: 'top-right' });
      const decorationAttachArgs = (decoration.attach as any as jasmine.Spy).calls.mostRecent().args;
      expect(decorationAttachArgs[0]).toEqual(addedCircle);
      expect(decoration.attach).toHaveBeenCalledWith(
        addedCircle,
        jasmine.objectContaining({
          specialType: 'textDecoration',
          text: 'sample test',
          position: 'top-right',
        }),
        true
      );
      expect(decorationAttachArgs[2]).toEqual(true);

      expect(addedCircle.showDecorations).toHaveBeenCalledWith(true);

      expect(dataSerializer.serializeAllObjects).toHaveBeenCalled();
      expect(CallbackInvoker.invoke).toHaveBeenCalled();
      const invokeArgs = (CallbackInvoker.invoke as jasmine.Spy).calls.mostRecent().args[0];
      expect(invokeArgs).toEqual(
        jasmine.objectContaining({
          name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
          type: 'notify',
        })
      );
    });

    it('should not add pointText to build circles', () => {
      ActiveTool.tool.isAddition = true;
      const lastPoint = {
        ordinal: 1,
        groupType: AnnotationGroupType.autoCountTakeoff,
        pointText: '',
      };
      spyResults.Selector.getObjectGroup = AnnotationsHelper.generateAnnotationObjects_circles(1, [lastPoint]);

      tool.onMouseUp({ e: event });

      const addedCircle = (ActiveCanvas.canvas.add as jasmine.Spy).calls.first().args[0];
      expect(addedCircle.pointText).toEqual('');
      expect(addedCircle.pointTextBackground).toEqual(undefined);
      expect(addedCircle.pointTextColor).toEqual(undefined);

      expect(decoration.attach).not.toHaveBeenCalled();
      expect(addedCircle.showDecorations).not.toHaveBeenCalled();

      expect(dataSerializer.serializeAllObjects).toHaveBeenCalled();
      expect(CallbackInvoker.invoke).toHaveBeenCalled();
      const invokeArgs = (CallbackInvoker.invoke as jasmine.Spy).calls.mostRecent().args[0];
      expect(invokeArgs).toEqual(
        jasmine.objectContaining({
          name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
          type: 'notify',
        })
      );
    });
  });

  describe('onKeyDown', () => {
    beforeEach(() => {
      spyOn(tool, 'cancelRun');
      spyOn(tool, 'endRun');
    });

    it('should end run if key is enter', () => {
      tool.onKeyDown({ which: Constants.KEY_CODES.Enter });
      expect(tool.endRun).toHaveBeenCalled();
    });

    it('should cancel run if key is Escape', () => {
      tool.onKeyDown({ which: Constants.KEY_CODES.Escape });
      expect(tool.cancelRun).toHaveBeenCalledWith({ isExternal: false });
    });

    it('should do nothing for other keys', () => {
      tool.onKeyDown({ which: 'unknown' });
      expect(tool.cancelRun).not.toHaveBeenCalled();
      expect(tool.endRun).not.toHaveBeenCalled();
    });
  });

  describe('endRun', () => {
    it('should end run and save the object', () => {
      tool.onMouseUp({ e: event });
      tool.onMouseUp({ e: event });
      const objectsToSave = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);
      tool.endRun();

      expect(dataSerializer.saveObjects).toHaveBeenCalledWith(objectsToSave, {
        isNew: true,
        unCount: false,
        notify: true,
        context: null,
        runEnded: true,
      });
    });
  });

  describe('cancelRun', () => {
    it('should cancel run and remove the objects', () => {
      tool.onMouseUp({ e: event });
      tool.onMouseUp({ e: event });
      tool.cancelRun({});

      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(2);
    });

    [true, false, undefined].forEach((external) => {
      it('should invoke cancelRunCallback', () => {
        tool.onMouseUp({ e: event });

        (ActiveCanvas.canvas.requestRenderAll as jasmine.Spy).calls.reset();
        (CallbackInvoker.invoke as jasmine.Spy).calls.reset();

        const result = tool.cancelRun({ isExternal: external });

        expect(ObjectUtils.destroy).toHaveBeenCalledTimes(1);
        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);
        expect(result).toEqual(
          jasmine.objectContaining({
            isExternal: external,
          })
        );
      });
    });

    it('should do nothing for existing points on addition', () => {
      ActiveTool.tool.isAddition = true;
      tool.onMouseUp({ e: event });
      tool.cancelRun({});

      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(1);
    });
  });
});
