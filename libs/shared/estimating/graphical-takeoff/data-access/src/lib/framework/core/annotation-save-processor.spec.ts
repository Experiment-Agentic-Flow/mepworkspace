import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationQuantityProcessor,
  AnnotationSerializer,
} from '@hcworkspace/shared/estimating/annotations/util';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import {
  FabricAnnotation,
  FabricObjectWith,
  MultiPageRunInfo,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { FabricAction } from '../models/fabric-action.enum';
import AnnotationSaveProcessor from './annotation-save-processor';
import { AnnotationObjectStyler } from './annotation.object.styler';
import { FabricAnnotationConverter } from './fabric-annotation-converter';
import Selector from './selector';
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
  let fabricAnnotationConverter: FabricAnnotationConverter;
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

    fabricAnnotationConverter = MockService(FabricAnnotationConverter);
    spyOnAllFunctions(fabricAnnotationConverter);

    estimatesApi = MockService(EstimatesApi, {
      get selectedEstimateId() {
        return signal(undefined);
      },
      selectedSubJob: signal(undefined),
    });
    spyOnAllFunctions(estimatesApi);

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
        { provide: FabricAnnotationConverter, useValue: fabricAnnotationConverter },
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

  describe('saveAnnotationObjects', () => {
    it('should call annotationsApi handleGroupPersistence', () => {
      const expectedAnnotationGroups = [
        {
          annotations: [{ id: 'testAnnotationsId' }],
        },
      ] as AnnotationGroup[];

      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue(expectedAnnotationGroups);

      jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('testEstimateId'));
      jest
        .spyOn(estimatesApi, 'selectedSubJob')
        .mockImplementation(signal({ id: 'testSubJobId', name: 'testSubJobName' }));
      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingId').mockImplementation(signal('loaded-drawingId'));

      const annotationGroups = [{ groupId: 'test1' }, { groupId: 'test1' }] as FabricAnnotation[];

      const saveOptions = { isNew: false, unCount: false, notify: true, context: null, actionType: ActionType.split };

      annotationSaveProcessor.saveAnnotationObjects(annotationGroups, saveOptions);

      expect(annotationsApi.handleGroupPersistence).toHaveBeenCalledWith({
        actionType: ActionType.split,
        groupsToSave: expectedAnnotationGroups,
        groupIdsToDelete: [],
        annotationsToDeleteInfo: undefined,
      });
    });

    it('should call annotationsApi updateLinkedViewAnnotation when moving a linked view annotation', () => {
      const expectedAnnotationGroups = [
        {
          annotations: [{ id: 'testAnnotationsId', groupType: AnnotationGroupType.linkedView }],
        },
      ] as AnnotationGroup[];

      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue(expectedAnnotationGroups);

      ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
      jest.spyOn(ActiveCanvas.backgroundCanvas, 'getCanvasPanZoom').mockReturnValue({
        zoomValue: 1.2,
        absolutePanX: 159.36,
        absolutePanY: -256.78,
      });

      const groups = [{ groupId: 'test1', groupType: AnnotationGroupType.linkedView }] as FabricAnnotation[];

      const saveOptions = {
        isNew: false,
        unCount: false,
        notify: true,
        context: null,
        action: FabricAction.drag,
        actionType: ActionType.modifyAnnotations,
      };
      const viewport = { a: 1.2, b: 0, c: 0, d: 1.2, tx: 159.36, ty: -256.78 } as TransformMatrix;

      annotationSaveProcessor.saveAnnotationObjects(groups, saveOptions);

      expect(annotationsApi.updateLinkedViewAnnotation).toHaveBeenCalledWith(expectedAnnotationGroups[0], viewport);
      expect(annotationsApi.handleGroupPersistence).not.toHaveBeenCalled();
    });

    it('should NOT call annotationsApi updateLinkedViewAnnotation when annotation is a resized linked view', () => {
      const expectedAnnotationGroups = [
        {
          annotations: [{ id: 'testAnnotationsId', groupType: AnnotationGroupType.linkedView }],
        },
      ] as AnnotationGroup[];

      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue(expectedAnnotationGroups);

      const annotationGroups = [] as FabricAnnotation[];

      const saveOptions = {
        isNew: false,
        unCount: false,
        notify: true,
        context: null,
        actionType: ActionType.modifyAnnotations,
      };

      annotationSaveProcessor.saveAnnotationObjects(annotationGroups, saveOptions);

      expect(annotationsApi.updateLinkedViewAnnotation).not.toHaveBeenCalled();
      expect(annotationsApi.handleGroupPersistence).toHaveBeenCalledWith({
        groupsToSave: expectedAnnotationGroups,
        groupIdsToDelete: [],
        annotationsToDeleteInfo: undefined,
        actionType: ActionType.modifyAnnotations,
      });
    });

    it('should NOT call annotationsApi updateLinkedViewAnnotation when there are multiple annotation groups', () => {
      const expectedAnnotationGroups = [
        {
          annotations: [{ id: 'testAnnotationsId1', groupType: AnnotationGroupType.linkedView }],
        },
        {
          annotations: [{ id: 'testAnnotationsId2', groupType: AnnotationGroupType.linkedView }],
        },
        {
          annotations: [{ id: 'testAnnotationsId3', groupType: AnnotationGroupType.polygon }],
        },
      ] as AnnotationGroup[];

      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue(expectedAnnotationGroups);

      const groups = [
        { groupId: 'test1', groupType: AnnotationGroupType.linkedView },
        { groupId: 'test2', groupType: AnnotationGroupType.linkedView },
        { groupId: 'test3', groupType: AnnotationGroupType.polygon },
      ] as FabricAnnotation[];

      const saveOptions = { isNew: false, notify: true, context: null, actionType: ActionType.modifyAnnotations };

      annotationSaveProcessor.saveAnnotationObjects(groups, saveOptions);

      expect(annotationsApi.updateLinkedViewAnnotation).not.toHaveBeenCalled();
      expect(annotationsApi.handleGroupPersistence).toHaveBeenCalledWith({
        groupsToSave: expectedAnnotationGroups,
        groupIdsToDelete: [],
        annotationsToDeleteInfo: undefined,
        actionType: ActionType.modifyAnnotations,
      });
    });

    it('should call request Iso Input if isometric', () => {
      const expectedAnnotationGroups = [
        {
          annotations: [
            { id: 'testAnnotationsId1' },
            { id: 'testAnnotationsId2', groupType: AnnotationGroupType.lengthTakeoff, isIsometric: true },
          ],
        },
      ] as AnnotationGroup[];

      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue(expectedAnnotationGroups);

      const groups = [
        { groupId: 'test1' },
        { groupId: 'test1', groupType: AnnotationGroupType.lengthTakeoff, isIsometric: true },
      ] as FabricAnnotation[];

      const saveOptions = {
        isNew: true,
        unCount: false,
        notify: true,
        context: null,
        actionType: ActionType.modifyAnnotations,
      };

      annotationSaveProcessor.saveAnnotationObjects(groups, saveOptions);

      expect(sharedGraphicalTakeoffFacade.requestIsoInput).toHaveBeenCalledWith(expectedAnnotationGroups[0]);
    });

    it('should call setPendingAnnotationGroups when multiPageRunInfo exists', () => {
      const expectedAnnotationGroups = [
        {
          annotations: [{ id: 'group1', groupType: AnnotationGroupType.lengthTakeoff }],
        },
        { annotations: [{ id: 'group2', groupType: AnnotationGroupType.lengthTakeoff }] },
      ] as AnnotationGroup[];

      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue(expectedAnnotationGroups);

      const multiPageInfo = { multiPageId: 'test-multipage-id' } as MultiPageRunInfo;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(multiPageInfo));

      const groups = [{ groupId: 'test1' }] as FabricAnnotation[];

      const saveOptions = {
        isNew: false,
        runEnded: false,
        actionType: ActionType.addToRun,
      };

      annotationSaveProcessor.saveAnnotationObjects(groups, saveOptions);

      expect(annotationsApi.setPendingAnnotationGroups).toHaveBeenCalledWith(expectedAnnotationGroups);
      expect(annotationsApi.commitPendingAnnotationGroupsByMultiPageId).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.clearMultiPageRunInfo).not.toHaveBeenCalled();
      expect(annotationsApi.handleGroupPersistence).not.toHaveBeenCalled();
    });

    it('should commit pending groups and clear multiPageRunInfo when runEnded is true', () => {
      const expectedAnnotationGroups = [
        {
          annotations: [{ id: 'group1', groupType: AnnotationGroupType.lengthTakeoff }],
        },
        { annotations: [{ id: 'group2', groupType: AnnotationGroupType.lengthTakeoff }] },
      ] as AnnotationGroup[];

      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue(expectedAnnotationGroups);

      const multiPageInfo = { multiPageId: 'test-multipage-id' } as MultiPageRunInfo;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(multiPageInfo));

      const groups = [{ groupId: 'test1' }] as FabricAnnotation[];

      const saveOptions = {
        isNew: false,
        runEnded: true,
        actionType: ActionType.addToRun,
      };

      annotationSaveProcessor.saveAnnotationObjects(groups, saveOptions);

      expect(annotationsApi.setPendingAnnotationGroups).toHaveBeenCalledWith(expectedAnnotationGroups);
      expect(annotationsApi.commitPendingAnnotationGroupsByMultiPageId).toHaveBeenCalledWith('test-multipage-id');
      expect(sharedGraphicalTakeoffFacade.clearMultiPageRunInfo).toHaveBeenCalled();
      expect(annotationsApi.handleGroupPersistence).not.toHaveBeenCalled();
    });

    it('should not enter multiPageRunInfo branch when multiPageRunInfo is falsy', () => {
      const expectedAnnotationGroups = [
        {
          annotations: [{ id: 'group1', groupType: AnnotationGroupType.lengthTakeoff }],
        },
        { annotations: [{ id: 'group2', groupType: AnnotationGroupType.lengthTakeoff }] },
      ] as AnnotationGroup[];
      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue(expectedAnnotationGroups);

      jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockImplementation(signal(null));

      const groups = [{ groupId: 'test1' }] as FabricAnnotation[];

      const saveOptions = {
        isNew: false,
        runEnded: true,
        actionType: ActionType.addToRun,
      };

      annotationSaveProcessor.saveAnnotationObjects(groups, saveOptions);

      expect(annotationsApi.setPendingAnnotationGroups).not.toHaveBeenCalled();
      expect(annotationsApi.commitPendingAnnotationGroupsByMultiPageId).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.clearMultiPageRunInfo).not.toHaveBeenCalled();
      expect(annotationsApi.handleGroupPersistence).toHaveBeenCalledWith({
        groupsToSave: expectedAnnotationGroups,
        groupIdsToDelete: [],
        annotationsToDeleteInfo: undefined,
        actionType: ActionType.addToRun,
      });
    });
  });

  describe('updateAndSaveCollidingObjects', () => {
    it('should update the annotations inside workspace', () => {
      const expectedAnnotationGroups = [
        {
          annotations: [{ id: 'group1', groupType: AnnotationGroupType.lengthTakeoff }],
        },
      ] as AnnotationGroup[];

      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue(expectedAnnotationGroups);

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
      jest.spyOn(annotationSaveProcessor, 'saveAnnotationObjects');

      Selector.getObjectGroup = jest.fn().mockImplementation(() => objectsToSave);

      annotationSaveProcessor.updateAndSaveCollidingObjects(workspace, ActionType.addToRun);

      expect(workspaceUtil.getCollidingObjects).toHaveBeenCalled();
      expect(workspaceUtil.updateWorkspaceOnObjects).toHaveBeenCalled();
      expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledWith(objectsToSave, {
        isNew: false,
        notify: true,
        context: null,
        actionType: ActionType.addToRun,
      });
    });

    it('should return if no workspace', () => {
      const expectedAnnotationGroups = [
        {
          annotations: [{ id: 'group1', groupType: AnnotationGroupType.lengthTakeoff }],
        },
      ] as AnnotationGroup[];

      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue(expectedAnnotationGroups);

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
      jest.spyOn(annotationSaveProcessor, 'saveAnnotationObjects');

      annotationSaveProcessor.updateAndSaveCollidingObjects(workspace, ActionType.addToRun);

      expect(workspaceUtil.getCollidingObjects).not.toHaveBeenCalled();
      expect(workspaceUtil.updateWorkspaceOnObjects).not.toHaveBeenCalled();
      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalledWith(objectsToSave, {
        isNew: false,
        notify: true,
        context: null,
        recalcOrdinal: true,
      });
    });

    it('should return if no annotations inside workspace', () => {
      const expectedAnnotationGroups = [
        {
          annotations: [{ id: 'group1', groupType: AnnotationGroupType.lengthTakeoff }],
        },
      ] as AnnotationGroup[];

      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue(expectedAnnotationGroups);

      const workspace = { groupType: AnnotationGroupType.rectangle };
      const collidingObjects = null;
      const objectsToSave = null;
      workspaceUtil.getCollidingObjects = jest.fn().mockReturnValue(collidingObjects);
      workspaceUtil.updateWorkspaceOnObjects = jest.fn().mockReturnValue(objectsToSave);
      jest.spyOn(annotationSaveProcessor, 'saveAnnotationObjects');

      annotationSaveProcessor.updateAndSaveCollidingObjects(workspace, null);

      expect(workspaceUtil.getCollidingObjects).toHaveBeenCalled();
      expect(workspaceUtil.updateWorkspaceOnObjects).not.toHaveBeenCalled();
      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalledWith(objectsToSave, {
        isNew: false,
        notify: true,
        context: null,
        recalcOrdinal: true,
      });
    });

    it('should return if objects in nullify state', () => {
      const expectedAnnotationGroups = [
        {
          annotations: [{ id: 'group1', groupType: AnnotationGroupType.lengthTakeoff }],
        },
      ] as AnnotationGroup[];

      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue(expectedAnnotationGroups);

      const workspace = { groupType: AnnotationGroupType.rectangle };
      const collidingObjects = [
        { type: AnnotationType.line },
        { type: AnnotationType.circle },
        { type: AnnotationType.circle },
      ];
      const objectsToSave = null;
      workspaceUtil.getCollidingObjects = jest.fn().mockReturnValue(collidingObjects);
      workspaceUtil.updateWorkspaceOnObjects = jest.fn().mockReturnValue(objectsToSave);
      jest.spyOn(annotationSaveProcessor, 'saveAnnotationObjects');

      annotationSaveProcessor.updateAndSaveCollidingObjects(workspace, null);

      expect(workspaceUtil.getCollidingObjects).toHaveBeenCalled();
      expect(workspaceUtil.updateWorkspaceOnObjects).toHaveBeenCalled();
      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
    });

    it('should return if no objects to save', () => {
      const expectedAnnotationGroups = [
        {
          annotations: [{ id: 'group1', groupType: AnnotationGroupType.lengthTakeoff }],
        },
      ] as AnnotationGroup[];

      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue(expectedAnnotationGroups);

      const workspace = { groupType: AnnotationGroupType.rectangle };
      const collidingObjects = [
        { type: AnnotationType.line },
        { type: AnnotationType.circle },
        { type: AnnotationType.circle },
      ];
      const objectsToSave = new Set();
      workspaceUtil.getCollidingObjects = jest.fn().mockReturnValue(collidingObjects);
      workspaceUtil.updateWorkspaceOnObjects = jest.fn().mockReturnValue(objectsToSave);
      jest.spyOn(annotationSaveProcessor, 'saveAnnotationObjects');

      annotationSaveProcessor.updateAndSaveCollidingObjects(workspace, null);

      expect(workspaceUtil.getCollidingObjects).toHaveBeenCalled();
      expect(workspaceUtil.updateWorkspaceOnObjects).toHaveBeenCalled();
      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
    });
  });

  describe('applyChangesBeforeSave', () => {
    it('should update multiDrawingLink counts for annotations within their own group', () => {
      const originalLinkRef = {
        allCounts: [
          { revisionId: 'revA', groupId: 'group1', length: 0, count: 0, segment: 0 },
          { revisionId: 'revB', groupId: 'groupX', length: 999, count: 999, segment: 999 }, // should remain untouched
        ],
      };

      const group: any = {
        id: 'group1',
        drawingId: 'revA',
        annotations: [
          {
            id: 'ann1',
            drawingId: 'revA',
            groupId: 'group1',
            groupType: AnnotationGroupType.rectangle,
            multiDrawingLink: originalLinkRef,
          },
        ],
      };

      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue([group]);
      annotationSerializer.ungroup = jest.fn().mockImplementation((g) => g.annotations);
      annotationQuantityProcessor.getQuantities = jest.fn().mockReturnValue({
        countedLength: 123,
        countedCount: 10,
        countedSegments: 5,
      });

      annotationSaveProcessor.saveAnnotationObjects([{ groupId: 'group1' }] as any, {
        isNew: false,
        notify: false,
        context: null,
        actionType: ActionType.modifyAnnotations,
      });

      expect(annotationsApi.handleGroupPersistence).toHaveBeenCalledWith({
        groupsToSave: [group],
        groupIdsToDelete: [],
        annotationsToDeleteInfo: undefined,
        actionType: ActionType.modifyAnnotations,
      });

      const updatedGroup = (annotationsApi.handleGroupPersistence as jest.Mock).mock.calls[0][0].groupsToSave[0];
      const updatedAnnotation = updatedGroup.annotations[0];

      // multiDrawingLink should have been cloned (new reference)
      expect(updatedAnnotation.multiDrawingLink).not.toBe(originalLinkRef);
      // Original reference should remain unchanged
      expect(originalLinkRef.allCounts[0].length).toBe(0);

      const updatedCountEntry = updatedAnnotation.multiDrawingLink.allCounts.find(
        (c) => c.revisionId === 'revA' && c.groupId === 'group1'
      );
      expect(updatedCountEntry).toEqual({ revisionId: 'revA', groupId: 'group1', length: 123, count: 10, segment: 5 });

      const untouchedEntry = updatedAnnotation.multiDrawingLink.allCounts.find(
        (c) => c.revisionId === 'revB' && c.groupId === 'groupX'
      );
      expect(untouchedEntry).toEqual({ revisionId: 'revB', groupId: 'groupX', length: 999, count: 999, segment: 999 });
    });

    it('should propagate quantity updates across groups referencing each other', () => {
      const group1Link = {
        allCounts: [
          { revisionId: 'rev1', groupId: 'g1', length: 0, count: 0, segment: 0 },
          { revisionId: 'rev2', groupId: 'g2', length: 0, count: 0, segment: 0 },
        ],
      };
      const group2Link = {
        allCounts: [
          { revisionId: 'rev2', groupId: 'g2', length: 0, count: 0, segment: 0 },
          { revisionId: 'rev1', groupId: 'g1', length: 0, count: 0, segment: 0 },
        ],
      };

      const group1: any = {
        id: 'g1',
        drawingId: 'rev1',
        annotations: [
          {
            id: 'ann-g1',
            drawingId: 'rev1',
            groupId: 'g1',
            groupType: AnnotationGroupType.rectangle,
            multiDrawingLink: group1Link,
          },
        ],
      };
      const group2: any = {
        id: 'g2',
        drawingId: 'rev2',
        annotations: [
          {
            id: 'ann-g2',
            drawingId: 'rev2',
            groupId: 'g2',
            groupType: AnnotationGroupType.rectangle,
            multiDrawingLink: group2Link,
          },
        ],
      };

      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue([group1, group2]);
      annotationSerializer.ungroup = jest.fn().mockImplementation((g) => g.annotations);
      annotationQuantityProcessor.getQuantities = jest
        .fn()
        .mockReturnValueOnce({ countedLength: 10, countedCount: 2, countedSegments: 1 }) // group1
        .mockReturnValueOnce({ countedLength: 50, countedCount: 5, countedSegments: 3 }); // group2

      annotationSaveProcessor.saveAnnotationObjects([{ groupId: 'g1' }, { groupId: 'g2' }] as any, {
        isNew: false,
        notify: false,
        context: null,
        actionType: ActionType.modifyAnnotations,
      });

      expect(annotationsApi.handleGroupPersistence).toHaveBeenCalledWith({
        groupsToSave: [group1, group2],
        groupIdsToDelete: [],
        annotationsToDeleteInfo: undefined,
        actionType: ActionType.modifyAnnotations,
      });

      const updatedCallArg = (annotationsApi.handleGroupPersistence as jest.Mock).mock.calls[0][0];
      const [updatedGroup1, updatedGroup2] = updatedCallArg.groupsToSave;
      const ann1 = updatedGroup1.annotations[0];
      const ann2 = updatedGroup2.annotations[0];

      // group1 self entry
      expect(ann1.multiDrawingLink.allCounts.find((c) => c.revisionId === 'rev1' && c.groupId === 'g1')).toEqual({
        revisionId: 'rev1',
        groupId: 'g1',
        length: 10,
        count: 2,
        segment: 1,
      });
      // group2 self entry
      expect(ann2.multiDrawingLink.allCounts.find((c) => c.revisionId === 'rev2' && c.groupId === 'g2')).toEqual({
        revisionId: 'rev2',
        groupId: 'g2',
        length: 50,
        count: 5,
        segment: 3,
      });
      // cross-updates
      expect(ann1.multiDrawingLink.allCounts.find((c) => c.revisionId === 'rev2' && c.groupId === 'g2')).toEqual({
        revisionId: 'rev2',
        groupId: 'g2',
        length: 50,
        count: 5,
        segment: 3,
      });
      expect(ann2.multiDrawingLink.allCounts.find((c) => c.revisionId === 'rev1' && c.groupId === 'g1')).toEqual({
        revisionId: 'rev1',
        groupId: 'g1',
        length: 10,
        count: 2,
        segment: 1,
      });
    });
  });
});
