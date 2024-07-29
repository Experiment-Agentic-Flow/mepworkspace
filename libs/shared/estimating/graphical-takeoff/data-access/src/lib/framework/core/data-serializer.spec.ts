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
  AnnotationsConstants,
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
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import { AnnotationObjectStyler } from './annotation.object.styler';
import CallbackInvoker from './callback-invoker';
import { SaveAnnotationGroupsCallbackData } from './callback.data';
import DataSerializer from './data-serializer';
import Utilities from './utilities';
import { ObjectUtils } from './utilities.object';
import WorkspaceUtil from './utilities.workspace';

describe('DataSerializer', () => {
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationObjectStyler: AnnotationObjectStyler;
  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let annotationSerializer: AnnotationSerializer;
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

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil);
    spyOnAllFunctions(workspaceUtil);

    CallbackInvoker.invoke = () => {};
    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeSaveAnnotationGroupsCallback');

    spyOn(ObjectUtils, 'generateGuid');

    dataSerializer = TestBed.configureTestingModule({
      providers: [
        {
          provide: AnnotationObjectInfo,
          useValue: annotationObjectInfo,
        },
        {
          provide: AnnotationObjectStyler,
          useValue: annotationObjectStyler,
        },
        {
          provide: AnnotationQuantityProcessor,
          useValue: annotationQuantityProcessor,
        },
        {
          provide: AnnotationSerializer,
          useValue: annotationSerializer,
        },
        {
          provide: Utilities,
          useValue: utilities,
        },
        {
          provide: WorkspaceUtil,
          useValue: workspaceUtil,
        },
      ],
    }).inject(DataSerializer);
  });

  describe('serializeObject', () => {
    beforeEach(() => {
      (annotationSerializer.serializeObject as jasmine.Spy).and.callFake((obj) => ({ id: obj.id, type: obj.type }));
      (ObjectUtils.generateGuid as jasmine.Spy).and.callFake(() => 'test-new-id');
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
      const callbackData: SaveAnnotationGroupsCallbackData = (
        CallbackInvoker.invokeSaveAnnotationGroupsCallback as jasmine.Spy
      ).calls.mostRecent().args[0];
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
      const callbackData: SaveAnnotationGroupsCallbackData = (
        CallbackInvoker.invokeSaveAnnotationGroupsCallback as jasmine.Spy
      ).calls.mostRecent().args[0];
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
      (annotationObjectInfo.getAbsoluteCoords as jasmine.Spy).and.returnValue({ top: -180, left: -50 });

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

      expect(CallbackInvoker.invoke).toHaveBeenCalled();
      const callbackArgs = (CallbackInvoker.invoke as jasmine.Spy).calls.mostRecent().args[0];
      expect(callbackArgs.name).toBe(CANVAS_CALLBACK_NAME.saveLegendPositionCallBack);
      expect(callbackArgs.data).toEqual({ top: -180, left: -50, angle: 0, scaleX: 2, scaleY: 1.5 });
    });
  });

  describe('getSaveAnnotationsCommandData', () => {
    it('should call getQuantities', () => {
      (annotationQuantityProcessor.getQuantities as jasmine.Spy).and.returnValue(<any>{});

      dataSerializer.getSaveAnnotationsCommandData([{ id: '1234' }], [{ id: '5678' }], {});

      expect(annotationQuantityProcessor.getQuantities).toHaveBeenCalled();
    });

    it('should call setObjectSpecialStyle passing in the annotation and setting counted to false and reducing countedCount by one if uncount is true', () => {
      (annotationQuantityProcessor.getQuantities as jasmine.Spy).and.returnValue(<any>{ countedCount: 5 });
      spyOn(dataSerializer, 'serializeObject').and.returnValue(<any>[]);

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
      (annotationQuantityProcessor.getQuantities as jasmine.Spy).and.returnValue(<any>{ countedCount: 5 });
      spyOn(dataSerializer, 'serializeObject').and.returnValue(<any>[]);

      const annotation1 = { id: '1234', counted: true, groupId: '1234', shadow: true, set(param1, param2) {} };
      spyOn(annotation1, 'set');

      const returnedCommand = dataSerializer.getSaveAnnotationsCommandData(
        [annotation1],
        [{ id: '5678' }, { id: '1234' }],
        { unCount: true }
      );

      expect(annotation1.set).toHaveBeenCalledWith('shadow', null);
    });

    it('should set ordinal if recalcOrdinal is true', () => {
      (annotationQuantityProcessor.getQuantities as jasmine.Spy).and.returnValue(<any>{ countedCount: 5 });
      spyOn(dataSerializer, 'serializeObject').and.callFake((obj) => ({ rawShape: JSON.stringify(obj) }));

      const annotation1 = { id: '1234', counted: true, groupId: '1234', shadow: true, set() {}, ordinal: 0 };
      spyOn(annotation1, 'set');

      const returnedCommand = dataSerializer.getSaveAnnotationsCommandData(
        [annotation1],
        [{ id: '5678' }, { id: '1234' }],
        { unCount: true, recalcOrdinal: true }
      );

      const serialized = JSON.parse(returnedCommand.objects[0].rawShape);
      expect(serialized.ordinal).toEqual(1);
    });

    it('should set the multiDrawingLink properties if multiDrawingLink is true', () => {
      (annotationQuantityProcessor.getQuantities as jasmine.Spy).and.returnValue(<any>{
        countedCount: 5,
        countedLength: 10.1,
        countedSegments: 8,
      });
      spyOn(dataSerializer, 'serializeObject').and.callFake((obj) => ({ rawShape: JSON.stringify(obj) }));

      const annotation1 = {
        id: '1234',
        counted: true,
        groupId: '1234',
        shadow: true,
        drawingId: 'draw_1',
        set() {},
        ordinal: 0,
        multiDrawingLink: {
          allCounts: {
            test: {
              revisionId: 'draw_1',
              length: 0,
              count: 0,
              segment: 0,
              groupId: '1234',
            },
          },
        },
      };
      spyOn(annotation1, 'set');

      const returnedCommand = dataSerializer.getSaveAnnotationsCommandData(
        [annotation1],
        [{ id: '5678' }, { id: '1234', groupId: '1234' }],
        { unCount: true, recalcOrdinal: true }
      );

      const serialized = JSON.parse(returnedCommand.objects[0].rawShape);
      expect(serialized.multiDrawingLink).toEqual({
        allCounts: {
          test: {
            revisionId: 'draw_1',
            length: 10.1,
            count: 4,
            segment: 8,
            groupId: '1234',
          },
        },
      });
    });

    it('should not set allCounts properties if multiDrawingLink is true but the drawingId does not match the revisionId', () => {
      (annotationQuantityProcessor.getQuantities as jasmine.Spy).and.returnValue(<any>{
        countedCount: 5,
        countedLength: 10.1,
        countedSegments: 8,
      });
      spyOn(dataSerializer, 'serializeObject').and.callFake((obj) => ({ rawShape: JSON.stringify(obj) }));

      const annotation1 = {
        id: '1234',
        counted: true,
        groupId: '1234',
        shadow: true,
        drawingId: 'draw_1',
        set() {},
        ordinal: 0,
        multiDrawingLink: {
          allCounts: {
            test: {
              revisionId: 'not_draw_id',
              length: 0,
              count: 0,
              segment: 0,
            },
          },
        },
      };
      spyOn(annotation1, 'set');

      const returnedCommand = dataSerializer.getSaveAnnotationsCommandData(
        [annotation1],
        [{ id: '5678' }, { id: '1234' }],
        { unCount: true, recalcOrdinal: true }
      );

      const serialized = JSON.parse(returnedCommand.objects[0].rawShape);
      expect(serialized.multiDrawingLink).toEqual({
        allCounts: {
          test: {
            revisionId: 'not_draw_id',
            length: 0,
            count: 0,
            segment: 0,
          },
        },
      });
    });

    it('should return a command object with all properties set except viewport if annotation grouptype is not linked view', () => {
      (annotationQuantityProcessor.getQuantities as jasmine.Spy).and.returnValue(<any>{
        countedCount: 5,
        countedLength: 10.1,
        countedSegments: 8,
      });
      spyOn(dataSerializer, 'serializeObject').and.callFake((obj) => obj);

      ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
      spyOn(ActiveCanvas.backgroundCanvas, 'getCanvasPanZoom');

      const annotation1 = {
        id: '1234',
        counted: true,
        groupId: '1234',
        shadow: true,
        drawingId: 'draw_1',
        set() {},
        ordinal: 0,
        multiDrawingLink: {
          allCounts: {
            test: {
              revisionId: 'draw_1',
              length: 0,
              count: 0,
              segment: 0,
              groupId: '1234',
            },
          },
        },
      };
      spyOn(annotation1, 'set');

      const returnedCommand = dataSerializer.getSaveAnnotationsCommandData(
        [annotation1],
        [{ id: '5678' }, { id: '1234', groupId: '1234' }],
        { unCount: true, recalcOrdinal: true }
      );

      expect(returnedCommand.objects[0]).toEqual(
        jasmine.objectContaining({
          id: '1234',
          counted: false,
          groupId: '1234',
          shadow: true,
          drawingId: 'draw_1',
          ordinal: 1,
          multiDrawingLink: {
            allCounts: {
              test: { revisionId: 'draw_1', length: 10.1, count: 4, segment: 8, groupId: '1234' },
            },
          },
        })
      );
      expect(returnedCommand.options).toEqual(<any>{ unCount: true, recalcOrdinal: true });
      expect(returnedCommand.groupCount).toEqual(<any>{ countedCount: 4, countedLength: 10.1, countedSegments: 8 });
      expect(returnedCommand.viewport).toEqual(null);
      expect(ActiveCanvas.backgroundCanvas.getCanvasPanZoom).not.toHaveBeenCalled();
    });

    it('should set the viewport property if annotations group type is linkedView', () => {
      (annotationQuantityProcessor.getQuantities as jasmine.Spy).and.returnValue(<any>{
        countedCount: 5,
        countedLength: 10.1,
        countedSegments: 8,
      });

      ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
      spyOn(ActiveCanvas.backgroundCanvas, 'getCanvasPanZoom').and.returnValue({
        zoomValue: 1.2,
        absolutePanX: 159.36,
        absolutePanY: -256.78,
      });

      spyOn(dataSerializer, 'serializeObject').and.callFake((obj) => obj);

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
      spyOn(annotation1, 'set');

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
      spyOn(dataSerializer, 'getSaveAnnotationsCommandData').and.returnValue(<any>{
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
      const callbackData: SaveAnnotationGroupsCallbackData = (
        CallbackInvoker.invokeSaveAnnotationGroupsCallback as jasmine.Spy
      ).calls.mostRecent().args[0];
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
      it('should call resizeToTextWidth for sticky note annotations', () => {
        const annotation = { groupType: AnnotationGroupType.note } as FabricNoteAnnotation;
        annotation.resizeToTextWidth = jasmine.createSpy('resizeToTextWidth');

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

        expect(annotation.resizeToTextWidth).toHaveBeenCalledBefore(CallbackInvoker.invokeSaveAnnotationGroupsCallback);
      });
    });
  });

  it('should invoke separate callback for legend', () => {
    spyOn(dataSerializer, 'getSaveAnnotationsCommandData').and.returnValue(<any>{
      objects: [{ id: '12345' }],
      options: { test: 'test123' },
    });
    (annotationObjectInfo.getAbsoluteCoords as jasmine.Spy).and.returnValue({ top: 10, left: 20 });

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

    expect(CallbackInvoker.invoke).toHaveBeenCalled();
    const callbackData = (CallbackInvoker.invoke as jasmine.Spy).calls.mostRecent().args[0];
    expect(callbackData.name).toBe(CANVAS_CALLBACK_NAME.saveLegendPositionCallBack);
    expect(callbackData.data).toEqual({ top: 10, left: 20, angle: 30, scaleX: 4, scaleY: 5 });
  });

  describe('updateAndSaveCollidingObjects', () => {
    it('should update the annotations inside workspace', () => {
      const workspace = { groupType: AnnotationsConstants.GROUP_TYPE.rectangle };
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
      (workspaceUtil.getCollidingObjects as jasmine.Spy).and.returnValue(collidingObjects);
      (workspaceUtil.updateWorkspaceOnObjects as jasmine.Spy).and.returnValue(objectsToSave);
      spyOn(dataSerializer, 'saveObjects');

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
      (workspaceUtil.getCollidingObjects as jasmine.Spy).and.returnValue(collidingObjects);
      (workspaceUtil.updateWorkspaceOnObjects as jasmine.Spy).and.returnValue(objectsToSave);
      spyOn(dataSerializer, 'saveObjects');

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
      const workspace = { groupType: AnnotationsConstants.GROUP_TYPE.rectangle };
      const collidingObjects = null;
      const objectsToSave = null;
      (workspaceUtil.getCollidingObjects as jasmine.Spy).and.returnValue(collidingObjects);
      (workspaceUtil.updateWorkspaceOnObjects as jasmine.Spy).and.returnValue(objectsToSave);
      spyOn(dataSerializer, 'saveObjects');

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
      const workspace = { groupType: AnnotationsConstants.GROUP_TYPE.rectangle };
      const collidingObjects = [
        { type: AnnotationType.line },
        { type: AnnotationType.circle },
        { type: AnnotationType.circle },
      ];
      const objectsToSave = null;
      (workspaceUtil.getCollidingObjects as jasmine.Spy).and.returnValue(collidingObjects);
      (workspaceUtil.updateWorkspaceOnObjects as jasmine.Spy).and.returnValue(objectsToSave);
      spyOn(dataSerializer, 'saveObjects');

      dataSerializer.updateAndSaveCollidingObjects(workspace);

      expect(workspaceUtil.getCollidingObjects).toHaveBeenCalled();
      expect(workspaceUtil.updateWorkspaceOnObjects).toHaveBeenCalled();
      expect(dataSerializer.saveObjects).not.toHaveBeenCalled();
    });

    it('should return if no objects to save', () => {
      const workspace = { groupType: AnnotationsConstants.GROUP_TYPE.rectangle };
      const collidingObjects = [
        { type: AnnotationType.line },
        { type: AnnotationType.circle },
        { type: AnnotationType.circle },
      ];
      const objectsToSave = new Set();
      (workspaceUtil.getCollidingObjects as jasmine.Spy).and.returnValue(collidingObjects);
      (workspaceUtil.updateWorkspaceOnObjects as jasmine.Spy).and.returnValue(objectsToSave);
      spyOn(dataSerializer, 'saveObjects');

      dataSerializer.updateAndSaveCollidingObjects(workspace);

      expect(workspaceUtil.getCollidingObjects).toHaveBeenCalled();
      expect(workspaceUtil.updateWorkspaceOnObjects).toHaveBeenCalled();
      expect(dataSerializer.saveObjects).not.toHaveBeenCalled();
    });
  });
});
