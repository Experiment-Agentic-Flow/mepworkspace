import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { ActionType, AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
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
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import { FabricAnnotationUtils } from '../utils/fabric-annotation-utils';
import { PathwayAnnotationToolHandler } from './pathway-annotation.tool-handler';

describe('PathwayAnnotationToolHandler', () => {
  let tool: PathwayAnnotationToolHandler;

  let annotationSaveProcessor: AnnotationSaveProcessor;
  let annotationStylesApi: AnnotationStylesApi;
  let canvas: Canvas;
  let connection: Connection;
  let fabricAnnotationUtils: FabricAnnotationUtils;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let translocoService: TranslocoService;
  let utilities: Utilities;

  beforeEach(() => {
    annotationSaveProcessor = MockService(AnnotationSaveProcessor, {
      saveAnnotationObjects: jest
        .fn()
        .mockName('dataSerializer.saveAnnotationObjects')
        .mockImplementation((objects) => objects),
    });

    annotationStylesApi = MockService(AnnotationStylesApi, {
      get activeStyle() {
        return signal({} as Style);
      },
    });

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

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
        return signal({ name: AnnotationGroupType.pathway } as CanvasTool);
      },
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

    jest.spyOn(connection, 'connect').mockImplementation((obj, connection) => {
      obj.connections = obj.connections || [];
      obj.connections.push(...connection);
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
    jest.spyOn(PolarUtils, 'getPolarCoords').mockImplementation(() => ({ x: 147, y: 1340 }));

    jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValue('generated-guid-123');
    jest.spyOn(ObjectUtils, 'destroy').mockImplementation();

    jest.spyOn(Selector, 'getObjectGroup').mockReturnValue([]);

    ActiveMode.isPanning = false;

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: AnnotationStylesApi, useValue: annotationStylesApi },
        { provide: Connection, useValue: connection },
        { provide: FabricAnnotationUtils, useValue: fabricAnnotationUtils },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: TranslocoService, useValue: translocoService },
        { provide: Utilities, useValue: utilities },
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
      expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledTimes(1);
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
      jest.spyOn(objectFactory, 'getIndexedValue').mockImplementation((label) => {
        return `${label} 3`;
      });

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
      expect(PolarUtils.getPolarCoords).toHaveBeenCalledTimes(1);
      expect(firstLine.x2).toBe(147);
      expect(firstLine.y2).toBe(1340);
      expect(canvas.requestRenderAll).toHaveBeenCalledTimes(2);
    });

    it('should start addition mode when the tool is in addition mode', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.pathway, addToGroupId: 'existing-group-id' }));

      jest.spyOn(Selector, 'getObjectGroup').mockReturnValue([
        {
          id: 'existing-circle-id1',
          type: AnnotationType.circle,
          groupType: AnnotationGroupType.pathway,
          ordinal: 1,
          connections: [{ attach: 'start', line: { id: 'existing-line-id1' } as any }],
        } as any,
        {
          id: 'existing-line-id1',
          type: AnnotationType.line,
          groupType: AnnotationGroupType.pathway,
          ordinal: 2,
        } as any,
        {
          id: 'existing-circle-id2',
          type: AnnotationType.circle,
          groupType: AnnotationGroupType.pathway,
          ordinal: 3,
          left: 1,
          top: 2,
          connections: [{ attach: 'end', line: { id: 'existing-line-id1' } as any }],
        } as any,
      ]);

      tool.onMouseMove({} as any);

      expect(tool['runStarted']).toBe(true);
      expect(tool['options'].groupId).toBe('existing-group-id');
      expect(tool['lines'].length).toBe(2); // 1 existing + 1 new line
      expect(tool['additionStarts']).toBe(3); // existing group has 3 objects
      expect(canvas.add).toHaveBeenCalledTimes(1);
      expect(connection.connect).toHaveBeenCalledTimes(1);
      expect((connection.connect as jest.Mock).mock.calls[0][0].id).toBe('existing-circle-id2');

      expect(tool['objectsToSave'].length).toBe(4); // 3 existing + 1 new line

      const line = tool['lines'][1];
      expect(line.x1).toBe(1);
      expect(line.y1).toBe(2);
      expect(line.x2).toBe(147);
      expect(line.y2).toBe(1340);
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

      objectsToSave.forEach((obj) => {
        expect(ObjectUtils.destroy).toHaveBeenCalledWith(obj);
      });

      expect(canvas.requestRenderAll).toHaveBeenCalledOnce();

      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
      expect(tool['runStarted']).toBe(false);
      expect(tool['lines'].length).toBe(0);
      expect(tool['objectsToSave'].length).toBe(0);
    });

    it('should remove added objects when the tool is in addition mode', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.pathway, addToGroupId: 'existing-group-id' }));

      jest.spyOn(Selector, 'getObjectGroup').mockReturnValue([
        {
          id: 'existing-circle-id1',
          type: AnnotationType.circle,
          groupType: AnnotationGroupType.pathway,
          ordinal: 1,
          connections: [{ attach: 'start', line: { id: 'line-to-remove-id' } as any }],
          removeConnection: jest.fn().mockName('circleId1.removeConnection'),
        } as any,
        {
          id: 'existing-line-id1',
          type: AnnotationType.line,
          groupType: AnnotationGroupType.pathway,
          ordinal: 2,
        } as any,
        {
          id: 'existing-circle-id2',
          type: AnnotationType.circle,
          groupType: AnnotationGroupType.pathway,
          ordinal: 3,
          left: 1,
          top: 2,
          connections: [{ attach: 'end', line: { id: 'line-to-remove-id' } as any }],
          removeConnection: jest.fn().mockName('circleId2.removeConnection'),
        } as any,
      ]);

      tool.onMouseMove({} as any);
      tool.onMouseUp({ e: { button: 0 } } as any);

      expect(tool['objectsToSave'].length).toBe(6);

      const objectsToRemove = [...tool['objectsToSave']];

      (canvas.requestRenderAll as jest.Mock).mockClear();

      tool.cancelRun({ isExternal: false });

      objectsToRemove.forEach((obj, index) => {
        if (index < 2) {
          // existing objects
          expect(ObjectUtils.destroy).not.toHaveBeenCalledWith(obj);
        } else if (index === 2) {
          const circle = obj as FabricPathwayCircleAnnotation;
          const startConnection = circle.connections.find((c) => c.attach === 'start');
          expect(circle.removeConnection).toHaveBeenCalledExactlyOnceWith(startConnection.line.id);
        } else if (index > 2) {
          expect(ObjectUtils.destroy).toHaveBeenCalledWith(obj);
        }
      });

      expect(canvas.requestRenderAll).toHaveBeenCalledOnce();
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
