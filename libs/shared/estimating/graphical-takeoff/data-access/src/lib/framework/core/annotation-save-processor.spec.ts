import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FabricAnnotation, FabricObjectWith } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { AnnotationSaveProcessor } from './annotation-save-processor';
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
  let estimatesApi: EstimatesApi;
  let fabricAnnotationConverter: FabricAnnotationConverter;
  let annotationSaveProcessor: AnnotationSaveProcessor;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;

  beforeEach(() => {
    annotationsApi = MockService(AnnotationsApi, {
      handleGroupPersistence: jest.fn().mockName('handleGroupPersistence'),
      updateLinkedViewAnnotation: jest.fn().mockName('updateLinkedViewAnnotation'),
      setPendingAnnotationGroups: jest.fn().mockName('setPendingAnnotationGroups'),
      commitPendingAnnotationGroupsByMultiPageId: jest.fn().mockName('commitPendingAnnotationGroupsByMultiPageId'),
      commitPendingAnnotationGroupById: jest.fn().mockName('commitPendingAnnotationGroupById'),
    });
    spyOnAllFunctions(annotationsApi);

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    annotationObjectStyler = MockService(AnnotationObjectStyler);
    spyOnAllFunctions(annotationObjectStyler);

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor);
    spyOnAllFunctions(annotationQuantityProcessor);

    fabricAnnotationConverter = MockService(FabricAnnotationConverter);
    spyOnAllFunctions(fabricAnnotationConverter);

    estimatesApi = MockService(EstimatesApi, {
      get selectedEstimateId() {
        return signal(undefined);
      },
      selectedSubJob: signal(undefined),
    });
    spyOnAllFunctions(estimatesApi);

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
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: FabricAnnotationConverter, useValue: fabricAnnotationConverter },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
      ],
    }).inject(AnnotationSaveProcessor);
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

      const annotationGroups = [{ groupId: 'test1' }, { groupId: 'test1' }] as FabricAnnotation[];

      const saveOptions = { actionType: ActionType.split };

      annotationSaveProcessor.saveAnnotationObjects(annotationGroups, saveOptions);

      expect(annotationsApi.handleGroupPersistence).toHaveBeenCalledWith({
        actionType: ActionType.split,
        groupsToSave: expectedAnnotationGroups,
        groupIdsToDelete: [],
        annotationsToDeleteInfo: undefined,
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
      annotationQuantityProcessor.getIndividualGroupQuantities = jest.fn().mockReturnValue({
        countedLength: 123,
        countedCount: 10,
        countedSegments: 5,
      });

      annotationSaveProcessor.saveAnnotationObjects([{ groupId: 'group1' }] as any, {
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
      annotationQuantityProcessor.getIndividualGroupQuantities = jest
        .fn()
        .mockReturnValueOnce({ countedLength: 10, countedCount: 2, countedSegments: 1 }) // group1
        .mockReturnValueOnce({ countedLength: 50, countedCount: 5, countedSegments: 3 }); // group2

      annotationSaveProcessor.saveAnnotationObjects([{ groupId: 'g1' }, { groupId: 'g2' }] as any, {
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

  describe('setPendingAnnotationGroups', () => {
    it('should do nothing if no fabricAnnotations provided', () => {
      annotationSaveProcessor.setPendingAnnotationGroups([]);
      expect(fabricAnnotationConverter.toAnnotationGroups).not.toHaveBeenCalled();
      expect(annotationsApi.setPendingAnnotationGroups).not.toHaveBeenCalled();
    });

    it('should call annotationsApi setPendingAnnotationGroups', () => {
      const fabricAnnotations = [{ groupId: 'group1' }, { groupId: 'group2' }] as FabricAnnotation[];
      const annotationsGroups = [{ id: 'group1' }, { id: 'group2' }] as AnnotationGroup[];

      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue(annotationsGroups);

      annotationSaveProcessor.setPendingAnnotationGroups(fabricAnnotations);

      expect(fabricAnnotationConverter.toAnnotationGroups).toHaveBeenCalledWith(fabricAnnotations);
      expect(annotationsApi.setPendingAnnotationGroups).toHaveBeenCalledWith(annotationsGroups);
    });
  });

  describe('commitPendingAnnotationGroup', () => {
    it('should call annotationsApi commitPendingAnnotationGroupById', () => {
      const groupId = 'testGroupId';

      jest
        .spyOn(Selector, 'getObjectGroup')
        .mockReturnValue([{ id: 'annotation1' }, { id: 'annotation2' }] as FabricAnnotation[]);

      jest
        .spyOn(fabricAnnotationConverter, 'toAnnotationGroups')
        .mockReturnValue([{ id: groupId }] as AnnotationGroup[]);

      annotationSaveProcessor.commitPendingAnnotationGroup(groupId);

      expect(annotationsApi.setPendingAnnotationGroups).toHaveBeenCalledWith([{ id: groupId }]);
      expect(annotationsApi.commitPendingAnnotationGroupById).toHaveBeenCalledWith(groupId);
    });

    it('should do nothing if no annotationGroups returned from converter', () => {
      const groupId = 'testGroupId';
      jest.spyOn(Selector, 'getObjectGroup').mockReturnValue([]);
      jest.spyOn(fabricAnnotationConverter, 'toAnnotationGroups').mockReturnValue([]);

      annotationSaveProcessor.commitPendingAnnotationGroup(groupId);

      expect(annotationsApi.setPendingAnnotationGroups).not.toHaveBeenCalled();
      expect(annotationsApi.commitPendingAnnotationGroupById).not.toHaveBeenCalled();
    });

    it('should do nothing if the group is not found into converted annotation groups', () => {
      const groupId = 'testGroupId';
      jest
        .spyOn(Selector, 'getObjectGroup')
        .mockReturnValue([{ id: 'annotation1' }, { id: 'annotation2' }] as FabricAnnotation[]);
      jest
        .spyOn(fabricAnnotationConverter, 'toAnnotationGroups')
        .mockReturnValue([{ groupId: 'differentGroupId' } as any]);

      annotationSaveProcessor.commitPendingAnnotationGroup(groupId);

      expect(annotationsApi.setPendingAnnotationGroups).not.toHaveBeenCalled();
      expect(annotationsApi.commitPendingAnnotationGroupById).not.toHaveBeenCalled();
    });
  });
});
