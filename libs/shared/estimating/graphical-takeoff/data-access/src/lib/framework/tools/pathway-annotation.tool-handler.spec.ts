import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import {
  ActionType,
  AnnotationGroupType,
  AnnotationType,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  CanvasTool,
  FabricPathwayCircleAnnotation,
  MODES,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoService } from '@jsverse/transloco';
import { Canvas } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Constants from '../config/constants';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import Connection from '../core/connection';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import { PathwayAnnotationToolHandler } from './pathway-annotation.tool-handler';

describe('PathwayAnnotationToolHandler', () => {
  let tool: PathwayAnnotationToolHandler;

  let annotationStylesApi: AnnotationStylesApi;
  let connection: Connection;
  let canvas: Canvas;
  let annotationSaveProcessor: AnnotationSaveProcessor;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;
  let translocoService: TranslocoService;

  beforeEach(() => {
    annotationStylesApi = MockService(AnnotationStylesApi, {
      get activeStyle() {
        return signal({} as Style);
      },
    });

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    annotationSaveProcessor = MockService(AnnotationSaveProcessor, {
      saveAnnotationObjects: jest
        .fn()
        .mockName('dataSerializer.saveAnnotationObjects')
        .mockImplementation((objects) => objects),
      serializeAllObjects: jest
        .fn()
        .mockName('dataSerializer.serializeAllObjects')
        .mockImplementation((objects) => objects),
    });

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: AnnotationGroupType.pathway } as CanvasTool);
      },
      loadedAnnotations: signal([]),
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    translocoService = MockService(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((key) => key);

    canvas = {
      add: jest.fn().mockName('canvas.add'),
      remove: jest.fn().mockName('canvas.remove'),
      getPointer: jest
        .fn()
        .mockName('canvas.requestRenderAll')
        .mockImplementation(() => ({ x: 37, y: 240 })),
      requestRenderAll: jest.fn().mockName('canvas.requestRenderAll'),
    } as any;

    jest.spyOn(connection, 'connect').mockImplementation((obj) => {
      obj.removeConnection = jest.fn().mockName('obj.removeConnection');
    });

    jest.spyOn(objectFactory, 'buildCircle').mockImplementation((options, left, top) =>
      Object.assign(
        {
          type: AnnotationType.circle,
          left,
          top,
          removeConnection: jest.fn().mockName('circle.removeConnection'),
        },
        options
      )
    );
    jest.spyOn(objectFactory, 'buildLine').mockImplementation((options, [x1, y1, x2, y2]) =>
      Object.assign(
        {
          type: AnnotationType.line,
          x1,
          y1,
          x2,
          y2,
          set: function (props) {
            return Object.assign(this, props);
          },
          setCoords: jest.fn().mockName('line.setCoords'),
        },
        options
      )
    );

    jest.spyOn(PolarUtils, 'isPolarActive').mockReturnValue(false);
    jest.spyOn(PolarUtils, 'getPointerOrPolarCoords').mockImplementation(() => ({ x: 137, y: 1240 }));

    jest.spyOn(ObjectUtils, 'generateGuid');

    ActiveMode.isPanning = false;

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationStylesApi, useValue: annotationStylesApi },
        { provide: Connection, useValue: connection },
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
        { provide: TranslocoService, useValue: translocoService },
      ],
    }).inject(PathwayAnnotationToolHandler);

    tool.initialize(canvas);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('onMouseUp', () => {
    it('should do nothing if the mouse button is not left button', () => {
      tool.onMouseUp({ e: { button: 1 } });
      expect(canvas.add).not.toHaveBeenCalled();
      expect(connection.connect).not.toHaveBeenCalled();
    });

    it('should add a circle and a line to the canvas on left mouse button up', () => {
      tool.onMouseUp({ e: { button: 0 } } as any);
      expect(canvas.add).toHaveBeenCalledTimes(2);
      expect(connection.connect).toHaveBeenCalledTimes(1);
      // saveAnnotationObjects is only called in endRun, not during incremental onMouseUp events
      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setCurrentRunAnnotationGroup).toHaveBeenCalledTimes(1);
      expect(tool['lines'].length).toBe(1);
      expect(tool['objectsToSave'].length).toBe(2);
    });

    it('should connect the new line to the previous line if exists', () => {
      tool.onMouseUp({ e: { button: 0 } } as any);
      tool.onMouseUp({ e: { button: 0 } } as any);
      expect(canvas.add).toHaveBeenCalledTimes(4);
      expect(connection.connect).toHaveBeenCalledTimes(2);
      expect((connection.connect as jest.Mock).mock.lastCall[1].length).toBe(2);
      expect(tool['lines'].length).toBe(2);
    });

    it('should generate a new groupId if not set', () => {
      (ObjectUtils.generateGuid as jest.Mock).mockReturnValueOnce('new-guid-123');
      expect(tool['options'].groupId).toBe('');
      tool.onMouseUp({ e: { button: 0 } } as any);
      expect(ObjectUtils.generateGuid).toHaveBeenCalledTimes(1);
      expect(tool['options'].groupId).toBe('new-guid-123');
    });

    it('should reuse the existing groupId if already set', () => {
      tool['options'].groupId = 'existing-guid-456';
      tool.onMouseUp({ e: { button: 0 } } as any);
      expect(ObjectUtils.generateGuid).not.toHaveBeenCalled();
      expect(tool['options'].groupId).toBe('existing-guid-456');
    });

    it('should not fail if there is no previous line to connect', () => {
      tool.onMouseUp({ e: { button: 0 } } as any);
      expect(() => {
        (connection.connect as jest.Mock).mock.calls[0][1].find((c) => c.attach === 'end');
      }).not.toThrow();
    });

    it('should calculate custom description depending how many pathways exist on canvas', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'loadedAnnotations')
        .mockImplementation(
          signal([
            { groupId: 'group-1', groupType: AnnotationGroupType.pathway } as UngroupedAnnotation,
            { groupId: 'group-1', groupType: AnnotationGroupType.pathway } as UngroupedAnnotation,
            { groupId: 'group-2', groupType: AnnotationGroupType.pathway } as UngroupedAnnotation,
            { groupId: 'group-2', groupType: AnnotationGroupType.pathway } as UngroupedAnnotation,
            { groupId: 'group-3', groupType: AnnotationGroupType.circle } as UngroupedAnnotation,
          ])
        );

      tool.onMouseUp({ e: { button: 0 } } as any);
      const objectsToSave = tool['objectsToSave'];
      expect(objectsToSave.length).toBe(2);
      const circle = objectsToSave[0] as FabricPathwayCircleAnnotation;
      expect(circle.customDescription).toBe('sharedGraphicalTakeoffFeature.takeoff.pathway 3');
      const line = objectsToSave[1];
      expect(line.customDescription).toBe('sharedGraphicalTakeoffFeature.takeoff.pathway 3');
    });
  });

  describe('onMouseMove', () => {
    it('should do nothing if the run has not started', () => {
      tool.onMouseMove({} as any);
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
    });
    it('should update the end point of the current line if the run has started', () => {
      tool.onMouseUp({ e: { button: 0 } } as any);
      expect(tool['lines'].length).toBe(1);
      const line = tool['lines'][0];
      const initialX2 = line.x2;
      const initialY2 = line.y2;
      tool.onMouseMove({} as any);
      expect(line.x2).not.toBe(initialX2);
      expect(line.y2).not.toBe(initialY2);
      expect(canvas.requestRenderAll).toHaveBeenCalledTimes(2);
    });

    it('should update the end point to polar coordinates if polar mode is active', () => {
      (PolarUtils.isPolarActive as jest.Mock).mockReturnValue(true);
      tool.onMouseUp({ e: { button: 0 } } as any);
      expect(tool['lines'].length).toBe(1);
      const firstLine = tool['lines'][0];
      tool.onMouseMove({} as any);
      expect(PolarUtils.getPointerOrPolarCoords).toHaveBeenCalledTimes(1);
      expect(firstLine.x2).toBe(137);
      expect(firstLine.y2).toBe(1240);
      expect(canvas.requestRenderAll).toHaveBeenCalledTimes(2);
    });
  });

  describe('onKeyDown', () => {
    it('should do nothing if the key pressed is not Escape or Enter', () => {
      tool.onKeyDown({ which: 65 } as any);
      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
      expect(canvas.remove).not.toHaveBeenCalled();
      expect(connection.connect).not.toHaveBeenCalled();
    });

    it('should end the run on Enter key press', () => {
      const endRunSpy = jest.spyOn(tool, 'endRun').mockImplementation();
      tool.onKeyDown({ which: Constants.KEY_CODES.Enter } as any);
      expect(endRunSpy).toHaveBeenCalledOnce();
    });

    it('should cancel the run on Escape key press', () => {
      const cancelRunSpy = jest.spyOn(tool, 'cancelRun');
      tool.onKeyDown({ which: Constants.KEY_CODES.Escape } as any);
      expect(cancelRunSpy).toHaveBeenCalledExactlyOnceWith({ isExternal: true });
    });
  });

  describe('endRun', () => {
    it('should do nothing if there are not enough objects to save', () => {
      tool.endRun();
      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
      expect(canvas.remove).not.toHaveBeenCalled();
      expect(connection.connect).not.toHaveBeenCalled();
    });

    it('should save the objects and reset the tool state if there are enough objects to save', () => {
      tool.onMouseUp({ e: { button: 0 } } as any);
      tool.onMouseUp({ e: { button: 0 } } as any);

      expect(canvas.add).toHaveBeenCalledTimes(4);
      expect(connection.connect).toHaveBeenCalledTimes(2);

      (connection.connect as jest.Mock).mockClear();

      const lines = tool['lines'];
      const preEndObjects = [...tool['objectsToSave']];
      const lastCircle = preEndObjects[preEndObjects.length - 2] as FabricPathwayCircleAnnotation;

      expect(lines.length).toBe(2);
      expect(preEndObjects.length).toBe(4);

      const expectedRemovedLine = preEndObjects[preEndObjects.length - 1];

      tool.endRun();

      expect(lastCircle.removeConnection).toHaveBeenCalledExactlyOnceWith(expectedRemovedLine.id);
      expect(canvas.remove).toHaveBeenCalledExactlyOnceWith(expectedRemovedLine);
      expect(connection.connect).not.toHaveBeenCalled();

      expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledTimes(1);
      const saveCall = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls[0];
      const savedObjects = saveCall[0];
      const saveOptions = saveCall[1];
      expect(savedObjects.length).toBe(3);
      savedObjects.forEach((obj, idx) => {
        expect(obj.groupType).toBe(AnnotationGroupType.pathway);
        expect(obj.ordinal).toBeGreaterThan(0);
      });
      expect(saveOptions).toEqual(
        expect.objectContaining({
          isNew: true,
          notify: false,
          actionType: ActionType.createGroup,
        })
      );

      expect(utilities.moveObjectsToMainCanvas).toHaveBeenCalledBefore(
        annotationSaveProcessor.saveAnnotationObjects as jest.Mock
      );

      expect(tool['runStarted']).toBe(false);
      expect(tool['lines'].length).toBe(0);
      expect(tool['objectsToSave'].length).toBe(0);
    });
  });

  describe('cancelRun', () => {
    it('should do nothing if there are no objects to remove', () => {
      tool.cancelRun({ isExternal: true });

      expect(canvas.remove).not.toHaveBeenCalled();
      expect(canvas.requestRenderAll).toHaveBeenCalledOnce();

      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
    });

    it('should remove all objects and reset the tool state if there are objects to remove', () => {
      tool.onMouseUp({ e: { button: 0 } } as any);
      tool.onMouseUp({ e: { button: 0 } } as any);

      const objectsToSave = [...tool['objectsToSave']];
      expect(tool['lines'].length).toBe(2);
      expect(objectsToSave.length).toBe(4);

      (canvas.requestRenderAll as jest.Mock).mockClear();

      tool.cancelRun({ isExternal: true });

      expect(canvas.remove).toHaveBeenCalledExactlyOnceWith(...objectsToSave);
      expect(canvas.requestRenderAll).toHaveBeenCalledOnce();

      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
      expect(tool['runStarted']).toBe(false);
      expect(tool['lines'].length).toBe(0);
      expect(tool['objectsToSave'].length).toBe(0);
    });
  });

  describe('isActive()', () => {
    it('should return false if ActiveMode.isPanning is true', () => {
      ActiveMode.isPanning = true;
      expect(tool.isActive()).toBe(false);
    });

    it('should return false if the canvas mode is pan', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockImplementation(signal(MODES.pan));
      expect(tool.isActive()).toBe(false);
    });

    it('should return true if canvas tool is pathway and ActiveMode.isPanning is false and the canvas mode is not pan', () => {
      ActiveMode.isPanning = false;
      expect(tool.isActive()).toBe(true);
    });
  });
});
