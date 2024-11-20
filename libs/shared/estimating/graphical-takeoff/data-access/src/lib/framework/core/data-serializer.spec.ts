import { TestBed } from '@angular/core/testing';
import {
  ActionType,
  AnnotationGroupType,
  AnnotationType,
  CrudOperation,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationQuantityProcessor,
  AnnotationSerializer,
} from '@hcworkspace/shared/estimating/annotations/util';
import {
  CANVAS_CALLBACK_NAME,
  FABRIC_LEGEND_GROUP_ID,
  FABRIC_LEGEND_ID,
  FabricArrowAnnotation,
  FabricLegend,
  FabricNoteAnnotation,
  FabricObjectWith,
  FabricRectangleAnnotation,
  MiscFabricGroupType,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { AnnotationObjectStyler } from './annotation.object.styler';
import CallbackInvoker from './callback-invoker';
import { SaveAnnotationGroupsCallbackData } from './callback.data';
import DataSerializer from './data-serializer';
import Utilities from './utilities';
import { ObjectUtils } from './utilities.object';
import WorkspaceUtil from './utilities.workspace';
import { LegendProcessor } from '../legend/legend.processor';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { signal } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

describe('DataSerializer', () => {
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationObjectStyler: AnnotationObjectStyler;
  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let annotationSerializer: AnnotationSerializer;
  let legendProcessor: LegendProcessor;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let dataSerializer: DataSerializer;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;

  beforeEach(() => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    annotationObjectStyler = MockService(AnnotationObjectStyler);
    spyOnAllFunctions(annotationObjectStyler);

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor);
    spyOnAllFunctions(annotationQuantityProcessor);

    annotationSerializer = MockService(AnnotationSerializer);
    spyOnAllFunctions(annotationSerializer);

    legendProcessor = MockService(LegendProcessor);
    spyOnAllFunctions(legendProcessor);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get loadedDrawing() {
        return signal(undefined);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil);
    spyOnAllFunctions(workspaceUtil);

    CallbackInvoker.invoke = () => {};
    jest.spyOn(CallbackInvoker, 'invoke');
    jest.spyOn(CallbackInvoker, 'invokeSaveAnnotationGroupsCallback');

    jest.spyOn(ObjectUtils, 'generateGuid');

    dataSerializer = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationObjectStyler, useValue: annotationObjectStyler },
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessor },
        { provide: AnnotationSerializer, useValue: annotationSerializer },
        { provide: LegendProcessor, useValue: legendProcessor },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
      ],
    }).inject(DataSerializer);
  });

  describe('serializeObject', () => {
    beforeEach(() => {
      annotationSerializer.serializeObject = jest.fn().mockImplementation((obj) => ({ id: obj.id, type: obj.type }));
      ObjectUtils.generateGuid = jest.fn().mockImplementation(() => 'test-new-id');
    });

    it('should return serialized object with new id if not already set', () => {
      const obj = { type: 'circle', foo: 'bar' };
      const result = dataSerializer.serializeObject(obj);
      expect(result).toEqual({ id: 'test-new-id', type: 'circle' } as any);
    });

    it('should return serialized object with existing id if already set', () => {
      const obj = { id: 'test-existing-id', type: 'circle', foo: 'bar' };
      const result = dataSerializer.serializeObject(obj);
      expect(result).toEqual({ id: 'test-existing-id', type: 'circle' } as any);
    });
  });

  describe('saveObjects', () => {
    it('should set default options', () => {
      dataSerializer.saveObjects([{} as FabricArrowAnnotation], {});

      expect(CallbackInvoker.invokeSaveAnnotationGroupsCallback).toHaveBeenCalled();
      const callbackData: SaveAnnotationGroupsCallbackData = jest.spyOn(
        CallbackInvoker,
        'invokeSaveAnnotationGroupsCallback'
      ).mock.lastCall[0];
      const options = callbackData?.objects[0]?.command?.options;
      expect(options).toBeDefined();
      expect(options.isNew).toBe(false);
      expect(options.unCount).toBe(false);
      expect(options.notify).toBe(false);
      expect(options.context).toBe(null);
      expect(options.recalcOrdinal).toBe(false);
      expect(options.runEnded).toBe(false);
    });

    it('should set default values for unspecified options', () => {
      dataSerializer.saveObjects([{} as FabricRectangleAnnotation], { notify: true });

      expect(CallbackInvoker.invokeSaveAnnotationGroupsCallback).toHaveBeenCalled();
      const callbackData: SaveAnnotationGroupsCallbackData = jest.spyOn(
        CallbackInvoker,
        'invokeSaveAnnotationGroupsCallback'
      ).mock.lastCall[0];
      const options = callbackData?.objects[0]?.command?.options;
      expect(options).toBeDefined();
      expect(options.isNew).toBe(false);
      expect(options.unCount).toBe(false);
      expect(options.notify).toBe(true);
      expect(options.context).toBe(null);
      expect(options.recalcOrdinal).toBe(false);
      expect(options.runEnded).toBe(false);
    });

    it('should involve save legend position callback if object group type is legend', () => {
      annotationObjectInfo.getAbsoluteCoords = jest.fn().mockReturnValue({ top: -180, left: -50 });
      const loadedDrawing = signal({ id: 'drawingId' } as Drawing);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawing').mockImplementation(loadedDrawing);

      dataSerializer.saveObjects(
        [
          {
            top: -180,
            left: -50,
            angle: 0,
            scaleX: 2,
            scaleY: 1.5,
            groupType: MiscFabricGroupType.legend,
          } as FabricLegend,
        ],
        {
          notify: true,
        }
      );

      expect(legendProcessor.saveLegendPosition).toHaveBeenCalledWith(
        { top: -180, left: -50, angle: 0, scaleX: 2, scaleY: 1.5 },
        loadedDrawing()
      );
    });
  });

  describe('getSaveAnnotationsCommandData', () => {
    it('should call getQuantities', () => {
      annotationQuantityProcessor.getQuantities = jest.fn().mockReturnValue(<any>{});

      dataSerializer.getSaveAnnotationsCommandData([{ id: '1234' }], [{ id: '5678' }], {});

      expect(annotationQuantityProcessor.getQuantities).toHaveBeenCalled();
    });

    it('should call setObjectSpecialStyle passing in the annotation and setting counted to false and reducing countedCount by one if uncount is true', () => {
      annotationQuantityProcessor.getQuantities = jest.fn().mockReturnValue(<any>{ countedCount: 5 });
      jest.spyOn(dataSerializer, 'serializeObject').mockReturnValue(<any>[]);

      const returnedCommand = dataSerializer.getSaveAnnotationsCommandData(
        [{ id: '1234', counted: true, groupId: '1234' }],
        [{ id: '5678' }, { id: '1234' }],
        { unCount: true }
      );

      expect(dataSerializer.serializeObject).toHaveBeenCalledWith({ id: '1234', counted: false, groupId: '1234' });
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalled();
      expect(returnedCommand.groupCount.countedCount).toEqual(4);
    });

    it('should set shadow to null, if annotation has a shadow', () => {
      annotationQuantityProcessor.getQuantities = jest.fn().mockReturnValue(<any>{ countedCount: 5 });
      jest.spyOn(dataSerializer, 'serializeObject').mockReturnValue(<any>[]);

      const annotation1 = { id: '1234', counted: true, groupId: '1234', shadow: true, set(param1, param2) {} };
      jest.spyOn(annotation1, 'set');

      const returnedCommand = dataSerializer.getSaveAnnotationsCommandData(
        [annotation1],
        [{ id: '5678' }, { id: '1234' }],
        { unCount: true }
      );

      expect(annotation1.set).toHaveBeenCalledWith('shadow', null);
    });

    it('should set ordinal if recalcOrdinal is true', () => {
      annotationQuantityProcessor.getQuantities = jest.fn().mockReturnValue(<any>{ countedCount: 5 });
      jest.spyOn(dataSerializer, 'serializeObject').mockImplementation((obj) => ({ rawShape: JSON.stringify(obj) }));

      const annotation1 = { id: '1234', counted: true, groupId: '1234', shadow: true, set() {}, ordinal: 0 };
      jest.spyOn(annotation1, 'set');

      const returnedCommand = dataSerializer.getSaveAnnotationsCommandData(
        [annotation1],
        [{ id: '5678' }, { id: '1234' }],
        { unCount: true, recalcOrdinal: true }
      );

      const serialized = JSON.parse(returnedCommand.objects[0].rawShape);
      expect(serialized.ordinal).toEqual(1);
    });

    it('should set the multiDrawingLink properties if multiDrawingLink is true', () => {
      annotationQuantityProcessor.getQuantities = jest.fn().mockReturnValue(<any>{
        countedCount: 5,
        countedLength: 10.1,
        countedSegments: 8,
      });
      jest.spyOn(dataSerializer, 'serializeObject').mockImplementation((obj) => ({ rawShape: JSON.stringify(obj) }));

      const annotation1 = {
        id: '1234',
        counted: true,
        groupId: '1234',
        shadow: true,
        drawingId: 'draw_1',
        set() {},
        ordinal: 0,
        multiDrawingLink: {
          allCounts: [
            {
              revisionId: 'draw_1',
              length: 0,
              count: 0,
              segment: 0,
              groupId: '1234',
            },
          ],
        },
      };
      jest.spyOn(annotation1, 'set');

      const returnedCommand = dataSerializer.getSaveAnnotationsCommandData(
        [annotation1],
        [{ id: '5678' }, { id: '1234', groupId: '1234' }],
        { unCount: true, recalcOrdinal: true }
      );

      const serialized = JSON.parse(returnedCommand.objects[0].rawShape);
      expect(serialized.multiDrawingLink).toEqual({
        allCounts: [
          {
            revisionId: 'draw_1',
            length: 10.1,
            count: 4,
            segment: 8,
            groupId: '1234',
          },
        ],
      });
    });

    it('should not set allCounts properties if multiDrawingLink is true but the drawingId does not match the revisionId', () => {
      annotationQuantityProcessor.getQuantities = jest.fn().mockReturnValue(<any>{
        countedCount: 5,
        countedLength: 10.1,
        countedSegments: 8,
      });
      jest.spyOn(dataSerializer, 'serializeObject').mockImplementation((obj) => ({ rawShape: JSON.stringify(obj) }));

      const annotation1 = {
        id: '1234',
        counted: true,
        groupId: '1234',
        shadow: true,
        drawingId: 'draw_1',
        set() {},
        ordinal: 0,
        multiDrawingLink: {
          allCounts: [
            {
              revisionId: 'not_draw_id',
              length: 0,
              count: 0,
              segment: 0,
            },
          ],
        },
      };
      jest.spyOn(annotation1, 'set');

      const returnedCommand = dataSerializer.getSaveAnnotationsCommandData(
        [annotation1],
        [{ id: '5678' }, { id: '1234' }],
        { unCount: true, recalcOrdinal: true }
      );

      const serialized = JSON.parse(returnedCommand.objects[0].rawShape);
      expect(serialized.multiDrawingLink).toEqual({
        allCounts: [
          {
            revisionId: 'not_draw_id',
            length: 0,
            count: 0,
            segment: 0,
          },
        ],
      });
    });

    it('should return a command object with all properties set except viewport if annotation grouptype is not linked view', () => {
      annotationQuantityProcessor.getQuantities = jest.fn().mockReturnValue(<any>{
        countedCount: 5,
        countedLength: 10.1,
        countedSegments: 8,
      });
      jest.spyOn(dataSerializer, 'serializeObject').mockImplementation((obj) => obj);

      ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
      jest.spyOn(ActiveCanvas.backgroundCanvas, 'getCanvasPanZoom');

      const annotation1 = {
        id: '1234',
        counted: true,
        groupId: '1234',
        shadow: true,
        drawingId: 'draw_1',
        set() {},
        ordinal: 0,
        multiDrawingLink: {
          allCounts: [
            {
              revisionId: 'draw_1',
              length: 0,
              count: 0,
              segment: 0,
              groupId: '1234',
            },
          ],
        },
      };
      jest.spyOn(annotation1, 'set');

      const returnedCommand = dataSerializer.getSaveAnnotationsCommandData(
        [annotation1],
        [{ id: '5678' }, { id: '1234', groupId: '1234' }],
        { unCount: true, recalcOrdinal: true }
      );

      expect(returnedCommand.objects[0]).toEqual(
        expect.objectContaining({
          id: '1234',
          counted: false,
          groupId: '1234',
          shadow: true,
          drawingId: 'draw_1',
          ordinal: 1,
          multiDrawingLink: {
            allCounts: [{ revisionId: 'draw_1', length: 10.1, count: 4, segment: 8, groupId: '1234' }],
          },
        })
      );
      expect(returnedCommand.options).toEqual(<any>{ unCount: true, recalcOrdinal: true });
      expect(returnedCommand.groupCount).toEqual(<any>{ countedCount: 4, countedLength: 10.1, countedSegments: 8 });
      expect(returnedCommand.viewport).toEqual(null);
      expect(ActiveCanvas.backgroundCanvas.getCanvasPanZoom).not.toHaveBeenCalled();
    });

    it('should set the viewport property if annotations group type is linkedView', () => {
      annotationQuantityProcessor.getQuantities = jest.fn().mockReturnValue(<any>{
        countedCount: 5,
        countedLength: 10.1,
        countedSegments: 8,
      });

      ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
      jest.spyOn(ActiveCanvas.backgroundCanvas, 'getCanvasPanZoom').mockReturnValue({
        zoomValue: 1.2,
        absolutePanX: 159.36,
        absolutePanY: -256.78,
      });

      jest.spyOn(dataSerializer, 'serializeObject').mockImplementation((obj) => obj);

      const annotation1 = {
        id: '1234',
        counted: true,
        groupId: '1234',
        shadow: true,
        drawingId: 'draw_1',
        set() {},
        ordinal: 0,
        groupType: 'linkedView',
      };
      jest.spyOn(annotation1, 'set');

      const returnedCommand = dataSerializer.getSaveAnnotationsCommandData(
        [annotation1],
        [{ id: '5678' }, { id: '1234', groupId: '1234' }],
        { unCount: true, recalcOrdinal: true }
      );

      expect(ActiveCanvas.backgroundCanvas.getCanvasPanZoom).toHaveBeenCalled();
      expect(returnedCommand.viewport).toEqual({
        zoomValue: 1.2,
        absolutePanX: 159.36,
        absolutePanY: -256.78,
      });
    });
  });

  describe('saveAnnotationGroups', () => {
    it('should invoke save annotation groups callback', () => {
      jest.spyOn(dataSerializer, 'getSaveAnnotationsCommandData').mockReturnValue(<any>{
        objects: [{ id: '12345' }],
        options: { test: 'test123' },
      });

      const annotationGroupSaveObjects = [
        {
          group: [{ groupId: 'test1' }, { groupId: 'test1' }] as FabricObjectWith<'groupId'>[],
          crudOperation: CrudOperation.save,
        },
      ];
      const saveOptions = { isNew: false, unCount: false, notify: true, context: null, actionType: ActionType.split };

      dataSerializer.saveAnnotationGroups(annotationGroupSaveObjects, saveOptions);

      expect(CallbackInvoker.invokeSaveAnnotationGroupsCallback).toHaveBeenCalled();
      const callbackData: SaveAnnotationGroupsCallbackData = jest.spyOn(
        CallbackInvoker,
        'invokeSaveAnnotationGroupsCallback'
      ).mock.lastCall[0];
      expect(callbackData.objects).toEqual([
        {
          command: {
            objects: [{ id: '12345' }],
            options: { test: 'test123' },
          } as any,
          crudOperation: CrudOperation.save,
        },
      ]);
      expect(callbackData.options).toEqual({ actionType: ActionType.split });
    });

    describe('applyChangesBeforeSave', () => {
      beforeEach(() => {
        jest.clearAllMocks();
      });
      it('should call resizeToTextWidth for sticky note annotations', () => {
        const annotation = { groupType: AnnotationGroupType.note } as FabricNoteAnnotation;
        annotation.resizeToTextWidth = jest.fn().mockName('resizeToTextWidth');
        jest.spyOn(CallbackInvoker, 'invokeSaveAnnotationGroupsCallback');

        dataSerializer.saveAnnotationGroups(
          [
            {
              group: [annotation],
              crudOperation: CrudOperation.save,
            },
          ],
          {
            isNew: false,
            unCount: false,
            notify: true,
            context: null,
          }
        );

        expect(annotation.resizeToTextWidth).toHaveBeenCalledBefore(
          jest.spyOn(CallbackInvoker, 'invokeSaveAnnotationGroupsCallback')
        );
      });
    });
  });

  it('should invoke separate callback for legend', () => {
    jest.spyOn(dataSerializer, 'getSaveAnnotationsCommandData').mockReturnValue(<any>{
      objects: [{ id: '12345' }],
      options: { test: 'test123' },
    });
    (annotationObjectInfo.getAbsoluteCoords as jest.Mock).mockReturnValue({ top: 10, left: 20 });
    const loadedDrawing = signal({ id: 'drawingId' } as Drawing);
    jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawing').mockImplementation(loadedDrawing);

    const annotationGroupSaveObjects = [
      {
        group: [
          {
            id: FABRIC_LEGEND_ID,
            groupId: FABRIC_LEGEND_GROUP_ID,
            groupType: MiscFabricGroupType.legend,
            top: 11,
            left: 22,
            angle: 30,
            scaleX: 4,
            scaleY: 5,
          } as FabricLegend,
        ],
        crudOperation: CrudOperation.save,
      },
    ];

    dataSerializer.saveAnnotationGroups(annotationGroupSaveObjects, {});

    expect(legendProcessor.saveLegendPosition).toHaveBeenCalledWith(
      { top: 10, left: 20, angle: 30, scaleX: 4, scaleY: 5 },
      loadedDrawing()
    );
  });

  describe('updateAndSaveCollidingObjects', () => {
    it('should update the annotations inside workspace', () => {
      const workspace = { groupType: AnnotationGroupType.rectangle };
      const collidingObjects = [
        { type: AnnotationType.line },
        { type: AnnotationType.circle },
        { type: AnnotationType.circle },
      ];
      const objectsToSave = [
        { type: AnnotationType.line },
        { type: AnnotationType.circle },
        { type: AnnotationType.circle },
      ] as FabricObjectWith<'groupId'>[];
      workspaceUtil.getCollidingObjects = jest.fn().mockReturnValue(collidingObjects);
      workspaceUtil.updateWorkspaceOnObjects = jest.fn().mockReturnValue(objectsToSave);
      jest.spyOn(dataSerializer, 'saveObjects');

      dataSerializer.updateAndSaveCollidingObjects(workspace);

      expect(workspaceUtil.getCollidingObjects).toHaveBeenCalled();
      expect(workspaceUtil.updateWorkspaceOnObjects).toHaveBeenCalled();
      expect(dataSerializer.saveObjects).toHaveBeenCalledWith(objectsToSave, {
        isNew: false,
        unCount: false,
        notify: true,
        context: null,
        recalcOrdinal: true,
      });
    });

    it('should return if no workspace', () => {
      const workspace = null;
      const collidingObjects = [
        { type: AnnotationType.line },
        { type: AnnotationType.circle },
        { type: AnnotationType.circle },
      ];
      const objectsToSave = [
        { type: AnnotationType.line },
        { type: AnnotationType.circle },
        { type: AnnotationType.circle },
      ] as FabricObjectWith<'groupId'>[];
      workspaceUtil.getCollidingObjects = jest.fn().mockReturnValue(collidingObjects);
      workspaceUtil.updateWorkspaceOnObjects = jest.fn().mockReturnValue(objectsToSave);
      jest.spyOn(dataSerializer, 'saveObjects');

      dataSerializer.updateAndSaveCollidingObjects(workspace);

      expect(workspaceUtil.getCollidingObjects).not.toHaveBeenCalled();
      expect(workspaceUtil.updateWorkspaceOnObjects).not.toHaveBeenCalled();
      expect(dataSerializer.saveObjects).not.toHaveBeenCalledWith(objectsToSave, {
        isNew: false,
        unCount: false,
        notify: true,
        context: null,
        recalcOrdinal: true,
      });
    });

    it('should return if no annotations inside workspace', () => {
      const workspace = { groupType: AnnotationGroupType.rectangle };
      const collidingObjects = null;
      const objectsToSave = null;
      workspaceUtil.getCollidingObjects = jest.fn().mockReturnValue(collidingObjects);
      workspaceUtil.updateWorkspaceOnObjects = jest.fn().mockReturnValue(objectsToSave);
      jest.spyOn(dataSerializer, 'saveObjects');

      dataSerializer.updateAndSaveCollidingObjects(workspace);

      expect(workspaceUtil.getCollidingObjects).toHaveBeenCalled();
      expect(workspaceUtil.updateWorkspaceOnObjects).not.toHaveBeenCalled();
      expect(dataSerializer.saveObjects).not.toHaveBeenCalledWith(objectsToSave, {
        isNew: false,
        unCount: false,
        notify: true,
        context: null,
        recalcOrdinal: true,
      });
    });

    it('should return if objects in nullify state', () => {
      const workspace = { groupType: AnnotationGroupType.rectangle };
      const collidingObjects = [
        { type: AnnotationType.line },
        { type: AnnotationType.circle },
        { type: AnnotationType.circle },
      ];
      const objectsToSave = null;
      workspaceUtil.getCollidingObjects = jest.fn().mockReturnValue(collidingObjects);
      workspaceUtil.updateWorkspaceOnObjects = jest.fn().mockReturnValue(objectsToSave);
      jest.spyOn(dataSerializer, 'saveObjects');

      dataSerializer.updateAndSaveCollidingObjects(workspace);

      expect(workspaceUtil.getCollidingObjects).toHaveBeenCalled();
      expect(workspaceUtil.updateWorkspaceOnObjects).toHaveBeenCalled();
      expect(dataSerializer.saveObjects).not.toHaveBeenCalled();
    });

    it('should return if no objects to save', () => {
      const workspace = { groupType: AnnotationGroupType.rectangle };
      const collidingObjects = [
        { type: AnnotationType.line },
        { type: AnnotationType.circle },
        { type: AnnotationType.circle },
      ];
      const objectsToSave = new Set();
      workspaceUtil.getCollidingObjects = jest.fn().mockReturnValue(collidingObjects);
      workspaceUtil.updateWorkspaceOnObjects = jest.fn().mockReturnValue(objectsToSave);
      jest.spyOn(dataSerializer, 'saveObjects');

      dataSerializer.updateAndSaveCollidingObjects(workspace);

      expect(workspaceUtil.getCollidingObjects).toHaveBeenCalled();
      expect(workspaceUtil.updateWorkspaceOnObjects).toHaveBeenCalled();
      expect(dataSerializer.saveObjects).not.toHaveBeenCalled();
    });
  });
});
