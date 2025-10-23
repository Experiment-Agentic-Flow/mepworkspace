import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActionType, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import {
  CanvasTool,
  FabricAutoCountTakeoffAnnotation,
  MODES,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';

import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import Constants from '../config/constants';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import WorkspaceUtil from '../core/utilities.workspace';
import { AutoCountTakeoffAnnotationToolHandler } from './auto-count-takeoff-annotation.tool-handler';

describe('AutoCountTakeoffAnnotationToolHandler', () => {
  let tool: AutoCountTakeoffAnnotationToolHandler;
  let spyResults: any;

  let annotationSaveProcessor: AnnotationSaveProcessor;
  let decoration: Decoration;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;

  let event: any;

  beforeEach(() => {
    annotationSaveProcessor = MockService(AnnotationSaveProcessor);
    spyOnAllFunctions(annotationSaveProcessor);

    annotationSaveProcessor.serializeAllObjects = jest.fn().mockImplementation((objects) => {
      objects.forEach((obj) => {
        obj.rawShape = JSON.stringify(obj);
      });

      return objects;
    });

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);
    (decoration.attach as any) = jest.fn().mockImplementation((objToDecorate) => {
      objToDecorate.decorations = [];
    });

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: AnnotationGroupType.autoCountTakeoff, addToGroupId: 'existing-group-id' } as CanvasTool);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil, {
      getDetailScale: jest.fn().mockReturnValue({ workspaceId: '' }),
    });

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: Decoration, useValue: decoration },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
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

    ActiveCanvas.canvas.getPointer = jest.fn().mockImplementation(() => spyResults.canvas.getPointer);

    ActiveMode.isPanning = false;

    objectFactory.buildCircle = jest
      .fn()
      .mockImplementation((options) => Object.assign({}, spyResults.ObjectFactory.buildCircle, options));

    jest.spyOn(Selector, 'getObjectGroup').mockImplementation(() => spyResults.Selector.getObjectGroup);

    jest
      .spyOn(Decoration, 'drawText')
      .mockImplementation((text: string, options) =>
        Object.assign({ specialType: 'textDecoration', text: text, set: jest.fn(() => 'decoration.set') }, options)
      );

    jest.spyOn(ObjectUtils, 'destroy');
  });

  function getBuildCircleOptions() {
    return jest.spyOn(objectFactory, 'buildCircle').mock.lastCall[0];
  }

  describe('isActive', () => {
    it('should return false if tool name is not search-result', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));

      const result = tool.isActive();
      expect(result).toBe(false);
    });

    it('should return false if mode name has value MODES.pan', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);

      const result = tool.isActive();
      expect(result).toBe(false);
    });

    it('should return true if tool name is search-result and mode name is not MODES.pan', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.autoCountTakeoff, addToGroupId: 'existing-group-id' }));

      const result = tool.isActive();
      expect(result).toBe(true);
    });
  });

  describe('onMouseUp', () => {
    it('should do nothing if pan mode is active', () => {
      event = new MouseEvent('test', { button: 2 });
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);
      tool.onMouseUp({ e: event });

      expect(ActiveCanvas.canvas.getPointer).not.toHaveBeenCalled();
    });

    it('should build addition circle', () => {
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

      const addedCircle = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls.map((call) => call[0])[0];

      const serializeAllObjectsMock = annotationSaveProcessor.serializeAllObjects as jest.Mock;
      const points = [...serializeAllObjectsMock.mock.lastCall[0]];

      expect(points.length).toEqual(2);
      expect(points[0]).toBe(spyResults.Selector.getObjectGroup[0]);

      expect(ActiveCanvas.canvas.getPointer as any).toHaveBeenCalledWith(event);
      expect(objectFactory.buildCircle).toHaveBeenCalledWith(circleOptions, 5, 10);
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(addedCircle);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(annotationSaveProcessor.serializeAllObjects).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setCurrentRunAnnotationGroup).toHaveBeenCalledExactlyOnceWith(points);
    });

    it('should add pointText and point colors to build circles', () => {
      tool.onMouseUp({ e: event });

      const addedCircle = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls[0][0] as any;

      expect(addedCircle.pointText).toEqual('sample test');
      expect(addedCircle.pointTextBackground).toEqual('#fff000');
      expect(addedCircle.pointTextColor).toEqual('#000fff');
      expect(Decoration.drawText).toHaveBeenCalledWith('sample test', { position: 'top-right' });
      const decorationAttachArgs = jest.spyOn(decoration, 'attach').mock.lastCall;
      expect(decorationAttachArgs[0]).toEqual(addedCircle);
      expect(decoration.attach).toHaveBeenCalledWith(
        addedCircle,
        expect.objectContaining({
          specialType: 'textDecoration',
          text: 'sample test',
          position: 'top-right',
        }),
        true
      );
      expect(decorationAttachArgs[2]).toEqual(true);

      expect(addedCircle.showDecorations).toHaveBeenCalledWith(true);

      expect(annotationSaveProcessor.serializeAllObjects).toHaveBeenCalled();

      const points = (annotationSaveProcessor.serializeAllObjects as jest.Mock).mock.lastCall[0];
      expect(sharedGraphicalTakeoffFacade.setCurrentRunAnnotationGroup).toHaveBeenCalledExactlyOnceWith(points);
    });

    it('should not add pointText to build circles', () => {
      const lastPoint = {
        ordinal: 1,
        groupType: AnnotationGroupType.autoCountTakeoff,
        pointText: '',
      };
      spyResults.Selector.getObjectGroup = AnnotationsHelper.generateAnnotationObjects_circles(1, [lastPoint]);

      tool.onMouseUp({ e: event });

      const addedCircle = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls[0][0] as any;
      expect(addedCircle.pointText).toEqual('');
      expect(addedCircle.pointTextBackground).toEqual(undefined);
      expect(addedCircle.pointTextColor).toEqual(undefined);

      expect(decoration.attach).not.toHaveBeenCalled();
      expect(addedCircle.showDecorations).not.toHaveBeenCalled();

      expect(annotationSaveProcessor.serializeAllObjects).toHaveBeenCalled();
      const points = (annotationSaveProcessor.serializeAllObjects as jest.Mock).mock.lastCall[0];
      expect(sharedGraphicalTakeoffFacade.setCurrentRunAnnotationGroup).toHaveBeenCalledExactlyOnceWith(points);
    });

    it('should set workspaceId', () => {
      jest.spyOn(workspaceUtil, 'getDetailScale').mockReturnValue({ workspaceId: 'workspaceId' });

      tool.onMouseUp({ e: event });

      const addedCircle = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls[0][0] as FabricAutoCountTakeoffAnnotation;

      expect(addedCircle.workspaceId).toEqual('workspaceId');
    });
  });

  describe('onKeyDown', () => {
    beforeEach(() => {
      jest.spyOn(tool, 'cancelRun');
      jest.spyOn(tool, 'endRun');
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
      let capturedAnnotations = [] as any[];
      let capturedOptions: any;
      (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mockImplementation((ann, opts) => {
        capturedAnnotations = [...ann];
        capturedOptions = { ...opts };
      });
      tool.onMouseUp({ e: event });
      tool.onMouseUp({ e: event });
      const objectsToSave = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls.map((call) => call[0]);
      tool.endRun();
      expect(utilities.moveObjectsToMainCanvas).toHaveBeenCalledTimes(1);

      expect(Array.isArray(capturedAnnotations)).toBe(true);
      expect(capturedAnnotations).toHaveLength(spyResults.Selector.getObjectGroup.length + objectsToSave.length);
      capturedAnnotations.forEach((ann) => {
        expect(ann).toEqual(
          expect.objectContaining({
            id: expect.any(String),
            type: 'circle',
            groupType: AnnotationGroupType.autoCountTakeoff,
          })
        );
      });
      expect(capturedOptions).toEqual(
        expect.objectContaining({
          isNew: false,
          notify: true,
          context: null,
          runEnded: true,
          actionType: ActionType.addToRun,
        })
      );
    });
  });

  describe('cancelRun', () => {
    it('should cancel run and remove the objects', () => {
      jest.spyOn(ObjectUtils, 'destroy').mockImplementation();

      tool.onMouseUp({ e: event });
      tool.onMouseUp({ e: event });
      tool.cancelRun({});

      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(2);
    });

    [true, false, undefined].forEach((external) => {
      it('should invoke cancelRunCallback', () => {
        jest.spyOn(ObjectUtils, 'destroy').mockImplementation().mockClear();

        tool.onMouseUp({ e: event });

        ActiveCanvas.canvas.requestRenderAll = jest.fn().mockClear();

        const result = tool.cancelRun({ isExternal: external });

        expect(ObjectUtils.destroy).toHaveBeenCalledTimes(1);
        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);
        expect(result).toEqual(
          expect.objectContaining({
            isExternal: external,
          })
        );
      });
    });

    it('should do nothing for existing points on addition', () => {
      jest.spyOn(ObjectUtils, 'destroy').mockImplementation().mockClear();

      tool.onMouseUp({ e: event });
      tool.cancelRun({});

      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(1);
    });
  });
});
