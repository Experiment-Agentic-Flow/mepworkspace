import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  CrudOperation,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationQuantityProcessor,
  AnnotationSerializer,
  SerializedAnnotationObject,
} from '@hcworkspace/shared/estimating/annotations/util';
import { Drawing, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import {
  FABRIC_LEGEND_GROUP_ID,
  FABRIC_LEGEND_ID,
  FabricAnnotation,
  FabricLegend,
  FabricNoteAnnotation,
  FabricObjectWith,
  MiscFabricGroupType,
  MultiPageRunInfo,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { LegendProcessor } from '../legend/legend.processor';
import { FabricAction } from '../models/fabric-action.enum';
import AnnotationSaveProcessor from './annotation-save-processor';
import { AnnotationObjectStyler } from './annotation.object.styler';
import Utilities from './utilities';
import { ObjectUtils } from './utilities.object';
import WorkspaceUtil from './utilities.workspace';

describe('AnnotationSaveProcessor', () => {
  let annotationsApi: AnnotationsApi;
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationObjectStyler: AnnotationObjectStyler;
  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let annotationSerializer: AnnotationSerializer;
  let estimatesApi: EstimatesApi;
  let legendProcessor: LegendProcessor;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let annotationSaveProcessor: AnnotationSaveProcessor;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;

  beforeEach(() => {
    annotationsApi = MockService(AnnotationsApi, {
      handleGroupPersistence: jest.fn(),
      updateLinkedViewAnnotation: jest.fn(),
      setPendingAnnotationGroups: jest.fn(),
      commitPendingAnnotationGroupsByMultiPageId: jest.fn(),
    });
    spyOnAllFunctions(annotationsApi);

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    annotationObjectStyler = MockService(AnnotationObjectStyler);
    spyOnAllFunctions(annotationObjectStyler);

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor);
    spyOnAllFunctions(annotationQuantityProcessor);

    annotationSerializer = MockService(AnnotationSerializer);
    spyOnAllFunctions(annotationSerializer);

    estimatesApi = MockService(EstimatesApi, {
      get selectedEstimateId() {
        return signal(undefined);
      },
      selectedSubJob: signal(undefined),
    });
    spyOnAllFunctions(estimatesApi);

    legendProcessor = MockService(LegendProcessor);
    spyOnAllFunctions(legendProcessor);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get loadedDrawing() {
        return signal(undefined);
      },
      get loadedDrawingId() {
        return signal(undefined);
      },
      get multiPageRunInfo() {
        return signal(undefined);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil);
    spyOnAllFunctions(workspaceUtil);

    jest.spyOn(ObjectUtils, 'generateGuid');

    annotationSaveProcessor = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationObjectStyler, useValue: annotationObjectStyler },
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessor },
        { provide: AnnotationSerializer, useValue: annotationSerializer },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: LegendProcessor, useValue: legendProcessor },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
      ],
    }).inject(AnnotationSaveProcessor);
  });

  describe('serializeObject', () => {
    beforeEach(() => {
      annotationSerializer.serializeObject = jest.fn().mockImplementation((obj) => ({ id: obj.id, type: obj.type }));
      ObjectUtils.generateGuid = jest.fn().mockImplementation(() => 'test-new-id');
    });

    it('should return serialized object with new id if not already set', () => {
      const obj = { type: 'circle', foo: 'bar' };
      const result = annotationSaveProcessor.serializeObject(obj);
      expect(result).toEqual({ id: 'test-new-id', type: 'circle' } as any);
    });

    it('should return serialized object with existing id if already set', () => {
      const obj = { id: 'test-existing-id', type: 'circle', foo: 'bar' };
      const result = annotationSaveProcessor.serializeObject(obj);
      expect(result).toEqual({ id: 'test-existing-id', type: 'circle' } as any);
    });
  });

  describe('saveObjects', () => {
    it('should involve save legend position callback if object group type is legend', () => {
      annotationObjectInfo.getAbsoluteCoords = jest.fn().mockReturnValue({ top: -180, left: -50 });
      const loadedDrawing = signal({ id: 'drawingId' } as Drawing);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawing').mockImplementation(loadedDrawing);

      annotationSaveProcessor.saveObjects(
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
          actionType: ActionType.includeLength,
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

      const mockGroupedAnnotations = [{ id: 'anno1', drawingId: 'd1', groupId: 'g1' }] as FabricAnnotation[];
      const mockOtherGroups: Record<string, FabricObjectWith<'groupId'>[]> = {
        group1: [
          {
            id: 'a1',
            groupId: 'group1',
            drawingId: 'd1',
            groupType: AnnotationGroupType.lengthTakeoff,
          } as FabricObjectWith<'groupId'>,
        ],
        group2: [
          {
            id: 'a2',
            groupId: 'group2',
            drawingId: 'd1',
            groupType: AnnotationGroupType.manualCountTakeoff,
          } as FabricObjectWith<'groupId'>,
        ],
      };
      const mockObjectsToSave = [{ id: 'obj1' }] as FabricObjectWith<'groupId'>[];
      const mockOptions = { actionType: ActionType.addPoint };

      annotationSaveProcessor.getSaveAnnotationsCommandData(
        mockGroupedAnnotations,
        mockOtherGroups,
        mockObjectsToSave,
        mockOptions
      );

      expect(annotationQuantityProcessor.getQuantities).toHaveBeenCalledTimes(1);
      expect(annotationQuantityProcessor.getQuantities).toHaveBeenCalledWith(mockGroupedAnnotations);
    });

    it('should call setObjectSpecialStyle passing in the annotation and setting counted to false and reducing countedCount by one if uncount is true', () => {
      annotationQuantityProcessor.getQuantities = jest.fn().mockReturnValue(<any>{ countedCount: 5 });
      jest.spyOn(annotationSaveProcessor, 'serializeObject').mockReturnValue(<any>[]);

      const mockGroupedAnnotations = [
        {
          id: '1234',
          counted: true,
          groupId: '1234',
          groupType: AnnotationGroupType.lengthTakeoff,
        } as FabricAnnotation,
      ];
      const mockOtherGroups: Record<string, FabricObjectWith<'groupId'>[]> = {
        group1: [
          {
            id: 'a1',
            groupId: 'group1',
            drawingId: 'd1',
            groupType: AnnotationGroupType.lengthTakeoff,
          } as FabricObjectWith<'groupId'>,
        ],
        group2: [
          {
            id: 'a2',
            groupId: 'group2',
            drawingId: 'd1',
            groupType: AnnotationGroupType.manualCountTakeoff,
          } as FabricObjectWith<'groupId'>,
        ],
      };
      const mockObjectsToSave = [{ id: '5678' }, { id: '1234' }] as FabricObjectWith<'groupId'>[];
      const mockOptions = { unCount: true, actionType: ActionType.includeLength };

      const returnedCommand = annotationSaveProcessor.getSaveAnnotationsCommandData(
        mockGroupedAnnotations,
        mockOtherGroups,
        mockObjectsToSave,
        mockOptions
      );

      expect(annotationSaveProcessor.serializeObject).toHaveBeenCalledWith({
        id: '1234',
        counted: false,
        groupId: '1234',
        groupType: AnnotationGroupType.lengthTakeoff,
      });
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalled();
      expect(returnedCommand.groupCount.countedCount).toEqual(4);
    });

    it('should set shadow to null, if annotation has a shadow', () => {
      annotationQuantityProcessor.getQuantities = jest.fn().mockReturnValue(<any>{ countedCount: 5 });
      jest.spyOn(annotationSaveProcessor, 'serializeObject').mockReturnValue(<any>[]);

      const annotation1 = { id: '1234', counted: true, groupId: '1234', shadow: true, set(param1, param2) {} };
      jest.spyOn(annotation1, 'set');

      const mockGroupedAnnotations = [annotation1] as any[] as FabricAnnotation[];
      const mockOtherGroups: Record<string, FabricObjectWith<'groupId'>[]> = {
        group2: [{ id: 'anno2', groupId: 'g2', drawingId: 'd1' }] as FabricObjectWith<'groupId'>[],
      };
      const mockObjectsToSave = [{ id: '5678' }, { id: '1234' }] as FabricObjectWith<'groupId'>[];
      const mockOptions = { unCount: true, actionType: ActionType.includeLength };

      const returnedCommand = annotationSaveProcessor.getSaveAnnotationsCommandData(
        mockGroupedAnnotations,
        mockOtherGroups,
        mockObjectsToSave,
        mockOptions
      );

      expect(annotation1.set).toHaveBeenCalledWith('shadow', null);
    });

    it('should set ordinal if recalcOrdinal is true', () => {
      annotationQuantityProcessor.getQuantities = jest.fn().mockReturnValue(<any>{ countedCount: 5 });
      jest
        .spyOn(annotationSaveProcessor, 'serializeObject')
        .mockImplementation((obj) => ({ rawShape: JSON.stringify(obj) }));

      const annotation1 = { id: '1234', counted: true, groupId: '1234', shadow: true, set() {}, ordinal: 0 };
      jest.spyOn(annotation1, 'set');

      const mockGroupedAnnotations = [annotation1] as any as FabricAnnotation[];
      const mockOtherGroups: Record<string, FabricObjectWith<'groupId'>[]> = {
        group2: [{ id: 'anno2', groupId: 'g2', drawingId: 'd1' }] as FabricObjectWith<'groupId'>[],
      };
      const mockObjectsToSave = [{ id: '5678' }, { id: '1234' }] as FabricObjectWith<'groupId'>[];
      const mockOptions = { actionType: ActionType.includeLength, unCount: true, recalcOrdinal: true };

      const returnedCommand = annotationSaveProcessor.getSaveAnnotationsCommandData(
        mockGroupedAnnotations,
        mockOtherGroups,
        mockObjectsToSave,
        mockOptions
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
      jest
        .spyOn(annotationSaveProcessor, 'serializeObject')
        .mockImplementation((obj) => ({ rawShape: JSON.stringify(obj) }));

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

      const mockGroupedAnnotations = [annotation1] as any as FabricAnnotation[];
      const mockOtherGroups: Record<string, FabricObjectWith<'groupId'>[]> = {
        group2: [{ id: 'anno2', groupId: 'g2', drawingId: 'd1' }] as FabricObjectWith<'groupId'>[],
      };
      const mockObjectsToSave = [{ id: '5678' }, { id: '1234', groupId: '1234' }] as FabricObjectWith<'groupId'>[];
      const mockOptions = { unCount: true, recalcOrdinal: true, actionType: ActionType.includeLength };

      const returnedCommand = annotationSaveProcessor.getSaveAnnotationsCommandData(
        mockGroupedAnnotations,
        mockOtherGroups,
        mockObjectsToSave,
        mockOptions
      );

      const serialized = JSON.parse(returnedCommand.objects[0].rawShape);
      expect(serialized.multiDrawingLink).toEqual({
        allCounts: [
          {
            revisionId: 'draw_1',
            length: 10.1,
            count: 5,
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
      jest
        .spyOn(annotationSaveProcessor, 'serializeObject')
        .mockImplementation((obj) => ({ rawShape: JSON.stringify(obj) }));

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

      const mockGroupedAnnotations = [annotation1] as any as FabricAnnotation[];
      const mockOtherGroups: Record<string, FabricObjectWith<'groupId'>[]> = {
        group2: [{ id: 'anno2', groupId: 'g2', drawingId: 'd1' }] as FabricObjectWith<'groupId'>[],
      };
      const mockObjectsToSave = [{ id: '5678' }, { id: '1234' }] as FabricObjectWith<'groupId'>[];
      const mockOptions = { unCount: true, recalcOrdinal: true, actionType: ActionType.includeLength };

      const returnedCommand = annotationSaveProcessor.getSaveAnnotationsCommandData(
        mockGroupedAnnotations,
        mockOtherGroups,
        mockObjectsToSave,
        mockOptions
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
      jest.spyOn(annotationSaveProcessor, 'serializeObject').mockImplementation((obj) => obj);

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
        groupType: AnnotationGroupType.lengthTakeoff,
      };
      jest.spyOn(annotation1, 'set');

      const mockGroupedAnnotations = [annotation1] as any as FabricAnnotation[];
      const mockOtherGroups: Record<string, FabricObjectWith<'groupId'>[]> = {
        group2: [{ id: 'anno2', groupId: 'g2', drawingId: 'd1' }] as FabricObjectWith<'groupId'>[],
      };
      const mockObjectsToSave = [{ id: '5678' }, { id: '1234' }] as FabricObjectWith<'groupId'>[];
      const mockOptions = { unCount: true, recalcOrdinal: true, actionType: ActionType.includeLength };

      const returnedCommand = annotationSaveProcessor.getSaveAnnotationsCommandData(
        mockGroupedAnnotations,
        mockOtherGroups,
        mockObjectsToSave,
        mockOptions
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
      expect(returnedCommand.options).toEqual(<any>{
        unCount: true,
        recalcOrdinal: true,
        actionType: ActionType.includeLength,
      });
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

      jest.spyOn(annotationSaveProcessor, 'serializeObject').mockImplementation((obj) => obj);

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

      const mockGroupedAnnotations = [annotation1] as any as FabricAnnotation[];
      const mockOtherGroups: Record<string, FabricObjectWith<'groupId'>[]> = {
        group2: [{ id: 'anno2', groupId: 'g2', drawingId: 'd1' }] as FabricObjectWith<'groupId'>[],
      };
      const mockObjectsToSave = [{ id: '5678' }, { id: '1234', groupId: '1234' }] as FabricObjectWith<'groupId'>[];
      const mockOptions = { unCount: true, recalcOrdinal: true, actionType: ActionType.includeLength };

      const returnedCommand = annotationSaveProcessor.getSaveAnnotationsCommandData(
        mockGroupedAnnotations,
        mockOtherGroups,
        mockObjectsToSave,
        mockOptions
      );

      expect(ActiveCanvas.backgroundCanvas.getCanvasPanZoom).toHaveBeenCalled();
      expect(returnedCommand.viewport).toEqual({
        zoomValue: 1.2,
        absolutePanX: 159.36,
        absolutePanY: -256.78,
      });
    });

    it('should set the multiDrawingLink properties for all of the annotations group if multiDrawingLink is true and related', () => {
      annotationQuantityProcessor.getQuantities = jest
        .fn()
        .mockReturnValueOnce(<any>{
          countedCount: 5,
          countedLength: 10.1,
          countedSegments: 8,
        })
        .mockReturnValueOnce(<any>{
          countedCount: 10,
          countedLength: 20,
          countedSegments: 16,
        });
      jest
        .spyOn(annotationSaveProcessor, 'serializeObject')
        .mockImplementation((obj) => ({ rawShape: JSON.stringify(obj) }));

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
            {
              revisionId: 'draw_2',
              length: 0,
              count: 0,
              segment: 0,
              groupId: '5678',
            },
          ],
        },
      };
      jest.spyOn(annotation1, 'set');

      const mockGroupedAnnotations = [annotation1] as any as FabricAnnotation[];
      const mockOtherGroups: Record<string, FabricObjectWith<'groupId'>[]> = {
        group2: [
          {
            id: '5678',
            counted: true,
            groupId: '5678',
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
                {
                  revisionId: 'draw_2',
                  length: 0,
                  count: 0,
                  segment: 0,
                  groupId: '5678',
                },
              ],
            },
          },
        ] as any as FabricObjectWith<'groupId'>[],
      };
      const mockObjectsToSave = [
        { id: '5678', groupId: '5678' },
        { id: '1234', groupId: '1234' },
      ] as FabricObjectWith<'groupId'>[];
      const mockOptions = { unCount: true, recalcOrdinal: true, actionType: ActionType.includeLength };

      const returnedCommand = annotationSaveProcessor.getSaveAnnotationsCommandData(
        mockGroupedAnnotations,
        mockOtherGroups,
        mockObjectsToSave,
        mockOptions
      );

      const serialized = JSON.parse(returnedCommand.objects[0].rawShape);
      expect(serialized.multiDrawingLink).toEqual({
        allCounts: [
          {
            revisionId: 'draw_1',
            length: 10.1,
            count: 5,
            segment: 8,
            groupId: '1234',
          },
          {
            revisionId: 'draw_2',
            length: 0,
            count: 0,
            segment: 0,
            groupId: '5678',
          },
        ],
      });
      expect((mockOtherGroups.group2[0] as any).multiDrawingLink).toEqual({
        allCounts: [
          {
            revisionId: 'draw_1',
            length: 10.1,
            count: 5,
            segment: 8,
            groupId: '1234',
          },
          {
            revisionId: 'draw_2',
            length: 0,
            count: 0,
            segment: 0,
            groupId: '5678',
          },
        ],
      });
    });
  });

  describe('saveAnnotationGroups', () => {
    it('should call annotationsApi handleGroupPersistence', () => {
      jest.spyOn(annotationSaveProcessor, 'getSaveAnnotationsCommandData').mockReturnValue(<any>{
        objects: [{ id: '12345' }],
        options: { test: 'test123' },
      });
      jest.spyOn(annotationSerializer, 'getAnnotationObjectsAsAnnotationGroup').mockReturnValue({
        annotations: [{ id: 'testAnnotationsId' }],
      } as AnnotationGroup);

      jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('testEstimateId'));
      jest
        .spyOn(estimatesApi, 'selectedSubJob')
        .mockImplementation(signal({ id: 'testSubJobId', name: 'testSubJobName' }));
      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingId').mockImplementation(signal('loaded-drawingId'));

      const annotationGroupSaveObjects = [
        {
          group: [{ groupId: 'test1' }, { groupId: 'test1' }] as FabricObjectWith<'groupId'>[],
          crudOperation: CrudOperation.save,
        },
      ];
      const saveOptions = { isNew: false, unCount: false, notify: true, context: null, actionType: ActionType.split };

      annotationSaveProcessor.saveAnnotationGroups(annotationGroupSaveObjects, saveOptions);

      expect(annotationsApi.handleGroupPersistence).toHaveBeenCalledWith({
        actionType: ActionType.split,
        groupsToSave: [{ annotations: [{ id: 'testAnnotationsId' }] }],
        groupIdsToDelete: [],
        annotationsToDeleteInfo: undefined,
      });
      expect(annotationSerializer.getAnnotationObjectsAsAnnotationGroup).toHaveBeenCalledWith(
        [{ id: '12345' } as SerializedAnnotationObject],
        'loaded-drawingId',
        'testEstimateId',
        'testSubJobId'
      );
    });

    it('should call annotationsApi updateLinkedViewAnnotation when moving a linked view annotation', () => {
      jest.spyOn(annotationSaveProcessor, 'getSaveAnnotationsCommandData').mockReturnValue(<any>{
        objects: [{ id: '12345' }],
        options: { test: 'test123' },
      });
      jest.spyOn(annotationSerializer, 'getAnnotationObjectsAsAnnotationGroup').mockReturnValue({
        annotations: [{ id: 'testAnnotationsId' }],
      } as AnnotationGroup);

      ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
      jest.spyOn(ActiveCanvas.backgroundCanvas, 'getCanvasPanZoom').mockReturnValue({
        zoomValue: 1.2,
        absolutePanX: 159.36,
        absolutePanY: -256.78,
      });

      const annotationGroupSaveObjects = [
        {
          group: [{ groupId: 'test1', groupType: AnnotationGroupType.linkedView }] as FabricObjectWith<'groupId'>[],
          crudOperation: CrudOperation.save,
        },
      ];
      const saveOptions = { isNew: false, unCount: false, notify: true, context: null, action: FabricAction.drag };
      const viewport = { a: 1.2, b: 0, c: 0, d: 1.2, tx: 159.36, ty: -256.78 } as TransformMatrix;
      const groupToUpdate = [{ annotations: [{ id: 'testAnnotationsId' }] }];

      annotationSaveProcessor.saveAnnotationGroups(annotationGroupSaveObjects, <any>saveOptions);

      expect(annotationsApi.updateLinkedViewAnnotation).toHaveBeenCalledWith(groupToUpdate[0], viewport);
      expect(annotationsApi.handleGroupPersistence).not.toHaveBeenCalled();
    });

    it('should NOT call annotationsApi updateLinkedViewAnnotation when annotation is a resized linked view', () => {
      jest.spyOn(annotationSaveProcessor, 'getSaveAnnotationsCommandData').mockReturnValue(<any>{
        objects: [{ id: '12345' }],
        options: { test: 'test123' },
      });
      jest.spyOn(annotationSerializer, 'getAnnotationObjectsAsAnnotationGroup').mockReturnValue({
        annotations: [{ id: 'testAnnotationsId' }],
      } as AnnotationGroup);

      const annotationGroupSaveObjects = [
        {
          group: [{ groupId: 'test1', groupType: AnnotationGroupType.linkedView }] as FabricObjectWith<'groupId'>[],
          crudOperation: CrudOperation.save,
        },
      ];
      const saveOptions = { isNew: false, unCount: false, notify: true, context: null, action: FabricAction.scale };

      annotationSaveProcessor.saveAnnotationGroups(annotationGroupSaveObjects, <any>saveOptions);

      expect(annotationsApi.updateLinkedViewAnnotation).not.toHaveBeenCalled();
      expect(annotationsApi.handleGroupPersistence).toHaveBeenCalledWith({
        groupsToSave: [{ annotations: [{ id: 'testAnnotationsId' }] }],
        groupIdsToDelete: [],
        annotationsToDeleteInfo: undefined,
      });
    });

    it('should NOT call annotationsApi updateLinkedViewAnnotation when there are multiple annotation groups', () => {
      jest.spyOn(annotationSaveProcessor, 'getSaveAnnotationsCommandData').mockReturnValue(<any>{
        objects: [{ id: '12345' }],
        options: { test: 'test123' },
      });
      jest.spyOn(annotationSerializer, 'getAnnotationObjectsAsAnnotationGroup').mockReturnValue({
        annotations: [{ id: 'testAnnotationsId' }],
      } as AnnotationGroup);

      const annotationGroupSaveObjects = [
        {
          group: [
            { groupId: 'test1', groupType: AnnotationGroupType.linkedView },
            { groupId: 'test2', groupType: AnnotationGroupType.linkedView },
          ] as FabricObjectWith<'groupId'>[],
          crudOperation: CrudOperation.save,
        },
        {
          group: [{ groupId: 'test3', groupType: AnnotationGroupType.polygon }] as FabricObjectWith<'groupId'>[],
          crudOperation: CrudOperation.save,
        },
      ];
      const saveOptions = { isNew: false, unCount: false, notify: true, context: null, action: FabricAction.drag };

      annotationSaveProcessor.saveAnnotationGroups(annotationGroupSaveObjects, <any>saveOptions);

      expect(annotationsApi.updateLinkedViewAnnotation).not.toHaveBeenCalled();
      expect(annotationsApi.handleGroupPersistence).toHaveBeenCalledWith({
        groupsToSave: [
          { annotations: [{ id: 'testAnnotationsId' }] },
          { annotations: [{ id: 'testAnnotationsId' }] },
          { annotations: [{ id: 'testAnnotationsId' }] },
        ],
        groupIdsToDelete: [],
        annotationsToDeleteInfo: undefined,
      });
    });

    it('should call request Iso Input if isometric', () => {
      jest.spyOn(annotationSaveProcessor, 'getSaveAnnotationsCommandData').mockReturnValue(<any>{
        objects: [{ id: '12345' }],
        options: { test: 'test123' },
      });
      jest.spyOn(annotationSerializer, 'getAnnotationObjectsAsAnnotationGroup').mockReturnValue({
        annotations: [{ id: 'testAnnotationsId' }],
      } as AnnotationGroup);

      const annotationGroupSaveObjects = [
        {
          group: [
            { groupId: 'test1' },
            { groupId: 'test1', groupType: AnnotationGroupType.lengthTakeoff, isIsometric: true },
          ] as FabricObjectWith<'groupId'>[],
          crudOperation: CrudOperation.save,
        },
      ];
      const saveOptions = {
        isNew: true,
        unCount: false,
        notify: true,
        context: null,
        actionType: ActionType.includeLength,
      };

      annotationSaveProcessor.saveAnnotationGroups(annotationGroupSaveObjects, saveOptions);

      expect(sharedGraphicalTakeoffFacade.requestIsoInput).toHaveBeenCalledWith({
        annotations: [{ id: 'testAnnotationsId' }],
      } as AnnotationGroup);
    });

    describe('applyChangesBeforeSave', () => {
      beforeEach(() => {
        jest.clearAllMocks();
      });
      it('should call resizeToTextWidth for sticky note annotations', () => {
        const annotation = { groupType: AnnotationGroupType.note } as FabricNoteAnnotation;
        annotation.resizeToTextWidth = jest.fn().mockName('resizeToTextWidth');
        const saveSpy = jest.spyOn(annotationsApi, 'handleGroupPersistence');

        annotationSaveProcessor.saveAnnotationGroups(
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
            actionType: ActionType.includeLength,
          }
        );

        expect(annotation.resizeToTextWidth).toHaveBeenCalledBefore(saveSpy);
      });
    });

    it('should call setPendingAnnotationGroups when multiPageRunInfo exists with groupsToCreate', () => {
      const multiPageInfo = { multiPageId: 'test-multipage-id' } as MultiPageRunInfo;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(multiPageInfo));

      const groupsToSave = [
        { id: 'group1', annotations: [] } as AnnotationGroup,
        { id: 'group2', annotations: [] } as AnnotationGroup,
      ];

      jest.spyOn(annotationSaveProcessor as any, 'parseAnnotationGroupSaveData').mockReturnValue({
        groupsToSave,
        groupIdsToDelete: [],
      });

      const annotationGroupSaveData = [
        {
          group: [{ groupId: 'test1' }] as FabricObjectWith<'groupId'>[],
          crudOperation: CrudOperation.save,
        },
      ];

      const saveOptions = {
        isNew: false,
        runEnded: false,
        actionType: ActionType.addToRun,
      };

      annotationSaveProcessor.saveAnnotationGroups(annotationGroupSaveData, saveOptions);

      expect(annotationsApi.setPendingAnnotationGroups).toHaveBeenCalledWith(groupsToSave);
      expect(annotationsApi.commitPendingAnnotationGroupsByMultiPageId).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.clearMultiPageRunInfo).not.toHaveBeenCalled();
      expect(annotationsApi.handleGroupPersistence).not.toHaveBeenCalled();
    });

    it('should call setPendingAnnotationGroups when multiPageRunInfo exists with groupsToUpdate', () => {
      const multiPageInfo = { multiPageId: 'test-multipage-id' } as MultiPageRunInfo;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(multiPageInfo));

      const groupsToSave = [
        { id: 'group1', annotations: [] } as AnnotationGroup,
        { id: 'group2', annotations: [] } as AnnotationGroup,
      ];

      jest.spyOn(annotationSaveProcessor as any, 'parseAnnotationGroupSaveData').mockReturnValue({
        groupsToSave,
        groupIdsToDelete: [],
      });

      const annotationGroupSaveData = [
        {
          group: [{ groupId: 'test1' }] as FabricObjectWith<'groupId'>[],
          crudOperation: CrudOperation.save,
        },
      ];

      const saveOptions = {
        isNew: false,
        runEnded: false,
        actionType: ActionType.addToRun,
      };

      annotationSaveProcessor.saveAnnotationGroups(annotationGroupSaveData, saveOptions);

      expect(annotationsApi.setPendingAnnotationGroups).toHaveBeenCalledWith(groupsToSave);
      expect(annotationsApi.commitPendingAnnotationGroupsByMultiPageId).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.clearMultiPageRunInfo).not.toHaveBeenCalled();
      expect(annotationsApi.handleGroupPersistence).not.toHaveBeenCalled();
    });

    it('should commit pending groups and clear multiPageRunInfo when runEnded is true', () => {
      const multiPageInfo = { multiPageId: 'test-multipage-id' } as MultiPageRunInfo;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(multiPageInfo));

      const groupsToSave = [
        { id: 'group1', annotations: [] } as AnnotationGroup,
        { id: 'group2', annotations: [] } as AnnotationGroup,
      ];

      jest.spyOn(annotationSaveProcessor as any, 'parseAnnotationGroupSaveData').mockReturnValue({
        groupsToSave,
        groupsToUpdate: [],
        groupIdsToDelete: [],
      });

      const annotationGroupSaveData = [
        {
          group: [{ groupId: 'test1' }] as FabricObjectWith<'groupId'>[],
          crudOperation: CrudOperation.save,
        },
      ];

      const saveOptions = {
        isNew: false,
        runEnded: true,
        actionType: ActionType.addToRun,
      };

      annotationSaveProcessor.saveAnnotationGroups(annotationGroupSaveData, saveOptions);

      expect(annotationsApi.setPendingAnnotationGroups).toHaveBeenCalledWith(groupsToSave);
      expect(annotationsApi.commitPendingAnnotationGroupsByMultiPageId).toHaveBeenCalledWith('test-multipage-id');
      expect(sharedGraphicalTakeoffFacade.clearMultiPageRunInfo).toHaveBeenCalled();
      expect(annotationsApi.handleGroupPersistence).not.toHaveBeenCalled();
    });

    it('should not enter multiPageRunInfo branch when multiPageRunInfo is falsy', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(null));

      const groupsToSave = [
        { id: 'group1', annotations: [] } as AnnotationGroup,
        { id: 'group2', annotations: [] } as AnnotationGroup,
      ];

      jest.spyOn(annotationSaveProcessor as any, 'parseAnnotationGroupSaveData').mockReturnValue({
        groupsToSave,
        groupIdsToDelete: [],
      });

      const annotationGroupSaveData = [
        {
          group: [{ groupId: 'test1' }] as FabricObjectWith<'groupId'>[],
          crudOperation: CrudOperation.save,
        },
      ];

      const saveOptions = {
        isNew: false,
        runEnded: true,
        actionType: ActionType.addToRun,
      };

      annotationSaveProcessor.saveAnnotationGroups(annotationGroupSaveData, saveOptions);

      expect(annotationsApi.setPendingAnnotationGroups).not.toHaveBeenCalled();
      expect(annotationsApi.commitPendingAnnotationGroupsByMultiPageId).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.clearMultiPageRunInfo).not.toHaveBeenCalled();
      expect(annotationsApi.handleGroupPersistence).toHaveBeenCalledWith({
        groupsToSave,
        groupIdsToDelete: [],
        annotationsToDeleteInfo: undefined,
        actionType: ActionType.addToRun,
      });
    });
  });

  it('should invoke separate callback for legend', () => {
    jest.spyOn(annotationSaveProcessor, 'getSaveAnnotationsCommandData').mockReturnValue(<any>{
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

    annotationSaveProcessor.saveAnnotationGroups(annotationGroupSaveObjects, { actionType: ActionType.addPoint });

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
      jest.spyOn(annotationSaveProcessor, 'saveObjects');

      annotationSaveProcessor.updateAndSaveCollidingObjects(workspace, ActionType.addToRun);

      expect(workspaceUtil.getCollidingObjects).toHaveBeenCalled();
      expect(workspaceUtil.updateWorkspaceOnObjects).toHaveBeenCalled();
      expect(annotationSaveProcessor.saveObjects).toHaveBeenCalledWith(objectsToSave, {
        isNew: false,
        unCount: false,
        notify: true,
        context: null,
        actionType: ActionType.addToRun,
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
      jest.spyOn(annotationSaveProcessor, 'saveObjects');

      annotationSaveProcessor.updateAndSaveCollidingObjects(workspace, ActionType.addToRun);

      expect(workspaceUtil.getCollidingObjects).not.toHaveBeenCalled();
      expect(workspaceUtil.updateWorkspaceOnObjects).not.toHaveBeenCalled();
      expect(annotationSaveProcessor.saveObjects).not.toHaveBeenCalledWith(objectsToSave, {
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
      jest.spyOn(annotationSaveProcessor, 'saveObjects');

      annotationSaveProcessor.updateAndSaveCollidingObjects(workspace, null);

      expect(workspaceUtil.getCollidingObjects).toHaveBeenCalled();
      expect(workspaceUtil.updateWorkspaceOnObjects).not.toHaveBeenCalled();
      expect(annotationSaveProcessor.saveObjects).not.toHaveBeenCalledWith(objectsToSave, {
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
      jest.spyOn(annotationSaveProcessor, 'saveObjects');

      annotationSaveProcessor.updateAndSaveCollidingObjects(workspace, null);

      expect(workspaceUtil.getCollidingObjects).toHaveBeenCalled();
      expect(workspaceUtil.updateWorkspaceOnObjects).toHaveBeenCalled();
      expect(annotationSaveProcessor.saveObjects).not.toHaveBeenCalled();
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
      jest.spyOn(annotationSaveProcessor, 'saveObjects');

      annotationSaveProcessor.updateAndSaveCollidingObjects(workspace, null);

      expect(workspaceUtil.getCollidingObjects).toHaveBeenCalled();
      expect(workspaceUtil.updateWorkspaceOnObjects).toHaveBeenCalled();
      expect(annotationSaveProcessor.saveObjects).not.toHaveBeenCalled();
    });
  });
});
