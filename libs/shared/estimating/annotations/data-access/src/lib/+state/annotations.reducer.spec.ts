import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  Annotation,
  AnnotationFilterState,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupUser,
  AnnotationType,
  AnnotationWith,
  CrudOperation,
  DescriptionByTakeoffIds,
  TakeoffAnnotation,
  TakeOffIdsByDrawingId,
  TakeOffIdsByDrawingIdAndMultiPageId,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { MeasurementsEvents } from '@hcworkspace/shared/estimating/measurements/api';
import { Guid } from 'guid-typescript';
import * as annotationsActions from './annotations.actions';
import { annotationsReducer, AnnotationsState, initialState } from './annotations.reducer';

describe('Annotations Reducer', () => {
  beforeEach(() => {
    jest.spyOn(Guid, 'create').mockReturnValue({ toString: () => 'new-guid' } as Guid);
  });

  describe('default', () => {
    it('should return init state', () => {
      const action = {} as any;
      const newState: AnnotationsState = annotationsReducer(undefined, action);

      expect(newState).toEqual(initialState);
    });
  });

  describe('setCurrentAnnotationGroup', () => {
    it(`should update the current annotation`, () => {
      const annotations = [
        {
          id: 'test-aid-1',
          type: AnnotationType.circle,
          radius: 4,
        },
        {
          id: 'test-aid-2',
          type: AnnotationType.line,
          rawLength: 14,
        },
      ] as Annotation[];
      const detailScaleMultiplier = 2.1;
      const workspaceId = 'work-id';

      const action = annotationsActions.setCurrentAnnotationGroup({
        annotations,
        detailScaleMultiplier,
        workspaceId,
      } as AnnotationGroup);
      const result: AnnotationsState = annotationsReducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.currentAnnotation.annotations).toEqual([...annotations]);
      expect(result.currentAnnotation.detailScaleMultiplier).toBe(detailScaleMultiplier);
      expect(result.currentAnnotation.workspaceId).toBe(workspaceId);
    });
  });

  describe('resetCurrentAnnotationGroup', () => {
    it('should reset the current annotation', () => {
      const state = { ...initialState, currentAnnotation: {} } as AnnotationsState;

      const action = annotationsActions.resetCurrentAnnotationGroup();
      const result = annotationsReducer(state, action);

      expect(result.currentAnnotation).toBeNull();
    });
  });

  describe('loadDrawingAnnotations', () => {
    it('should set drawingId if it is not already set', () => {
      const payload = 'test-drawingId';

      const action = annotationsActions.loadDrawingAnnotations(payload);
      const result: AnnotationsState = annotationsReducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.drawingId).toEqual('test-drawingId');
      expect(result.loaded).toBe(false);
    });

    it('should reset annotations and change drawingId if it is different', () => {
      const state = {
        ...initialState,
        drawingId: 'different-drawingId',
        annotationGroups: [{ id: 'test' } as AnnotationGroup],
        loaded: true,
      } as AnnotationsState;

      const payload = 'test-drawingId';

      const action = annotationsActions.loadDrawingAnnotations(payload);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.drawingId).toEqual('test-drawingId');
      expect(result.annotationGroups).toEqual([]);
      expect(result.loaded).toBe(false);
    });

    it('should not reset annotations if drawingId is not different', () => {
      const state = {
        ...initialState,
        drawingId: 'test-drawingId',
        annotationGroups: [{ id: 'test' } as AnnotationGroup],
        loaded: true,
      } as AnnotationsState;

      const payload = 'test-drawingId';

      const action = annotationsActions.loadDrawingAnnotations(payload);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.drawingId).toEqual('test-drawingId');
      expect(result.annotationGroups).toEqual([{ id: 'test' } as AnnotationGroup]);
      expect(result.loaded).toBe(true);
    });

    it('should reset the visibility of base filters if drawing id is different', () => {
      const state = {
        ...initialState,
        drawingId: 'different-drawingId',
        annotationGroups: [{ id: 'test' } as AnnotationGroup],
        baseFilters: {
          users: {
            userId1: { checked: true, isVisible: true },
            userId2: { checked: false, isVisible: false },
          } as Record<string, { checked: boolean; isVisible: boolean }>,
          layers: {
            layerId1: { checked: true, isVisible: true },
            layerId2: { checked: false, isVisible: false },
          } as Record<string, { checked: boolean; isVisible: boolean }>,
          workspaces: {
            workspaces1: { checked: true, isVisible: true },
            workspaces2: { checked: false, isVisible: false },
          } as Record<string, { checked: boolean; isVisible: boolean }>,
          isNonTakeoffChecked: true,
          isLinkedChecked: false,
          isUnlinkedChecked: false,
        } as AnnotationFilterState,
      } as AnnotationsState;

      const payload = 'test-drawingId';

      const action = annotationsActions.loadDrawingAnnotations(payload);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.drawingId).toEqual('test-drawingId');
      expect(result.annotationGroups).toEqual([]);
      expect(result.baseFilters).toEqual({
        users: {
          userId1: { checked: true, isVisible: false },
          userId2: { checked: false, isVisible: false },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        layers: {
          layerId1: { checked: true, isVisible: false },
          layerId2: { checked: false, isVisible: false },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        workspaces: {
          workspaces1: { checked: true, isVisible: false },
          workspaces2: { checked: false, isVisible: false },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        isNonTakeoffChecked: true,
        isLinkedChecked: false,
        isUnlinkedChecked: false,
      } as AnnotationFilterState);
    });

    it('should always reset annotation groups being saved', () => {
      // The idea of resetting annotation groups being saved is generally that reloading annotations would be the
      // resolution to failing to save annotations. There is however a possibility of that loading can begin after
      // saving has begun but before it has completed. In that case we may miss the annotations being saved until the
      // next load.

      let result = annotationsReducer(
        { ...initialState, drawingId: 'did1', annotationGroupsBeingSaved: [{ id: 'gid1' } as AnnotationGroup] },
        annotationsActions.loadDrawingAnnotations('did1') // same drawing id
      );
      expect(result.annotationGroupsBeingSaved.length).toEqual(0);

      result = annotationsReducer(
        { ...initialState, drawingId: 'did1', annotationGroupsBeingSaved: [{ id: 'gid1' } as AnnotationGroup] },
        annotationsActions.loadDrawingAnnotations('did2') // different drawing id
      );
      expect(result.annotationGroupsBeingSaved.length).toEqual(0);
    });
  });

  describe('loadDrawingAnnotationsSuccess', () => {
    it('should set annotationGroups in state if loadDrawingAnnotationsSuccess action is executed', () => {
      const mockNewAnnotationGroup: AnnotationGroup[] = [
        {
          id: '111',
          annotations: [],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: '999',
          order: 1,
        },
      ];

      const action = annotationsActions.loadDrawingAnnotationsSuccess(mockNewAnnotationGroup);
      const result: AnnotationsState = annotationsReducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.annotationGroups).toEqual(mockNewAnnotationGroup);
      expect(result.loaded).toBe(true);
    });
  });

  describe('updateCurrentAdderOrElevationValue', () => {
    it('should set the current adder or elevation value being used in the current estimate', () => {
      const action = annotationsActions.updateCurrentAdderOrElevationValue(57.89);
      const result: AnnotationsState = annotationsReducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.currentAdderOrElevationValue).toEqual(57.89);
    });
  });

  describe('saveLinkedViewAnnotationsSuccess', () => {
    it('should set the saved annotation Groups in annotationGroups', () => {
      const mockSaveGroupObject1: AnnotationGroupSaveObject = <any>{
        annotationGroup: {
          id: '111',
          annotations: [],
          drawingId: '222',
          estimateId: '333',
        },
        crudOperation: CrudOperation.save,
      };
      const mockSaveGroupObject2: AnnotationGroupSaveObject = <any>{
        annotationGroup: {
          id: '345',
          annotations: [],
          drawingId: '321',
          estimateId: '333',
          estimateLineItemId: '',
        },
        crudOperation: CrudOperation.save,
      };

      const state = <any>{
        ...initialState,
        annotationGroups: [{ ...mockSaveGroupObject1.annotationGroup }, { ...mockSaveGroupObject2.annotationGroup }],
      };

      const updatedObject1 = { ...mockSaveGroupObject1.annotationGroup, estimateId: '456' };
      const updatedObject2 = { ...mockSaveGroupObject2.annotationGroup, estimateId: '678' };

      const newSaveGroup1 = { ...mockSaveGroupObject1 };
      const newSaveGroup2 = { ...mockSaveGroupObject2 };

      newSaveGroup1.annotationGroup = updatedObject1;
      newSaveGroup2.annotationGroup = updatedObject2;

      const payload = [newSaveGroup1, newSaveGroup2];

      const action = annotationsActions.saveLinkedViewAnnotationsSuccess(payload);
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toEqual(2);
      expect(result.annotationGroups[0].estimateId).toEqual('456');
      expect(result.annotationGroups[1].estimateId).toEqual('678');
    });

    it('should replace the annotation Group in annotationGroups if already exists with the same drawingId', () => {
      const saveGroupObject1 = {
        annotationGroup: {
          id: '111',
          annotations: [],
          drawingId: '222',
          estimateId: '333',
        },
        crudOperation: CrudOperation.save,
      } as AnnotationGroupSaveObject;
      const saveGroupObject2 = {
        annotationGroup: {
          id: '345',
          annotations: [],
          drawingId: '321',
          estimateId: '333',
          estimateLineItemId: '',
        },
        crudOperation: CrudOperation.save,
      } as AnnotationGroupSaveObject;

      const state = <any>{
        ...initialState,
        drawingId: '321',
      };

      const payload = [saveGroupObject1, saveGroupObject2];
      const expected = [saveGroupObject2.annotationGroup];

      const action = annotationsActions.saveLinkedViewAnnotationsSuccess(payload);
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toEqual(1); //only 1 of the 2 has the same drawingId
      expect(result.annotationGroups).toEqual(expected as AnnotationGroup[]);
    });

    it('should update annotationsSaved', () => {
      const previousState = deepFreeze({ ...initialState });
      const result = annotationsReducer(
        previousState,
        annotationsActions.saveLinkedViewAnnotationsSuccess([
          { annotationGroup: { id: 'test-groupId1', drawingId: 'test-drawingId1' }, crudOperation: CrudOperation.save },
          { annotationGroup: { id: 'test-groupId2', drawingId: 'test-drawingId2' }, crudOperation: CrudOperation.save },
        ] as AnnotationGroupSaveObject[])
      );

      expect(result.annotationsSaved).toEqual({
        annotationGroupIds: ['test-groupId1', 'test-groupId2'],
        drawingId: undefined,
        replacedAnnotationGroups: [],
        correlationId: 'new-guid',
      });
    });
  });

  describe('deleteAnnotationGroupById', () => {
    it('should set isAnnotationGroupError to false and isAnnotationGroupDeleted to false', () => {
      const state = <any>{ ...initialState, isAnnotationGroupError: true, isAnnotationGroupDeleted: true };
      const action = annotationsActions.deleteAnnotationGroupById('payload');
      const result = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.isAnnotationGroupError).toBe(false);
      expect(result.isAnnotationGroupDeleted).toBe(false);
    });
  });

  describe('deleteAnnotationGroupByIdError', () => {
    it('should set isAnnotationGroupError to false and isAnnotationGroupDeleted to false', () => {
      const state = <any>{ ...initialState, isAnnotationGroupError: false, isAnnotationGroupDeleted: true };
      const action = annotationsActions.deleteAnnotationGroupByIdError('payload');
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.isAnnotationGroupError).toBe(true);
      expect(result.isAnnotationGroupDeleted).toBe(false);
    });
  });

  describe('deleteAnnotationGroupsByItemIds (request actions)', () => {
    it('should reset flags when deleteAnnotationGroupsByItemIds is dispatched', () => {
      const state = <any>{ ...initialState, isAnnotationGroupError: true, isAnnotationGroupDeleted: true };
      const action = annotationsActions.deleteAnnotationGroupsByItemIds(['takeoff-1']);
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result.isAnnotationGroupError).toBe(false);
      expect(result.isAnnotationGroupDeleted).toBe(false);
    });

    it('should reset flags when deleteAnnotationGroupsByItemIdsFromTypical is dispatched', () => {
      const state = <any>{ ...initialState, isAnnotationGroupError: true, isAnnotationGroupDeleted: true };
      const action = annotationsActions.deleteAnnotationGroupsByItemIdsFromTypical(['takeoff-1'], 'typicalHeaderId');
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result.isAnnotationGroupError).toBe(false);
      expect(result.isAnnotationGroupDeleted).toBe(false);
    });
  });

  describe('deleteAnnotationGroupsByItemIds (error actions)', () => {
    it('should set flags when deleteAnnotationGroupsByItemIdsError is dispatched', () => {
      const state = <any>{ ...initialState, isAnnotationGroupError: false, isAnnotationGroupDeleted: true };
      const action = annotationsActions.deleteAnnotationGroupsByItemIdsError();
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result.isAnnotationGroupError).toBe(true);
      expect(result.isAnnotationGroupDeleted).toBe(false);
    });

    it('should set flags when deleteAnnotationGroupsByItemIdsFromTypicalError is dispatched', () => {
      const state = <any>{ ...initialState, isAnnotationGroupError: false, isAnnotationGroupDeleted: true };
      const action = annotationsActions.deleteAnnotationGroupsByItemIdsFromTypicalError();
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result.isAnnotationGroupError).toBe(true);
      expect(result.isAnnotationGroupDeleted).toBe(false);
    });
  });

  describe('deleteAnnotationGroupByIdSuccess', () => {
    it('should remove the deleted annotation group with the passed in group id', () => {
      const state = {
        ...initialState,
        annotationGroups: [
          {
            id: '111',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: '999',
            order: 1,
          },
          {
            id: '156',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: '123456',
            order: 2,
          },
        ],
        isAnnotationGroupDeleted: false,
      } as AnnotationsState;

      const action = annotationsActions.deleteAnnotationGroupByIdSuccess('111');
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.annotationGroups).toEqual([
        {
          id: '156',
          annotations: [],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: '123456',
          order: 2,
        },
      ]);
      expect(result.isAnnotationGroupDeleted).toBe(true);
      expect(result.annotationsDeleted).toEqual({ drawingId: '222', correlationId: 'new-guid' });
    });

    it('should remove the deleted annotation group with multi drawing link to deleted group id', () => {
      const state = {
        ...initialState,
        annotationGroups: [
          {
            id: '222',
            multiPageId: 'test-multiPageId',
            annotations: [{}, { multiDrawingLink: { allCounts: [{ groupId: 'group-id-to-delete' }] } }],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: '999',
            order: 1,
          },
          {
            id: '156',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: '123456',
            order: 2,
          },
        ],
        isAnnotationGroupDeleted: false,
      } as AnnotationsState;
      const action = annotationsActions.deleteAnnotationGroupByIdSuccess('group-id-to-delete');

      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.annotationGroups).toEqual([
        {
          id: '156',
          annotations: [],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: '123456',
          order: 2,
        },
      ]);
      expect(result.isAnnotationGroupDeleted).toBe(true);
      expect(result.annotationsDeleted).toEqual({
        drawingId: undefined,
        correlationId: 'new-guid',
      });
    });
  });

  describe('AnnotationCommands.syncSavedAnnotationGroup and commitPendingAnnotationGroupSuccess', () => {
    [annotationsActions.commitPendingAnnotationGroupsSuccess, AnnotationCommands.syncSavedAnnotationGroups].forEach(
      (annotationAction) => {
        it('should add a new annotation group in annotationGroups', () => {
          const mockNewAnnotationGroup: AnnotationGroup = {
            id: '111',
            annotations: [],
            drawingId: 'test-drawingId',
            estimateId: '333',
            estimateLineItemId: null,
            order: 1,
          } as AnnotationGroup;

          const action =
            annotationAction.type === '[Annotations API] Sync Saved Annotation Groups'
              ? AnnotationCommands.syncSavedAnnotationGroups([mockNewAnnotationGroup])
              : annotationsActions.commitPendingAnnotationGroupsSuccess([mockNewAnnotationGroup]);
          const state = Object.freeze({ ...initialState, drawingId: 'test-drawingId' });
          const result: AnnotationsState = annotationsReducer(state, action);

          expect(result).toBeDefined();
          expect(result.annotationGroups.length).toEqual(1);
          expect(result.annotationGroups[0]).toEqual(mockNewAnnotationGroup);
        });

        it('should find and replace an existing annotation group in annotationGroups', () => {
          const mockNewAnnotationGroup: AnnotationGroup = {
            id: 'g1',
            annotations: <any>[
              { id: 'a1', type: 'line', groupType: 'arrow', groupId: 'g1' },
              { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1', height: 4242 },
              { id: 'a3', type: 'circle', groupType: 'arrow', groupId: 'g1' },
            ],
            drawingId: 'test-drawingId',
            estimateId: '333',
            estimateLineItemId: null,
            order: 1,
          };

          const state = <any>{
            ...initialState,
            drawingId: 'test-drawingId',
            annotationGroups: [
              {
                ...mockNewAnnotationGroup,
                annotations: [{ id: 'a1', type: 'triangle', groupType: 'triangle', groupId: 'g1', height: 42 }],
              },
              { ...mockNewAnnotationGroup, id: 'g2' },
            ],
          };
          deepFreeze(state);

          const action =
            annotationAction.type === '[Annotations API] Sync Saved Annotation Groups'
              ? AnnotationCommands.syncSavedAnnotationGroups([mockNewAnnotationGroup])
              : annotationsActions.commitPendingAnnotationGroupsSuccess([mockNewAnnotationGroup]);

          const result: AnnotationsState = annotationsReducer(state, action);

          expect(result).toBeDefined();
          expect(result.annotationGroups.length).toEqual(2);
          expect(result.annotationGroups.some((a) => a.id === 'g2'));
          const found = result.annotationGroups.find((a) => a.id === 'g1');
          expect(found.annotations.length).toEqual(3);
          expect(found.annotations[1].height).toEqual(4242);
        });

        it('should update annotationsSaved with replaced group', () => {
          const state = {
            ...initialState,
            drawingId: 'test-drawingId',
            annotationGroups: [
              {
                id: 'test-groupId',
                estimateLineItemId: null,
              } as AnnotationGroup,
            ],
          };
          deepFreeze(state);

          const mockNewAnnotationGroup: AnnotationGroup = {
            id: 'test-groupId',
            drawingId: 'test-drawingId',
            estimateLineItemId: 'test-takeoffId',
          } as AnnotationGroup;

          const action =
            annotationAction.type === '[Annotations API] Sync Saved Annotation Groups'
              ? AnnotationCommands.syncSavedAnnotationGroups([mockNewAnnotationGroup])
              : annotationsActions.commitPendingAnnotationGroupsSuccess([mockNewAnnotationGroup]);

          const result: AnnotationsState = annotationsReducer(state, action);

          expect(result.annotationsSaved).toEqual({
            annotationGroupIds: ['test-groupId'],
            drawingId: 'test-drawingId',
            replacedAnnotationGroups: [
              {
                id: 'test-groupId',
                estimateLineItemId: null,
              } as AnnotationGroup,
            ],
            correlationId: 'new-guid',
          });
        });

        it('should update annotationsSaved without replaced group', () => {
          const mockNewAnnotationGroup = {
            id: 'test-groupId',
            drawingId: 'test-drawingId',
          } as AnnotationGroup;

          const action =
            annotationAction.type === '[Annotations API] Sync Saved Annotation Groups'
              ? AnnotationCommands.syncSavedAnnotationGroups([mockNewAnnotationGroup])
              : annotationsActions.commitPendingAnnotationGroupsSuccess([mockNewAnnotationGroup]);

          const state = Object.freeze({
            ...initialState,
            drawingId: 'test-drawingId',
          });
          const result: AnnotationsState = annotationsReducer(state, action);

          expect(result.annotationsSaved).toEqual({
            annotationGroupIds: ['test-groupId'],
            drawingId: 'test-drawingId',
            replacedAnnotationGroups: [],
            correlationId: 'new-guid',
          });
        });

        it('should find and replace an existing continuation points from other annotations group with in the same multi-page ', () => {
          const mockNewAnnotationGroup1: AnnotationGroup = {
            id: 'g1',
            multiPageId: 'multiPageId',
            annotations: <any>[
              {
                id: 'a1',
                type: 'line',
                groupType: 'arrow',
                groupId: 'g1',
              },
              { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1' },
              {
                id: 'a3',
                type: 'circle',
                groupType: 'arrow',
                groupId: 'g1',
                multiDrawingLink: { allCounts: [{ count: 1, length: 2, segment: 3 }] },
              },
            ],
            drawingId: 'test-drawingId',
            estimateId: '333',
            estimateLineItemId: null,
            order: 1,
          };

          const mockNewAnnotationGroup2: AnnotationGroup = {
            id: 'g2',
            multiPageId: 'multiPageId',
            annotations: <any>[
              {
                id: 'a1',
                type: 'line',
                groupType: 'arrow',
                groupId: 'g2',
                multiDrawingLink: {
                  allCounts: [
                    { count: 1, length: 2, segment: 3 },
                    { count: 4, length: 5, segment: 6 },
                  ],
                },
              },
              { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
              {
                id: 'a3',
                type: 'circle',
                groupType: 'arrow',
                groupId: 'g2',
              },
            ],
            drawingId: 'test-drawingId',
            estimateId: '333',
            estimateLineItemId: null,
            order: 2,
          };

          const state = {
            ...initialState,
            drawingId: 'test-drawingId',
            annotationGroups: [
              {
                ...mockNewAnnotationGroup1,
              },
            ],
          };
          deepFreeze(state);

          const action =
            annotationAction.type === '[Annotations API] Sync Saved Annotation Groups'
              ? AnnotationCommands.syncSavedAnnotationGroups([mockNewAnnotationGroup2])
              : annotationsActions.commitPendingAnnotationGroupsSuccess([mockNewAnnotationGroup2]);

          const result: AnnotationsState = annotationsReducer(state, action);

          expect(result).toBeDefined();
          const found = result.annotationGroups.find((a) => a.id === 'g1');
          expect(found.annotations.length).toEqual(3);
          const contPoint = found.annotations[2] as AnnotationWith<'multiDrawingLink'>;
          expect(contPoint.multiDrawingLink.allCounts.length).toEqual(2);
          expect(contPoint.multiDrawingLink.allCounts).toEqual(
            (mockNewAnnotationGroup2.annotations[0] as AnnotationWith<'multiDrawingLink'>).multiDrawingLink.allCounts
          );
        });

        it('should try to replace a group with multipageid and no annotation with multilink properties', () => {
          const mockNewAnnotationGroup1: AnnotationGroup = {
            id: 'g1',
            multiPageId: 'multiPageId',
            annotations: <any>[
              {
                id: 'a1',
                type: 'line',
                groupType: 'arrow',
                groupId: 'g1',
              },
              { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1' },
              {
                id: 'a3',
                type: 'circle',
                groupType: 'arrow',
                groupId: 'g1',
                multiDrawingLink: { allCounts: [{ count: 1, length: 2, segment: 3 }] },
              },
            ],
            drawingId: 'test-drawingId',
            estimateId: '333',
            estimateLineItemId: 'estimateLineId',
            order: 1,
          };

          const mockNewAnnotationGroup2: AnnotationGroup = {
            id: 'g2',
            multiPageId: 'multiPageId',
            annotations: <any>[
              {
                id: 'a1',
                type: 'line',
                groupType: 'arrow',
                groupId: 'g2',
              },
              { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
              {
                id: 'a3',
                type: 'circle',
                groupType: 'arrow',
                groupId: 'g2',
              },
            ],
            drawingId: 'test-drawingId',
            estimateId: '333',
            estimateLineItemId: 'estimateLineId',
            order: 2,
          };

          const state = <any>{
            ...initialState,
            drawingId: 'test-drawingId',
            annotationGroups: [
              {
                ...mockNewAnnotationGroup1,
              },
            ],
          };

          const action =
            annotationAction.type === '[Annotations API] Sync Saved Annotation Groups'
              ? AnnotationCommands.syncSavedAnnotationGroups([mockNewAnnotationGroup2])
              : annotationsActions.commitPendingAnnotationGroupsSuccess([mockNewAnnotationGroup2]);

          const result: AnnotationsState = annotationsReducer(state, action);

          expect(result).toBeDefined();
          const found = result.annotationGroups.find((a) => a.id === 'g1');
          expect(found.annotations.length).toEqual(3);
          expect(found.estimateLineItemId).toEqual('estimateLineId');
          const contPoint = found.annotations[2] as AnnotationWith<'multiDrawingLink'>;
          expect(contPoint.multiDrawingLink.allCounts).toEqual(undefined);
        });

        it('should update estimate line item and takeoff for groups in the same multi-page ', () => {
          const mockNewAnnotationGroup1: AnnotationGroup = {
            id: 'g1',
            multiPageId: 'multiPageId',
            estimateLineItemId: 'estimateLineItemId1',
            annotations: <any>[
              {
                id: 'a1',
                type: 'line',
                groupType: 'arrow',
                groupId: 'g1',
                takeoffId: 'estimateLineItemId1',
              },
              { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1', takeoffId: 'estimateLineItemId1' },
              {
                id: 'a3',
                type: 'circle',
                groupType: 'arrow',
                groupId: 'g1',
                takeoffId: 'estimateLineItemId1',
                multiDrawingLink: { allCounts: [{ count: 1, length: 2, segment: 3 }] },
              },
            ],
            drawingId: 'test-drawingId',
            estimateId: '333',
            order: 1,
          };

          const mockNewAnnotationGroup2: AnnotationGroup = {
            id: 'g2',
            multiPageId: 'multiPageId',
            annotations: <any>[
              {
                id: 'a1',
                type: 'line',
                groupType: 'arrow',
                groupId: 'g2',
                multiDrawingLink: {
                  allCounts: [
                    { count: 1, length: 2, segment: 3 },
                    { count: 4, length: 5, segment: 6 },
                  ],
                },
              },
              { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
              {
                id: 'a3',
                type: 'circle',
                groupType: 'arrow',
                groupId: 'g2',
              },
            ],
            drawingId: 'test-drawingId',
            estimateId: '333',
            estimateLineItemId: null,
            order: 2,
          };

          const state = <any>{
            ...initialState,
            drawingId: 'test-drawingId',
            annotationGroups: [mockNewAnnotationGroup1, mockNewAnnotationGroup2],
          };
          deepFreeze(state);

          const action =
            annotationAction.type === '[Annotations API] Sync Saved Annotation Groups'
              ? AnnotationCommands.syncSavedAnnotationGroups([mockNewAnnotationGroup1])
              : annotationsActions.commitPendingAnnotationGroupsSuccess([mockNewAnnotationGroup1]);

          const result: AnnotationsState = annotationsReducer(state, action);

          expect(result).toBeDefined();
          const found = result.annotationGroups.find((a) => a.id === 'g2');
          expect(found.estimateLineItemId).toEqual(mockNewAnnotationGroup1.estimateLineItemId);
          found.annotations.forEach((annotation: TakeoffAnnotation) => {
            expect(annotation.takeoffId).toEqual(mockNewAnnotationGroup1.estimateLineItemId);
          });
        });

        it('should not modify other state variables (such as loaded; see HON-20077)', () => {
          const state = {
            ...initialState,
            drawingId: 'test-drawingId',
            annotationGroups: [
              {
                id: 'test-groupId',
                estimateLineItemId: null,
              } as AnnotationGroup,
            ],
            loaded: true,
          };
          deepFreeze(state);

          const mockNewAnnotationGroup = {
            id: 'test-groupId',
            estimateLineItemId: 'test-takeoffId',
          } as AnnotationGroup;

          const action =
            annotationAction.type === '[Annotations API] Sync Saved Annotation Groups'
              ? AnnotationCommands.syncSavedAnnotationGroups([mockNewAnnotationGroup])
              : annotationsActions.commitPendingAnnotationGroupsSuccess([mockNewAnnotationGroup]);

          const result: AnnotationsState = annotationsReducer(state, action);

          expect(result.loaded).toBe(true);
        });

        it('should not add saved annotation group to list if it is from a different drawing', () => {
          const state = Object.freeze({
            ...initialState,
            drawingId: 'not-test-drawingId',
            annotationGroups: [],
          });

          const mockNewAnnotationGroup: AnnotationGroup = {
            id: 'test-groupId',
            annotations: [],
            drawingId: 'test-drawingId',
            estimateId: 'test-estimateId',
            estimateLineItemId: null,
            order: 1,
          } as AnnotationGroup;

          const action =
            annotationAction.type === '[Annotations API] Sync Saved Annotation Groups'
              ? AnnotationCommands.syncSavedAnnotationGroups([mockNewAnnotationGroup])
              : annotationsActions.commitPendingAnnotationGroupsSuccess([mockNewAnnotationGroup]);

          const result: AnnotationsState = annotationsReducer(state, action);

          expect(result).toBeDefined();
          expect(result.annotationGroups).toEqual([]);
        });

        it('should set filterTakeoffIds with the estimateLineItemId from the saved group', () => {
          const state = Object.freeze({
            ...initialState,
            drawingId: 'not-test-drawingId',
            annotationGroups: [],
            filterTakeoffIds: ['test-takeoffId', 'test-estimateLineItemId'],
          });

          const mockNewAnnotationGroup: AnnotationGroup = {
            id: 'test-groupId',
            annotations: [],
            drawingId: 'test-drawingId',
            estimateId: 'test-estimateId',
            estimateLineItemId: 'test-estimateLineItemId',
            order: 1,
          } as AnnotationGroup;

          const action =
            annotationAction.type === '[Annotations API] Sync Saved Annotation Groups'
              ? AnnotationCommands.syncSavedAnnotationGroups([mockNewAnnotationGroup])
              : annotationsActions.commitPendingAnnotationGroupsSuccess([mockNewAnnotationGroup]);

          const result: AnnotationsState = annotationsReducer(state, action);

          expect(result).toBeDefined();
          expect(result.filterTakeoffIds).toEqual(['test-takeoffId', 'test-estimateLineItemId']);
        });

        it('should not add the estimateLineItemId from the saved group if filterTakeoffIds is empty', () => {
          const state = Object.freeze({
            ...initialState,
            drawingId: 'not-test-drawingId',
            annotationGroups: [],
            filterTakeoffIds: [],
          });

          const mockNewAnnotationGroup: AnnotationGroup = {
            id: 'test-groupId',
            annotations: [],
            drawingId: 'test-drawingId',
            estimateId: 'test-estimateId',
            estimateLineItemId: 'test-estimateLineItemId',
            order: 1,
          } as AnnotationGroup;

          const action =
            annotationAction.type === '[Annotations API] Sync Saved Annotation Groups'
              ? AnnotationCommands.syncSavedAnnotationGroups([mockNewAnnotationGroup])
              : annotationsActions.commitPendingAnnotationGroupsSuccess([mockNewAnnotationGroup]);

          const result: AnnotationsState = annotationsReducer(state, action);

          expect(result).toBeDefined();
          expect(result.filterTakeoffIds).toEqual([]);
        });

        it('should synchronize multi page run groups', () => {
          const mockNewAnnotationGroup1: AnnotationGroup = {
            id: 'g1',
            multiPageId: 'multiPageId',
            annotations: <any>[
              {
                id: 'a1',
                type: 'line',
                groupType: 'arrow',
                groupId: 'g1',
              },
              { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1' },
              {
                id: 'a3',
                type: 'circle',
                groupType: 'arrow',
                groupId: 'g1',
                multiDrawingLink: { allCounts: [{ count: 1, length: 2, segment: 3 }] },
              },
            ],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: null,
            order: 1,
          };

          const mockNewAnnotationGroup2: AnnotationGroup = {
            id: 'g2',
            multiPageId: 'multiPageId',
            annotations: <any>[
              {
                id: 'a1',
                type: 'line',
                groupType: 'arrow',
                groupId: 'g2',
                multiDrawingLink: {
                  allCounts: [
                    { count: 1, length: 2, segment: 3 },
                    { count: 4, length: 5, segment: 6 },
                  ],
                },
              },
              { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
              {
                id: 'a3',
                type: 'circle',
                groupType: 'arrow',
                groupId: 'g2',
              },
            ],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: null,
            order: 2,
          };

          const state = <any>{
            ...initialState,
            drawingId: '222',
            annotationGroups: [
              {
                ...mockNewAnnotationGroup1,
              },
            ],
          };
          const annotationGroups: AnnotationGroup[] = [mockNewAnnotationGroup2];

          const action =
            annotationAction.type === '[Annotations API] Sync Saved Annotation Groups'
              ? AnnotationCommands.syncSavedAnnotationGroups(annotationGroups)
              : annotationsActions.commitPendingAnnotationGroupsSuccess(annotationGroups);

          const result: AnnotationsState = annotationsReducer(state, action);

          expect(result).toBeDefined();
          const found = result.annotationGroups.find((a) => a.id === 'g1');
          expect(found.annotations.length).toEqual(3);
          const countPoint = found.annotations[2] as AnnotationWith<'multiDrawingLink'>;
          expect(countPoint.multiDrawingLink.allCounts.length).toEqual(2);
          expect(countPoint.multiDrawingLink.allCounts).toEqual(
            (mockNewAnnotationGroup2.annotations[0] as AnnotationWith<'multiDrawingLink'>).multiDrawingLink.allCounts
          );
        });

        it('should synchronize multi page run groups with existing groups', () => {
          const mockAnnotationGroup1: AnnotationGroup = {
            id: 'g1',
            multiPageId: 'multiPageId',
            annotations: <any>[
              {
                id: 'a1',
                type: 'line',
                groupType: 'arrow',
                groupId: 'g1',
              },
              { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1' },
              {
                id: 'a3',
                type: 'circle',
                groupType: 'arrow',
                groupId: 'g1',
                multiDrawingLink: { allCounts: [{ count: 1, length: 2, segment: 3 }] },
              },
            ],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: null,
            order: 1,
          };

          const mockAnnotationGroup2: AnnotationGroup = {
            id: 'g2',
            multiPageId: 'multiPageId',
            annotations: <any>[
              {
                id: 'a1',
                type: 'line',
                groupType: 'arrow',
                groupId: 'g2',
                multiDrawingLink: {
                  allCounts: [
                    { count: 1, length: 2, segment: 3 },
                    { count: 4, length: 5, segment: 6 },
                  ],
                },
              },
              { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
              {
                id: 'a3',
                type: 'circle',
                groupType: 'arrow',
                groupId: 'g2',
              },
            ],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: null,
            order: 2,
          };

          const mockNewAnnotationGroup2: AnnotationGroup = {
            id: 'g2',
            multiPageId: 'multiPageId',
            annotations: <any>[
              {
                id: 'a1',
                type: 'line',
                groupType: 'arrow',
                groupId: 'g2',
                multiDrawingLink: {
                  allCounts: [
                    { count: 1, length: 2, segment: 3 },
                    { count: 12, length: 33, segment: 9 },
                  ],
                },
              },
              { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
              {
                id: 'a3',
                type: 'circle',
                groupType: 'arrow',
                groupId: 'g2',
              },
              { id: 'a4', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
              {
                id: 'a5',
                type: 'circle',
                groupType: 'arrow',
                groupId: 'g2',
              },
            ],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: null,
            order: 2,
          };
          const state = <any>{
            ...initialState,
            drawingId: '222',
            annotationGroups: [mockAnnotationGroup1, mockAnnotationGroup2],
          };

          const annotationGroups: AnnotationGroup[] = [mockNewAnnotationGroup2];

          const action =
            annotationAction.type === '[Annotations API] Sync Saved Annotation Groups'
              ? AnnotationCommands.syncSavedAnnotationGroups(annotationGroups)
              : annotationsActions.commitPendingAnnotationGroupsSuccess(annotationGroups);

          const result: AnnotationsState = annotationsReducer(state, action);

          expect(result).toBeDefined();
          const foundGroup1 = result.annotationGroups.find((a) => a.id === 'g1');
          expect(foundGroup1.annotations.length).toEqual(3);
          const countPointGroup1 = foundGroup1.annotations[2] as AnnotationWith<'multiDrawingLink'>;
          expect(countPointGroup1.multiDrawingLink.allCounts.length).toEqual(2);
          expect(countPointGroup1.multiDrawingLink.allCounts).toEqual(
            (mockNewAnnotationGroup2.annotations[0] as AnnotationWith<'multiDrawingLink'>).multiDrawingLink.allCounts
          );
        });
      }
    );
  });

  describe('setPendingAnnotationGroups', () => {
    it('should set the pending annotation groups', () => {
      const group1 = { id: 'test-groupId1', drawingId: 'test-drawingId1' } as AnnotationGroup;
      const group2 = { id: 'test-groupId2', drawingId: 'test-drawingId2' } as AnnotationGroup;

      const action1 = annotationsActions.setPendingAnnotationGroups([group1]);
      const result1: AnnotationsState = annotationsReducer(initialState, action1);

      expect(result1).toBeDefined();
      expect(result1.pendingAnnotationGroupsById).toEqual({
        'test-groupId1': { id: 'test-groupId1', drawingId: 'test-drawingId1' } as AnnotationGroup,
      });

      const action2 = annotationsActions.setPendingAnnotationGroups([group2]);
      const result2: AnnotationsState = annotationsReducer(result1, action2);

      expect(result2).toBeDefined();
      expect(result2.pendingAnnotationGroupsById).toEqual({
        'test-groupId1': { id: 'test-groupId1', drawingId: 'test-drawingId1' } as AnnotationGroup,
        'test-groupId2': { id: 'test-groupId2', drawingId: 'test-drawingId2' } as AnnotationGroup,
      });

      const group3 = { id: 'test-groupId2', drawingId: 'test-drawingId3' } as AnnotationGroup;

      const action3 = annotationsActions.setPendingAnnotationGroups([group3]);
      const result3: AnnotationsState = annotationsReducer(result2, action3);

      expect(result3).toBeDefined();
      expect(result3.pendingAnnotationGroupsById).toEqual({
        'test-groupId1': { id: 'test-groupId1', drawingId: 'test-drawingId1' } as AnnotationGroup,
        'test-groupId2': { id: 'test-groupId2', drawingId: 'test-drawingId3' } as AnnotationGroup,
      });
    });

    it('should update pending links between related multi-page annotation groups', () => {
      const group1: AnnotationGroup = {
        id: 'group-1',
        multiPageId: 'multi-page-id-1',
        drawingId: 'drawing-1',
        estimateId: 'estimate-1',
        annotations: [
          <Annotation>{
            id: 'anno-1-1',
            type: AnnotationType.line,
            groupId: 'group-1',
          },
          <Annotation>{
            id: 'anno-1-2',
            type: AnnotationType.circle,
            groupId: 'group-1',
            multiDrawingLink: <any>{
              linkPointId: 'anno-2-1',
              linkGroupId: 'group-2',
              thisRevisionId: 'revision-1',
              thisDrawingName: 'Drawing 1',
              allCounts: [{ groupId: 'group-1', drawingId: 'drawing-1', count: 2, segment: 1, length: 10 }],
            },
          },
        ],
        estimateLineItemId: 'estimate-1',
        order: 1,
      };

      const group2: AnnotationGroup = {
        id: 'group-2',
        multiPageId: 'multi-page-id-1',
        drawingId: 'drawing-2',
        estimateId: 'estimate-1',
        annotations: [
          <Annotation>{
            id: 'anno-2-1',
            type: AnnotationType.circle,
            groupId: 'group-2',
            multiDrawingLink: <any>{
              linkPointId: 'PENDING',
              linkGroupId: null,
              allCounts: [],
            },
          },
          <Annotation>{
            id: 'anno-2-2',
            type: AnnotationType.line,
            groupId: 'group-2',
          },
        ],
        estimateLineItemId: '12',
        order: 1,
      };

      const action1 = annotationsActions.setPendingAnnotationGroups([group2]);
      const initialStateWithGroup2 = annotationsReducer(initialState, action1);

      const action2 = annotationsActions.setPendingAnnotationGroups([group1]);
      const result = annotationsReducer(initialStateWithGroup2, action2);

      const updatedGroup2 = result.pendingAnnotationGroupsById['group-2'];
      expect('multiDrawingLink' in updatedGroup2.annotations[0]).toBe(true);
      const link = (updatedGroup2.annotations[0] as any).multiDrawingLink;
      expect(link.linkPointId).toBe('anno-1-2');
      expect(link.linkGroupId).toBe('group-1');
      expect(link.linkRevisionId).toBe('revision-1');
      expect(link.linkDrawingName).toBe('Drawing 1');
    });

    it('should not update anything when no pending link is found', () => {
      const group1: AnnotationGroup = {
        id: 'group-1',
        multiPageId: 'multi-page-id-1',
        drawingId: 'drawing-1',
        estimateId: 'estimate-1',
        annotations: [
          <Annotation>{
            id: 'anno-1-1',
            type: AnnotationType.line,
            groupId: 'group-1',
          },
          <Annotation>{
            id: 'anno-1-2',
            type: AnnotationType.circle,
            groupId: 'group-1',
            multiDrawingLink: <any>{
              linkPointId: 'anno-2-1',
              linkGroupId: 'group-2',
              thisRevisionId: 'revision-1',
              thisDrawingName: 'drawing-1',
              allCounts: [{ groupId: 'group-1', drawingId: 'drawing-1', count: 2, segment: 1, length: 10 }],
            },
          },
        ],
        estimateLineItemId: 'estimate-1',
        order: 1,
      };

      const group2: AnnotationGroup = {
        id: 'group-2',
        multiPageId: 'multi-page-id-1',
        drawingId: 'drawing-2',
        estimateId: 'estimate-1',
        annotations: [
          <Annotation>{
            id: 'anno-2-1',
            type: AnnotationType.circle,
            groupId: 'group-2',
            multiDrawingLink: <any>{
              linkPointId: 'anno-1-2',
              linkGroupId: 'group-1',
              thisRevisionId: 'revision-1',
              thisDrawingName: 'drawing-1',
              linkRevisionId: 'revision-1',
              linkDrawingName: 'drawing-1',
              allCounts: [{ groupId: 'group-1', drawingId: 'drawing-1', count: 2, segment: 1, length: 10 }],
            },
          },
          <Annotation>{
            id: 'anno-2-2',
            type: AnnotationType.line,
            groupId: 'group-2',
          },
        ],
        estimateLineItemId: '12',
        order: 1,
      };

      const action1 = annotationsActions.setPendingAnnotationGroups([group2]);
      const initialStateWithGroup2 = annotationsReducer(initialState, action1);

      const action2 = annotationsActions.setPendingAnnotationGroups([group1]);
      const result = annotationsReducer(initialStateWithGroup2, action2);

      const updatedGroup1 = result.pendingAnnotationGroupsById['group-1'];
      expect('multiDrawingLink' in updatedGroup1.annotations[1]).toBe(true);
      expect((updatedGroup1.annotations[1] as any).multiDrawingLink).toEqual(
        (group1.annotations[1] as any).multiDrawingLink
      );

      const updatedGroup2 = result.pendingAnnotationGroupsById['group-2'];
      expect('multiDrawingLink' in updatedGroup2.annotations[0]).toBe(true);
      expect((updatedGroup2.annotations[0] as any).multiDrawingLink).toEqual(
        (group2.annotations[0] as any).multiDrawingLink
      );
    });
  });

  describe('commitPendingAnnotationGroups, commitPendingLinkedAnnotationGroups, and AnnotationCommands.commitPendingLinkedAnnotationGroups', () => {
    [
      annotationsActions.commitPendingAnnotationGroups,
      annotationsActions.commitPendingLinkedAnnotationGroups,
      AnnotationCommands.commitPendingLinkedAnnotationGroups,
    ].forEach((actionCreator) => {
      it(`should remove pending groups and add them to annotationGroupsBeingSaved for ${actionCreator.type}`, () => {
        const pendingGroup1 = { id: 'pending-group-1', drawingId: 'drawing-1' } as AnnotationGroup;
        const pendingGroup2 = { id: 'pending-group-2', drawingId: 'drawing-2' } as AnnotationGroup;

        const state: AnnotationsState = {
          ...initialState,
          annotationGroupsBeingSaved: [],
          pendingAnnotationGroupsById: {
            [pendingGroup1.id]: pendingGroup1,
            [pendingGroup2.id]: pendingGroup2,
          },
        } as AnnotationsState;

        const groupsToCommit = [
          { ...pendingGroup1, description: 'committed version of group 1' },
          { ...pendingGroup2, description: 'committed version of group 2' },
        ] as AnnotationGroup[];

        const action = actionCreator(groupsToCommit);
        const result: AnnotationsState = annotationsReducer(state, action);

        expect(result.pendingAnnotationGroupsById).toEqual({});
        expect(result.annotationGroupsBeingSaved).toEqual(groupsToCommit);
        expect(result.annotationGroupsBeingSaved).toHaveLength(2);
      });

      it(`should handle duplicate groups by overwriting in annotationGroupsBeingSaved for ${actionCreator.type}`, () => {
        const existingGroup = { id: 'existing-group', drawingId: 'drawing-1', description: 'old' } as AnnotationGroup;
        const pendingGroup = { id: 'pending-group', drawingId: 'drawing-2' } as AnnotationGroup;

        const state: AnnotationsState = {
          ...initialState,
          annotationGroupsBeingSaved: [existingGroup],
          pendingAnnotationGroupsById: {
            [pendingGroup.id]: pendingGroup,
            [existingGroup.id]: { ...existingGroup, description: 'updated pending' } as AnnotationGroup,
          },
        } as AnnotationsState;

        const groupsToCommit = [
          { ...existingGroup, description: 'updated committed' },
          pendingGroup,
        ] as AnnotationGroup[];

        const action = actionCreator(groupsToCommit);
        const result: AnnotationsState = annotationsReducer(state, action);

        expect(result.pendingAnnotationGroupsById).toEqual({});
        expect(result.annotationGroupsBeingSaved).toHaveLength(2);
        expect(result.annotationGroupsBeingSaved.find((g) => g.id === 'existing-group')?.description).toBe(
          'updated committed'
        );
        expect(result.annotationGroupsBeingSaved.find((g) => g.id === 'pending-group')).toEqual(pendingGroup);
      });

      it(`should preserve other pending groups not being committed for ${actionCreator.type}`, () => {
        const pendingGroup1 = { id: 'pending-group-1', drawingId: 'drawing-1' } as AnnotationGroup;
        const pendingGroup2 = { id: 'pending-group-2', drawingId: 'drawing-2' } as AnnotationGroup;
        const pendingGroup3 = { id: 'pending-group-3', drawingId: 'drawing-3' } as AnnotationGroup;

        const state: AnnotationsState = {
          ...initialState,
          annotationGroupsBeingSaved: [],
          pendingAnnotationGroupsById: {
            [pendingGroup1.id]: pendingGroup1,
            [pendingGroup2.id]: pendingGroup2,
            [pendingGroup3.id]: pendingGroup3,
          },
        } as AnnotationsState;

        const groupsToCommit = [pendingGroup1, pendingGroup2] as AnnotationGroup[];

        const action = actionCreator(groupsToCommit);
        const result: AnnotationsState = annotationsReducer(state, action);

        expect(result.pendingAnnotationGroupsById).toEqual({
          [pendingGroup3.id]: pendingGroup3,
        });
        expect(result.annotationGroupsBeingSaved).toEqual(groupsToCommit);
        expect(result.annotationGroupsBeingSaved).toHaveLength(2);
      });
    });
  });

  describe('discardPendingAnnotationGroup', () => {
    it('should remove the given pending annotation group by id', () => {
      const pendingGroup1 = { id: 'pending-group-id1' } as AnnotationGroup;
      const pendingGroup2 = { id: 'pending-group-id2' } as AnnotationGroup;
      const state = {
        ...initialState,
        pendingAnnotationGroupsById: { 'pending-group-id1': pendingGroup1, 'pending-group-id2': pendingGroup2 },
      } as AnnotationsState;

      const action = annotationsActions.discardPendingAnnotationGroup('pending-group-id2');
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result.pendingAnnotationGroupsById).toEqual({ 'pending-group-id1': pendingGroup1 });
    });
  });

  describe('updateAnnotationGroupUpdateTakeoffSagaSuccess', () => {
    it('should update annotationsSaved', () => {
      const saveObjects = [
        {
          annotationGroup: {
            id: 'saved-group1-id',
            drawingId: 'test-drawingId',
            estimateLineItemId: 'takeoff1-id',
            annotations: [
              {
                id: 'a1',
                type: 'line',
                groupType: 'arrow',
                groupId: 'g1',
              },
              {
                id: 'a2',
                type: 'circle',
                groupType: 'arrow',
                groupId: 'g1',
              },
              {
                id: 'a3',
                type: 'line',
                groupType: 'arrow',
                groupId: 'g1',
              },
            ],
          } as AnnotationGroup,
          crudOperation: CrudOperation.save,
        },
      ] as AnnotationGroupSaveObject[];

      const action = annotationsActions.updateAnnotationGroupsUpdateTakeoffSagaSuccess(saveObjects);
      const result: AnnotationsState = annotationsReducer(
        {
          ...initialState,
          annotationGroups: [
            {
              id: 'saved-group1-id',
              estimateLineItemId: 'takeoff1-id',
              annotations: [
                {
                  id: 'a1',
                  type: 'line',
                  groupType: 'arrow',
                  groupId: 'g1',
                },
                {
                  id: 'a2',
                  type: 'circle',
                  groupType: 'arrow',
                  groupId: 'g1',
                },
              ],
            },
          ] as AnnotationGroup[],
          drawingId: 'test-drawingId',
        },
        action
      );

      expect(result.annotationsSaved).toEqual({
        annotationGroupIds: ['saved-group1-id'],
        drawingId: 'test-drawingId',
        replacedAnnotationGroups: [
          {
            id: 'saved-group1-id',
            estimateLineItemId: 'takeoff1-id',
            annotations: [
              {
                id: 'a1',
                type: 'line',
                groupType: 'arrow',
                groupId: 'g1',
              },
              {
                id: 'a2',
                type: 'circle',
                groupType: 'arrow',
                groupId: 'g1',
              },
            ],
          },
        ] as AnnotationGroup[],
        correlationId: 'new-guid',
      });
    });

    it('should synchronize multi page run groups', () => {
      const mockNewAnnotationGroup1: AnnotationGroup = {
        id: 'g1',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g1',
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g1',
            multiDrawingLink: { allCounts: [{ count: 1, length: 2, segment: 3 }] },
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 1,
      };

      const mockNewAnnotationGroup2: AnnotationGroup = {
        id: 'g2',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g2',
            multiDrawingLink: {
              allCounts: [
                { count: 1, length: 2, segment: 3 },
                { count: 4, length: 5, segment: 6 },
              ],
            },
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g2',
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 2,
      };

      const state = <any>{
        ...initialState,
        drawingId: '222',
        annotationGroups: [
          {
            ...mockNewAnnotationGroup1,
          },
        ],
      };
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: mockNewAnnotationGroup2,
          crudOperation: CrudOperation.save,
          actionType: ActionType.createGroup,
        },
      ];
      const action = annotationsActions.updateAnnotationGroupsUpdateTakeoffSagaSuccess(annotationGroupSaveObjects);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      const found = result.annotationGroups.find((a) => a.id === 'g1');
      expect(found.annotations.length).toEqual(3);
      const countPoint = found.annotations[2] as AnnotationWith<'multiDrawingLink'>;
      expect(countPoint.multiDrawingLink.allCounts.length).toEqual(2);
      expect(countPoint.multiDrawingLink.allCounts).toEqual(
        (mockNewAnnotationGroup2.annotations[0] as AnnotationWith<'multiDrawingLink'>).multiDrawingLink.allCounts
      );
    });

    it('should synchronize multi page run groups with existing groups', () => {
      const mockAnnotationGroup1: AnnotationGroup = {
        id: 'g1',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g1',
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g1',
            multiDrawingLink: { allCounts: [{ count: 1, length: 2, segment: 3 }] },
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 1,
      };

      const mockAnnotationGroup2: AnnotationGroup = {
        id: 'g2',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g2',
            multiDrawingLink: {
              allCounts: [
                { count: 1, length: 2, segment: 3 },
                { count: 4, length: 5, segment: 6 },
              ],
            },
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g2',
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 2,
      };

      const mockNewAnnotationGroup2: AnnotationGroup = {
        id: 'g2',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g2',
            multiDrawingLink: {
              allCounts: [
                { count: 1, length: 2, segment: 3 },
                { count: 12, length: 33, segment: 9 },
              ],
            },
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g2',
          },
          { id: 'a4', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
          {
            id: 'a5',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g2',
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 2,
      };
      const state = <any>{
        ...initialState,
        drawingId: '222',
        annotationGroups: [mockAnnotationGroup1, mockAnnotationGroup2],
      };
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: mockNewAnnotationGroup2,
          crudOperation: CrudOperation.save,
          actionType: ActionType.createGroup,
        },
      ];
      const action = annotationsActions.updateAnnotationGroupsUpdateTakeoffSagaSuccess(annotationGroupSaveObjects);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      const foundGroup1 = result.annotationGroups.find((a) => a.id === 'g1');
      expect(foundGroup1.annotations.length).toEqual(3);
      const countPointGroup1 = foundGroup1.annotations[2] as AnnotationWith<'multiDrawingLink'>;
      expect(countPointGroup1.multiDrawingLink.allCounts.length).toEqual(2);
      expect(countPointGroup1.multiDrawingLink.allCounts).toEqual(
        (mockNewAnnotationGroup2.annotations[0] as AnnotationWith<'multiDrawingLink'>).multiDrawingLink.allCounts
      );
    });
  });

  describe('saveAnnotationGroupsSuccess', () => {
    it('should add an array of annotation groups in annotationGroups', () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: '111',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: null,
            order: 1,
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
        {
          annotationGroup: {
            id: '112',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: null,
            order: 2,
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      const mockNewAnnotationGroups = [
        {
          id: '111',
          annotations: [],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: null,
          order: 1,
        },
        {
          id: '112',
          annotations: [],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: null,
          order: 2,
        },
      ];

      const action = annotationsActions.saveAnnotationGroupsSuccess(annotationGroupSaveObjects);
      const state = { ...initialState };
      state.drawingId = '222';
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toEqual(2);
      expect(result.annotationGroups).toEqual(mockNewAnnotationGroups);
    });

    it('should find and replace any existing annotation groups in annotationGroups', () => {
      const annotationGroups: AnnotationGroup[] = [
        {
          id: 'g1',
          annotations: <any>[
            { id: 'a1', type: 'line', groupType: 'arrow', groupId: 'g1' },
            { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1', height: 4242 },
            { id: 'a3', type: 'circle', groupType: 'arrow', groupId: 'g1' },
          ],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: null,
          order: 1,
        },
        {
          id: 'g2',
          annotations: <any>[
            { id: 'a12', type: 'line', groupType: 'arrow', groupId: 'g1' },
            { id: 'a22', type: 'triangle', groupType: 'arrow', groupId: 'g1', height: 4242 },
            { id: 'a32', type: 'circle', groupType: 'arrow', groupId: 'g1' },
          ],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: null,
          order: 2,
        },
      ];

      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: { ...annotationGroups[0] },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
        {
          annotationGroup: { ...annotationGroups[1] },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      const state = <any>{
        ...initialState,
        annotationGroups: [
          {
            ...annotationGroups[0],
            annotations: [{ id: 'aold', type: 'triangle', groupType: 'triangle', groupId: 'g1', height: 42 }],
          },
          {
            ...annotationGroups[1],
            annotations: [{ id: 'a1old', type: 'triangle', groupType: 'triangle', groupId: 'g1', height: 42 }],
          },
          { ...annotationGroups[0], id: 'g3' },
        ],
      };

      const action = annotationsActions.saveAnnotationGroupsSuccess(annotationGroupSaveObjects);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toEqual(3);
      expect(result.annotationGroups.some((a) => a.id === 'g3'));
      const found = result.annotationGroups.find((a) => a.id === 'g1');
      expect(found.annotations.length).toEqual(3);
      expect(found.annotations[1].height).toEqual(4242);

      const found1 = result.annotationGroups.find((a) => a.id === 'g2');
      expect(found1.annotations.length).toEqual(3);
      expect(found1.annotations[0].id).toEqual('a12');
    });

    it('should remove groups that are marked as delete from annotationGroups', () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: '111',
            annotations: [<any>{ id: '5678' }],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: null,
            order: 1,
          },
          crudOperation: CrudOperation.delete,
          actionType: ActionType.merge,
        },
        {
          annotationGroup: {
            id: '112',
            annotations: [<any>{ id: '1234' }],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: null,
            order: 2,
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.merge,
        },
      ];

      const state = <any>{
        ...initialState,
        annotationGroups: [
          { ...annotationGroupSaveObjects[0].annotationGroup },
          { ...annotationGroupSaveObjects[1].annotationGroup },
        ],
      };

      const mockNewAnnotationGroups: AnnotationGroup[] = [
        {
          id: '112',
          annotations: [<any>{ id: '1234' }],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: null,
          order: 2,
        },
      ];

      const action = annotationsActions.saveAnnotationGroupsSuccess(annotationGroupSaveObjects);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toEqual(1);
      expect(result.annotationGroups).toEqual(mockNewAnnotationGroups);
    });

    it('should handle mixed save and delete operations for existing annotation groups', () => {
      const existingGroup1: AnnotationGroup = {
        id: 'existing-1',
        annotations: [{ id: 'a1', type: 'line' } as Annotation],
        drawingId: 'drawing-123',
        estimateId: 'estimate-123',
        estimateLineItemId: 'takeoff-1',
        order: 1,
      };

      const existingGroup2: AnnotationGroup = {
        id: 'existing-2',
        annotations: [{ id: 'a2', type: 'circle' } as Annotation],
        drawingId: 'drawing-123',
        estimateId: 'estimate-123',
        estimateLineItemId: 'takeoff-2',
        order: 2,
      };

      const existingGroup3: AnnotationGroup = {
        id: 'existing-3',
        annotations: [{ id: 'a3', type: 'polygon' } as Annotation],
        drawingId: 'drawing-123',
        estimateId: 'estimate-123',
        estimateLineItemId: 'takeoff-3',
        order: 3,
      };

      const state = {
        ...initialState,
        drawingId: 'drawing-123',
        annotationGroups: [existingGroup1, existingGroup2, existingGroup3],
      };

      const saveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            ...existingGroup1,
          },
          crudOperation: CrudOperation.delete,
          actionType: ActionType.deleteAnnotations,
        },
        {
          annotationGroup: {
            ...existingGroup2,
            annotations: [{ id: 'a2-updated', type: 'circle', radius: 100 } as Annotation],
            estimateLineItemId: 'takeoff-2-updated',
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.modifyAnnotations,
        },
        {
          annotationGroup: {
            ...existingGroup3,
            annotations: [{ id: 'a3-updated', type: 'polygon' } as Annotation],
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.modifyAnnotations,
        },
      ];

      const action = annotationsActions.saveAnnotationGroupsSuccess(saveObjects);
      const result: AnnotationsState = annotationsReducer(state, action);

      // Assertions
      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toEqual(2); // existing-2 and existing-3 remain, existing-1 deleted

      expect(result.annotationGroups.find((g) => g.id === 'existing-1')).toBeUndefined();

      const updatedGroup2 = result.annotationGroups.find((g) => g.id === 'existing-2');
      expect(updatedGroup2).toBeDefined();
      expect(updatedGroup2.annotations[0].id).toEqual('a2-updated');
      expect(updatedGroup2.estimateLineItemId).toEqual('takeoff-2-updated');

      const updatedGroup3 = result.annotationGroups.find((g) => g.id === 'existing-3');
      expect(updatedGroup3).toBeDefined();
      expect(updatedGroup3.annotations[0].id).toEqual('a3-updated');

      expect(result.annotationsSaved.annotationGroupIds).toContain('existing-2');
      expect(result.annotationsSaved.annotationGroupIds).toContain('existing-3');
      expect(result.annotationsSaved.annotationGroupIds.length).toEqual(2);

      expect(result.annotationsDeleted.correlationId).toEqual('new-guid');
      expect(result.annotationsDeleted.drawingId).toEqual('drawing-123');
    });

    it('should handle mixed save and delete operations for new annotation groups not in state', () => {
      const state = {
        ...initialState,
        drawingId: 'drawing-456',
        annotationGroups: [],
      };

      const newGroup1: AnnotationGroup = {
        id: 'new-1',
        annotations: [{ id: 'na1', type: 'line' } as Annotation],
        drawingId: 'drawing-456',
        estimateId: 'estimate-456',
        estimateLineItemId: 'takeoff-new-1',
        order: 1,
      };

      const newGroup2: AnnotationGroup = {
        id: 'new-2',
        annotations: [{ id: 'na2', type: 'circle' } as Annotation],
        drawingId: 'drawing-456',
        estimateId: 'estimate-456',
        estimateLineItemId: 'takeoff-new-2',
        order: 2,
      };

      const newGroup3: AnnotationGroup = {
        id: 'new-3',
        annotations: [{ id: 'na3', type: 'polygon' } as Annotation],
        drawingId: 'drawing-456',
        estimateId: 'estimate-456',
        estimateLineItemId: 'takeoff-new-3',
        order: 3,
      };

      const saveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: newGroup1,
          crudOperation: CrudOperation.delete,
          actionType: ActionType.deleteAnnotations,
        },
        {
          annotationGroup: newGroup2,
          crudOperation: CrudOperation.save,
          actionType: ActionType.createGroup,
        },
        {
          annotationGroup: newGroup3,
          crudOperation: CrudOperation.save,
          actionType: ActionType.createGroup,
        },
      ];

      const action = annotationsActions.saveAnnotationGroupsSuccess(saveObjects);
      const result: AnnotationsState = annotationsReducer(state, action);

      // Assertions
      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toEqual(2); // new-2 and new-3 added, new-1 not added (deleted)

      // Verify new-1 was not added
      expect(result.annotationGroups.find((g) => g.id === 'new-1')).toBeUndefined();

      const addedGroup2 = result.annotationGroups.find((g) => g.id === 'new-2');
      expect(addedGroup2).toBeDefined();
      expect(addedGroup2.annotations[0].id).toEqual('na2');
      expect(addedGroup2.estimateLineItemId).toEqual('takeoff-new-2');

      const addedGroup3 = result.annotationGroups.find((g) => g.id === 'new-3');
      expect(addedGroup3).toBeDefined();
      expect(addedGroup3.annotations[0].id).toEqual('na3');
      expect(addedGroup3.estimateLineItemId).toEqual('takeoff-new-3');

      expect(result.annotationsSaved.annotationGroupIds).toContain('new-2');
      expect(result.annotationsSaved.annotationGroupIds).toContain('new-3');
      expect(result.annotationsSaved.annotationGroupIds.length).toEqual(2);

      // Verify annotationsDeleted was updated for the deleted group
      expect(result.annotationsDeleted.correlationId).toEqual('new-guid');
    });

    it('should not modify state when invalid crudOperation is provided', () => {
      const existingGroup1: AnnotationGroup = {
        id: 'existing-1',
        annotations: [{ id: 'a1', type: 'line' } as Annotation],
        drawingId: 'drawing-789',
        estimateId: 'estimate-789',
        estimateLineItemId: 'takeoff-1',
        order: 1,
      };

      const existingGroup2: AnnotationGroup = {
        id: 'existing-2',
        annotations: [{ id: 'a2', type: 'circle' } as Annotation],
        drawingId: 'drawing-789',
        estimateId: 'estimate-789',
        estimateLineItemId: 'takeoff-2',
        order: 2,
      };

      const state = {
        ...initialState,
        drawingId: 'drawing-789',
        annotationGroups: [existingGroup1, existingGroup2],
      };

      // Action: Create save object with invalid crudOperation
      const saveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            ...existingGroup1,
            annotations: [{ id: 'a1-modified', type: 'line' } as Annotation],
          },
          crudOperation: 'invalid' as any, // Invalid operation - should not match any CrudOperation enum value
          actionType: ActionType.modifyAnnotations,
        },
        {
          annotationGroup: {
            id: 'new-group',
            annotations: [{ id: 'a-new', type: 'polygon' } as Annotation],
            drawingId: 'drawing-789',
            estimateId: 'estimate-789',
            estimateLineItemId: 'takeoff-new',
            order: 3,
          },
          crudOperation: 'invalid' as any, // Invalid operation - should not match any CrudOperation enum value
          actionType: ActionType.createGroup,
        },
      ];

      const action = annotationsActions.saveAnnotationGroupsSuccess(saveObjects);
      const result: AnnotationsState = annotationsReducer(state, action);

      // Assertions: State should remain unchanged
      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toEqual(2); // No groups added or removed

      // Verify existing groups are unchanged (not modified)
      expect(result.annotationGroups[0]).toEqual(existingGroup1);
      expect(result.annotationGroups[1]).toEqual(existingGroup2);

      // Verify the invalid operation didn't modify existing-1
      const unchangedGroup1 = result.annotationGroups.find((g) => g.id === 'existing-1');
      expect(unchangedGroup1).toBeDefined();
      expect(unchangedGroup1.annotations[0].id).toEqual('a1'); // Not 'a1-modified'

      // Verify the new group was NOT added
      expect(result.annotationGroups.find((g) => g.id === 'new-group')).toBeUndefined();

      // Verify no groups were marked as saved (since invalid operations are ignored)
      expect(result.annotationsSaved.annotationGroupIds.length).toEqual(0);

      // Verify no groups were marked as deleted (since invalid operations are ignored)
      // annotationsDeleted should not be updated when no actual deletions occur
      expect(result.annotationsDeleted.correlationId).toEqual(''); // Initial state value
    });

    it('should update annotationsSaved', () => {
      const saveObjects = [
        {
          annotationGroup: {
            id: 'deleted-group-id',
            drawingId: 'test-drawingId',
            estimateLineItemId: 'deleted-takeoff-id',
          },
          crudOperation: CrudOperation.delete,
          actionType: ActionType.merge,
        },
        {
          annotationGroup: {
            id: 'saved-group1-id',
            drawingId: 'test-drawingId',
            estimateLineItemId: 'saved-takeoff1-id',
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.merge,
        },
        {
          annotationGroup: {
            id: 'saved-group2-id',
            drawingId: 'test-drawingId',
            estimateLineItemId: 'saved-takeoff2-id',
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.merge,
        },
      ] as AnnotationGroupSaveObject[];

      const action = annotationsActions.saveAnnotationGroupsSuccess(saveObjects);
      const result: AnnotationsState = annotationsReducer(
        {
          ...initialState,
          annotationGroups: [
            {
              id: 'deleted-takeoff-id',
              estimateLineItemId: null,
            },
            {
              id: 'saved-group1-id',
              estimateLineItemId: null,
            },
          ] as AnnotationGroup[],
          drawingId: 'test-drawingId',
        },
        action
      );

      expect(result.annotationsSaved).toEqual({
        annotationGroupIds: ['saved-group1-id', 'saved-group2-id'],
        drawingId: 'test-drawingId',
        replacedAnnotationGroups: [
          {
            id: 'saved-group1-id',
            estimateLineItemId: null,
          },
        ] as AnnotationGroup[],
        correlationId: 'new-guid',
      });
    });

    it('should update annotationsDeleted when deleted linked view was the only annotation', () => {
      const previousState = deepFreeze({
        ...initialState,
        annotationGroups: [{ id: 'linkedView1-id', drawingId: 'drawing1-id' }] as AnnotationGroup[],
      });

      const result = annotationsReducer(
        previousState,
        annotationsActions.saveAnnotationGroupsSuccess([
          {
            actionType: ActionType.deleteLinkedView,
            annotationGroup: { id: 'linkedView1-id', drawingId: 'drawing1-id' } as AnnotationGroup,
            crudOperation: CrudOperation.delete,
          },
          {
            actionType: ActionType.deleteLinkedView,
            annotationGroup: { id: 'linkedView2-id', drawingId: 'drawing1-id' } as AnnotationGroup,
            crudOperation: CrudOperation.delete,
          },
        ])
      );

      expect(result.annotationsDeleted).toEqual({
        drawingId: 'drawing1-id',
        correlationId: 'new-guid',
      });
    });

    it('should update annotationsDeleted when deleted linked view was the NOT the only annotation', () => {
      const previousState = deepFreeze({
        ...initialState,
        annotationGroups: [
          { id: 'linkedView1-id', drawingId: 'drawing1-id' },
          { id: 'somethingElse-id', drawingId: 'drawing1-id' },
        ] as AnnotationGroup[],
      });

      const result = annotationsReducer(
        previousState,
        annotationsActions.saveAnnotationGroupsSuccess([
          {
            actionType: ActionType.deleteLinkedView,
            annotationGroup: { id: 'linkedView1-id', drawingId: 'drawing1-id' } as AnnotationGroup,
            crudOperation: CrudOperation.delete,
          },
          {
            actionType: ActionType.deleteLinkedView,
            annotationGroup: { id: 'linkedView2-id', drawingId: 'drawing1-id' } as AnnotationGroup,
            crudOperation: CrudOperation.delete,
          },
        ])
      );

      expect(result.annotationsDeleted).toEqual({
        drawingId: 'drawing1-id',
        correlationId: 'new-guid',
      });
    });

    it('should not specify drawingId in annotationsSaved and annotationsDeleted if groups include multi-page', () => {
      // There is currently no feature that makes use of saveAnnotationGroupsSuccess for saving
      // multi-page groups, but the reducer logic handles that possibility.

      const result: AnnotationsState = annotationsReducer(
        initialState,
        annotationsActions.saveAnnotationGroupsSuccess([
          {
            actionType: 'test' as ActionType,
            crudOperation: CrudOperation.save,
            annotationGroup: { id: 'test-groupId1', multiPageId: 'test-multiPageId1', annotations: [] },
          },
          {
            actionType: 'test' as ActionType,
            crudOperation: CrudOperation.delete,
            annotationGroup: { id: 'test-groupId2', multiPageId: 'test-multiPageId2', annotations: [] },
          },
        ] as AnnotationGroupSaveObject[])
      );

      expect(result.annotationsSaved).toEqual({
        annotationGroupIds: ['test-groupId1'],
        drawingId: undefined,
        replacedAnnotationGroups: [],
        correlationId: 'new-guid',
      });
      expect(result.annotationsDeleted).toEqual({
        drawingId: undefined,
        correlationId: 'new-guid',
      });
    });

    it('should set filterTakeoffIds when annotation group is not found', () => {
      const state = deepFreeze({
        ...initialState,
        annotationGroups: [{ id: 'annotation-group-state-id' }] as AnnotationGroup[],
        filterTakeoffIds: ['filter-takeoff-id', 'estimate-line-item-id-1', 'estimate-line-item-id-2'],
      });

      const result = annotationsReducer(
        state,
        annotationsActions.saveAnnotationGroupsSuccess([
          {
            actionType: ActionType.deleteLinkedView,
            annotationGroup: {
              id: 'annotation-group-action-id',
              estimateLineItemId: 'estimate-line-item-id-1',
            } as AnnotationGroup,
            crudOperation: CrudOperation.save,
          },
        ])
      );

      expect(result.filterTakeoffIds).toEqual([
        'filter-takeoff-id',
        'estimate-line-item-id-1',
        'estimate-line-item-id-2',
      ]);
    });

    it('should set filterTakeoffIds when annotation group is found', () => {
      const state = deepFreeze({
        ...initialState,
        annotationGroups: [{ id: 'annotation-group-state-id' }] as AnnotationGroup[],
        filterTakeoffIds: ['filter-takeoff-id', 'estimate-line-item-id-1', 'estimate-line-item-id-2'],
      });

      const result = annotationsReducer(
        state,
        annotationsActions.saveAnnotationGroupsSuccess([
          {
            actionType: ActionType.deleteLinkedView,
            annotationGroup: {
              id: 'annotation-group-state-id',
              estimateLineItemId: 'estimate-line-item-id-1',
            } as AnnotationGroup,
            crudOperation: CrudOperation.save,
          },
        ])
      );

      expect(result.filterTakeoffIds).toEqual([
        'filter-takeoff-id',
        'estimate-line-item-id-1',
        'estimate-line-item-id-2',
      ]);
    });

    it('should not set filterTakeoffIds if filterTakeoffIds is empty', () => {
      const state = deepFreeze({
        ...initialState,
        annotationGroups: [{ id: 'annotation-group-state-id' }] as AnnotationGroup[],
        filterTakeoffIds: [],
      });

      const result = annotationsReducer(
        state,
        annotationsActions.saveAnnotationGroupsSuccess([
          {
            actionType: ActionType.deleteLinkedView,
            annotationGroup: {
              id: 'annotation-group-state-id',
              estimateLineItemId: 'estimate-line-item-id-1',
            } as AnnotationGroup,
            crudOperation: CrudOperation.save,
          },
        ])
      );

      expect(result.filterTakeoffIds).toEqual([]);
    });

    it('should remove a completed group from the annotationGroupsBeingSaved array', () => {
      const drawingId = 'test-drawing-id';
      // This group's save operation is now complete. It should be REMOVED from the "being saved" list.
      const groupToBeRemoved = { id: 'group-1', drawingId, annotations: [] } as AnnotationGroup;
      // This group was also "being saved", but its success action hasn't arrived yet. It should REMAIN.
      const groupToRemain = { id: 'group-2', drawingId, annotations: [] } as AnnotationGroup;
      const previousState: AnnotationsState = {
        ...initialState,
        drawingId,
        annotationGroupsBeingSaved: [groupToBeRemoved, groupToRemain],
      };
      const saveObjectsPayload: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: groupToBeRemoved,
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];
      const action = annotationsActions.saveAnnotationGroupsSuccess(saveObjectsPayload);

      const result = annotationsReducer(previousState, action);

      expect(result.annotationGroupsBeingSaved.length).toBe(1);
      expect(result.annotationGroupsBeingSaved).toEqual([groupToRemain]);
    });

    it('should synchronize multi page run groups', () => {
      const mockNewAnnotationGroup1: AnnotationGroup = {
        id: 'g1',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g1',
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g1',
            multiDrawingLink: { allCounts: [{ count: 1, length: 2, segment: 3 }] },
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 1,
      };

      const mockNewAnnotationGroup2: AnnotationGroup = {
        id: 'g2',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g2',
            multiDrawingLink: {
              allCounts: [
                { count: 1, length: 2, segment: 3 },
                { count: 4, length: 5, segment: 6 },
              ],
            },
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g2',
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 2,
      };

      const state = <any>{
        ...initialState,
        drawingId: '222',
        annotationGroups: [
          {
            ...mockNewAnnotationGroup1,
          },
        ],
      };
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: mockNewAnnotationGroup2,
          crudOperation: CrudOperation.save,
          actionType: ActionType.createGroup,
        },
      ];
      const action = annotationsActions.saveAnnotationGroupsSuccess(annotationGroupSaveObjects);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      const found = result.annotationGroups.find((a) => a.id === 'g1');
      expect(found.annotations.length).toEqual(3);
      const countPoint = found.annotations[2] as AnnotationWith<'multiDrawingLink'>;
      expect(countPoint.multiDrawingLink.allCounts.length).toEqual(2);
      expect(countPoint.multiDrawingLink.allCounts).toEqual(
        (mockNewAnnotationGroup2.annotations[0] as AnnotationWith<'multiDrawingLink'>).multiDrawingLink.allCounts
      );
    });

    it('should synchronize multi page run groups with existing groups', () => {
      const mockAnnotationGroup1: AnnotationGroup = {
        id: 'g1',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g1',
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g1',
            multiDrawingLink: { allCounts: [{ count: 1, length: 2, segment: 3 }] },
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 1,
      };

      const mockAnnotationGroup2: AnnotationGroup = {
        id: 'g2',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g2',
            multiDrawingLink: {
              allCounts: [
                { count: 1, length: 2, segment: 3 },
                { count: 4, length: 5, segment: 6 },
              ],
            },
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g2',
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 2,
      };

      const mockNewAnnotationGroup2: AnnotationGroup = {
        id: 'g2',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g2',
            multiDrawingLink: {
              allCounts: [
                { count: 1, length: 2, segment: 3 },
                { count: 12, length: 33, segment: 9 },
              ],
            },
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g2',
          },
          { id: 'a4', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
          {
            id: 'a5',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g2',
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 2,
      };
      const state = <any>{
        ...initialState,
        drawingId: '222',
        annotationGroups: [mockAnnotationGroup1, mockAnnotationGroup2],
      };
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: mockNewAnnotationGroup2,
          crudOperation: CrudOperation.save,
          actionType: ActionType.createGroup,
        },
      ];
      const action = annotationsActions.saveAnnotationGroupsSuccess(annotationGroupSaveObjects);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      const foundGroup1 = result.annotationGroups.find((a) => a.id === 'g1');
      expect(foundGroup1.annotations.length).toEqual(3);
      const countPointGroup1 = foundGroup1.annotations[2] as AnnotationWith<'multiDrawingLink'>;
      expect(countPointGroup1.multiDrawingLink.allCounts.length).toEqual(2);
      expect(countPointGroup1.multiDrawingLink.allCounts).toEqual(
        (mockNewAnnotationGroup2.annotations[0] as AnnotationWith<'multiDrawingLink'>).multiDrawingLink.allCounts
      );
    });
  });

  describe('mergeSaveAnnotationGroupsSuccess', () => {
    it('should add an array of annotation groups in annotationGroups', () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: '111',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: null,
            order: 1,
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
        {
          annotationGroup: {
            id: '112',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: null,
            order: 2,
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      const mockNewAnnotationGroups: AnnotationGroup[] = [
        {
          id: '111',
          annotations: [],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: null,
          order: 1,
        },
        {
          id: '112',
          annotations: [],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: null,
          order: 2,
        },
      ];

      const action = annotationsActions.mergeSaveAnnotationGroupsSuccess(annotationGroupSaveObjects);
      const state = { ...initialState };
      state.drawingId = '222';
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toEqual(2);
      expect(result.annotationGroups).toEqual(mockNewAnnotationGroups);
    });

    it('should find and replace any existing annotation groups in annotationGroups', () => {
      const annotationGroups: AnnotationGroup[] = [
        {
          id: 'g1',
          annotations: <any>[
            { id: 'a1', type: 'line', groupType: 'arrow', groupId: 'g1' },
            { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1', height: 4242 },
            { id: 'a3', type: 'circle', groupType: 'arrow', groupId: 'g1' },
          ],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: null,
          order: 1,
        },
        {
          id: 'g2',
          annotations: <any>[
            { id: 'a12', type: 'line', groupType: 'arrow', groupId: 'g1' },
            { id: 'a22', type: 'triangle', groupType: 'arrow', groupId: 'g1', height: 4242 },
            { id: 'a32', type: 'circle', groupType: 'arrow', groupId: 'g1' },
          ],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: null,
          order: 2,
        },
      ];

      const annotationGroupSaveObjects = [
        {
          annotationGroup: { ...annotationGroups[0] },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
        {
          annotationGroup: { ...annotationGroups[1] },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      const state = <any>{
        ...initialState,
        annotationGroups: [
          {
            ...annotationGroups[0],
            annotations: [{ id: 'aold', type: 'triangle', groupType: 'triangle', groupId: 'g1', height: 42 }],
          },
          {
            ...annotationGroups[1],
            annotations: [{ id: 'a1old', type: 'triangle', groupType: 'triangle', groupId: 'g1', height: 42 }],
          },
          { ...annotationGroups[0], id: 'g3' },
        ],
      };

      const action = annotationsActions.mergeSaveAnnotationGroupsSuccess(annotationGroupSaveObjects);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toEqual(3);
      expect(result.annotationGroups.some((a) => a.id === 'g3'));
      const found = result.annotationGroups.find((a) => a.id === 'g1');
      expect(found.annotations.length).toEqual(3);
      expect(found.annotations[1].height).toEqual(4242);

      const found1 = result.annotationGroups.find((a) => a.id === 'g2');
      expect(found1.annotations.length).toEqual(3);
      expect(found1.annotations[0].id).toEqual('a12');
    });

    it('should remove groups that are marked as delete from annotationGroups', () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: '111',
            annotations: [<any>{ id: '5678' }],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: null,
            order: 1,
          },
          crudOperation: CrudOperation.delete,
          actionType: ActionType.merge,
        },
        {
          annotationGroup: {
            id: '112',
            annotations: [<any>{ id: '1234' }],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: null,
            order: 2,
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.merge,
        },
      ];

      const state = <any>{
        ...initialState,
        annotationGroups: [
          { ...annotationGroupSaveObjects[0].annotationGroup },
          { ...annotationGroupSaveObjects[1].annotationGroup },
        ],
      };

      const mockNewAnnotationGroups: AnnotationGroup[] = [
        {
          id: '112',
          annotations: [<any>{ id: '1234' }],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: null,
          order: 2,
        },
      ];

      const action = annotationsActions.mergeSaveAnnotationGroupsSuccess(annotationGroupSaveObjects);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toEqual(1);
      expect(result.annotationGroups).toEqual(mockNewAnnotationGroups);
    });

    it('should update annotationsSaved', () => {
      const saveObjects = [
        {
          annotationGroup: {
            id: 'deleted-group-id',
            drawingId: 'test-drawingId',
          },
          crudOperation: CrudOperation.delete,
          actionType: ActionType.merge,
        },
        {
          annotationGroup: {
            id: 'saved-group1-id',
            drawingId: 'test-drawingId',
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.merge,
        },
        {
          annotationGroup: {
            id: 'saved-group2-id',
            drawingId: 'test-drawingId',
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.merge,
        },
      ] as AnnotationGroupSaveObject[];

      const action = annotationsActions.mergeSaveAnnotationGroupsSuccess(saveObjects);
      const state = { ...initialState };
      state.drawingId = 'test-drawingId';
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result.annotationsSaved).toEqual({
        annotationGroupIds: ['saved-group1-id', 'saved-group2-id'],
        drawingId: 'test-drawingId',
        replacedAnnotationGroups: [],
        correlationId: 'new-guid',
      });
    });

    it('should set filterTakeoffIds when annotation group is not found', () => {
      const state = deepFreeze({
        ...initialState,
        annotationGroups: [{ id: 'annotation-group-state-id' }] as AnnotationGroup[],
        filterTakeoffIds: ['filter-takeoff-id', 'estimate-line-item-id-1', 'estimate-line-item-id-2'],
      });

      const result = annotationsReducer(
        state,
        annotationsActions.mergeSaveAnnotationGroupsSuccess([
          {
            actionType: ActionType.deleteLinkedView,
            annotationGroup: {
              id: 'annotation-group-action-id',
              estimateLineItemId: 'estimate-line-item-id-1',
            } as AnnotationGroup,
            crudOperation: CrudOperation.save,
          },
        ])
      );

      expect(result.filterTakeoffIds).toEqual([
        'filter-takeoff-id',
        'estimate-line-item-id-1',
        'estimate-line-item-id-2',
      ]);
    });

    it('should set filterTakeoffIds when annotation group is found', () => {
      const state = deepFreeze({
        ...initialState,
        annotationGroups: [{ id: 'annotation-group-state-id' }] as AnnotationGroup[],
        filterTakeoffIds: ['filter-takeoff-id', 'estimate-line-item-id-1', 'estimate-line-item-id-2'],
      });

      const result = annotationsReducer(
        state,
        annotationsActions.mergeSaveAnnotationGroupsSuccess([
          {
            actionType: ActionType.deleteLinkedView,
            annotationGroup: {
              id: 'annotation-group-state-id',
              estimateLineItemId: 'estimate-line-item-id-1',
            } as AnnotationGroup,
            crudOperation: CrudOperation.save,
          },
        ])
      );

      expect(result.filterTakeoffIds).toEqual([
        'filter-takeoff-id',
        'estimate-line-item-id-1',
        'estimate-line-item-id-2',
      ]);
    });

    it('should not set filterTakeoffIds if filterTakeoffIds is empty', () => {
      const state = deepFreeze({
        ...initialState,
        annotationGroups: [{ id: 'annotation-group-state-id' }] as AnnotationGroup[],
        filterTakeoffIds: [],
      });

      const result = annotationsReducer(
        state,
        annotationsActions.mergeSaveAnnotationGroupsSuccess([
          {
            actionType: ActionType.deleteLinkedView,
            annotationGroup: {
              id: 'annotation-group-state-id',
              estimateLineItemId: 'estimate-line-item-id-1',
            } as AnnotationGroup,
            crudOperation: CrudOperation.save,
          },
        ])
      );

      expect(result.filterTakeoffIds).toEqual([]);
    });

    it('should synchronize multi page run groups', () => {
      const mockNewAnnotationGroup1: AnnotationGroup = {
        id: 'g1',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g1',
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g1',
            multiDrawingLink: { allCounts: [{ count: 1, length: 2, segment: 3 }] },
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 1,
      };

      const mockNewAnnotationGroup2: AnnotationGroup = {
        id: 'g2',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g2',
            multiDrawingLink: {
              allCounts: [
                { count: 1, length: 2, segment: 3 },
                { count: 4, length: 5, segment: 6 },
              ],
            },
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g2',
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 2,
      };

      const state = <any>{
        ...initialState,
        drawingId: '222',
        annotationGroups: [
          {
            ...mockNewAnnotationGroup1,
          },
        ],
      };
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: mockNewAnnotationGroup2,
          crudOperation: CrudOperation.save,
          actionType: ActionType.createGroup,
        },
      ];
      const action = annotationsActions.mergeSaveAnnotationGroupsSuccess(annotationGroupSaveObjects);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      const found = result.annotationGroups.find((a) => a.id === 'g1');
      expect(found.annotations.length).toEqual(3);
      const countPoint = found.annotations[2] as AnnotationWith<'multiDrawingLink'>;
      expect(countPoint.multiDrawingLink.allCounts.length).toEqual(2);
      expect(countPoint.multiDrawingLink.allCounts).toEqual(
        (mockNewAnnotationGroup2.annotations[0] as AnnotationWith<'multiDrawingLink'>).multiDrawingLink.allCounts
      );
    });

    it('should synchronize multi page run groups with existing groups', () => {
      const mockAnnotationGroup1: AnnotationGroup = {
        id: 'g1',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g1',
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g1',
            multiDrawingLink: { allCounts: [{ count: 1, length: 2, segment: 3 }] },
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 1,
      };

      const mockAnnotationGroup2: AnnotationGroup = {
        id: 'g2',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g2',
            multiDrawingLink: {
              allCounts: [
                { count: 1, length: 2, segment: 3 },
                { count: 4, length: 5, segment: 6 },
              ],
            },
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g2',
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 2,
      };

      const mockNewAnnotationGroup2: AnnotationGroup = {
        id: 'g2',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g2',
            multiDrawingLink: {
              allCounts: [
                { count: 1, length: 2, segment: 3 },
                { count: 12, length: 33, segment: 9 },
              ],
            },
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g2',
          },
          { id: 'a4', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
          {
            id: 'a5',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g2',
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 2,
      };
      const state = <any>{
        ...initialState,
        drawingId: '222',
        annotationGroups: [mockAnnotationGroup1, mockAnnotationGroup2],
      };
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: mockNewAnnotationGroup2,
          crudOperation: CrudOperation.save,
          actionType: ActionType.createGroup,
        },
      ];
      const action = annotationsActions.mergeSaveAnnotationGroupsSuccess(annotationGroupSaveObjects);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      const foundGroup1 = result.annotationGroups.find((a) => a.id === 'g1');
      expect(foundGroup1.annotations.length).toEqual(3);
      const countPointGroup1 = foundGroup1.annotations[2] as AnnotationWith<'multiDrawingLink'>;
      expect(countPointGroup1.multiDrawingLink.allCounts.length).toEqual(2);
      expect(countPointGroup1.multiDrawingLink.allCounts).toEqual(
        (mockNewAnnotationGroup2.annotations[0] as AnnotationWith<'multiDrawingLink'>).multiDrawingLink.allCounts
      );
    });
  });

  describe('splitSaveAnnotationGroupsSuccess', () => {
    it('should add an array of annotation groups in annotationGroups', () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: '111',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: null,
            order: 1,
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
        {
          annotationGroup: {
            id: '112',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: null,
            order: 2,
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      const mockNewAnnotationGroups: AnnotationGroup[] = [
        {
          id: '111',
          annotations: [],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: null,
          order: 1,
        },
        {
          id: '112',
          annotations: [],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: null,
          order: 2,
        },
      ];

      const action = annotationsActions.splitSaveAnnotationGroupsSuccess(annotationGroupSaveObjects);
      const state = { ...initialState };
      state.drawingId = '222';
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toEqual(2);
      expect(result.annotationGroups).toEqual(mockNewAnnotationGroups);
    });

    it('should find and replace any existing annotation groups in annotationGroups', () => {
      const annotationGroups: AnnotationGroup[] = [
        {
          id: 'g1',
          annotations: <any>[
            { id: 'a1', type: 'line', groupType: 'arrow', groupId: 'g1' },
            { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1', height: 4242 },
            { id: 'a3', type: 'circle', groupType: 'arrow', groupId: 'g1' },
          ],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: null,
          order: 1,
        },
        {
          id: 'g2',
          annotations: <any>[
            { id: 'a12', type: 'line', groupType: 'arrow', groupId: 'g1' },
            { id: 'a22', type: 'triangle', groupType: 'arrow', groupId: 'g1', height: 4242 },
            { id: 'a32', type: 'circle', groupType: 'arrow', groupId: 'g1' },
          ],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: null,
          order: 2,
        },
      ];

      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: { ...annotationGroups[0] },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
        {
          annotationGroup: { ...annotationGroups[1] },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      const state = <any>{
        ...initialState,
        annotationGroups: [
          {
            ...annotationGroups[0],
            annotations: [{ id: 'aold', type: 'triangle', groupType: 'triangle', groupId: 'g1', height: 42 }],
          },
          {
            ...annotationGroups[1],
            annotations: [{ id: 'a1old', type: 'triangle', groupType: 'triangle', groupId: 'g1', height: 42 }],
          },
          { ...annotationGroups[0], id: 'g3' },
        ],
      };

      const action = annotationsActions.splitSaveAnnotationGroupsSuccess(annotationGroupSaveObjects);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toEqual(3);
      expect(result.annotationGroups.some((a) => a.id === 'g3'));
      const found = result.annotationGroups.find((a) => a.id === 'g1');
      expect(found.annotations.length).toEqual(3);
      expect(found.annotations[1].height).toEqual(4242);

      const found1 = result.annotationGroups.find((a) => a.id === 'g2');
      expect(found1.annotations.length).toEqual(3);
      expect(found1.annotations[0].id).toEqual('a12');
    });

    it('should remove groups that are marked as delete from annotationGroups', () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: '111',
            annotations: [<any>{ id: '5678' }],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: null,
            order: 1,
          },
          crudOperation: CrudOperation.delete,
          actionType: ActionType.merge,
        },
        {
          annotationGroup: {
            id: '112',
            annotations: [<any>{ id: '1234' }],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: null,
            order: 2,
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.merge,
        },
      ];

      const state = <any>{
        ...initialState,
        annotationGroups: [
          { ...annotationGroupSaveObjects[0].annotationGroup },
          { ...annotationGroupSaveObjects[1].annotationGroup },
        ],
      };

      const mockNewAnnotationGroups: AnnotationGroup[] = [
        {
          id: '112',
          annotations: [<any>{ id: '1234' }],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: null,
          order: 2,
        },
      ];

      const action = annotationsActions.splitSaveAnnotationGroupsSuccess(annotationGroupSaveObjects);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toEqual(1);
      expect(result.annotationGroups).toEqual(mockNewAnnotationGroups);
    });

    it('should update annotationsSaved', () => {
      const saveObjects = [
        {
          annotationGroup: {
            id: 'deleted-group-id',
            drawingId: 'test-drawingId',
          },
          crudOperation: CrudOperation.delete,
          actionType: ActionType.merge,
        },
        {
          annotationGroup: {
            id: 'saved-group1-id',
            drawingId: 'test-drawingId',
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.merge,
        },
        {
          annotationGroup: {
            id: 'saved-group2-id',
            drawingId: 'test-drawingId',
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.merge,
        },
      ] as AnnotationGroupSaveObject[];

      const action = annotationsActions.splitSaveAnnotationGroupsSuccess(saveObjects);
      const state = { ...initialState };
      state.drawingId = 'test-drawingId';
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result.annotationsSaved).toEqual({
        annotationGroupIds: ['saved-group1-id', 'saved-group2-id'],
        drawingId: 'test-drawingId',
        replacedAnnotationGroups: [],
        correlationId: 'new-guid',
      });
    });

    it('should set filterTakeoffIds when annotation group is not found', () => {
      const state = deepFreeze({
        ...initialState,
        annotationGroups: [{ id: 'annotation-group-state-id' }] as AnnotationGroup[],
        filterTakeoffIds: ['filter-takeoff-id', 'estimate-line-item-id-1', 'estimate-line-item-id-2'],
      });

      const result = annotationsReducer(
        state,
        annotationsActions.splitSaveAnnotationGroupsSuccess([
          {
            actionType: ActionType.deleteLinkedView,
            annotationGroup: {
              id: 'annotation-group-action-id',
              estimateLineItemId: 'estimate-line-item-id-1',
            } as AnnotationGroup,
            crudOperation: CrudOperation.save,
          },
        ])
      );

      expect(result.filterTakeoffIds).toEqual([
        'filter-takeoff-id',
        'estimate-line-item-id-1',
        'estimate-line-item-id-2',
      ]);
    });

    it('should set filterTakeoffIds when annotation group is found', () => {
      const state = deepFreeze({
        ...initialState,
        annotationGroups: [{ id: 'annotation-group-state-id' }] as AnnotationGroup[],
        filterTakeoffIds: ['filter-takeoff-id', 'estimate-line-item-id-1', 'estimate-line-item-id-2'],
      });

      const result = annotationsReducer(
        state,
        annotationsActions.splitSaveAnnotationGroupsSuccess([
          {
            actionType: ActionType.deleteLinkedView,
            annotationGroup: {
              id: 'annotation-group-state-id',
              estimateLineItemId: 'estimate-line-item-id-1',
            } as AnnotationGroup,
            crudOperation: CrudOperation.save,
          },
        ])
      );

      expect(result.filterTakeoffIds).toEqual([
        'filter-takeoff-id',
        'estimate-line-item-id-1',
        'estimate-line-item-id-2',
      ]);
    });

    it('should not set filterTakeoffIds if filterTakeoffIds is empty', () => {
      const state = deepFreeze({
        ...initialState,
        annotationGroups: [{ id: 'annotation-group-state-id' }] as AnnotationGroup[],
        filterTakeoffIds: [],
      });

      const result = annotationsReducer(
        state,
        annotationsActions.splitSaveAnnotationGroupsSuccess([
          {
            actionType: ActionType.deleteLinkedView,
            annotationGroup: {
              id: 'annotation-group-state-id',
              estimateLineItemId: 'estimate-line-item-id-1',
            } as AnnotationGroup,
            crudOperation: CrudOperation.save,
          },
        ])
      );

      expect(result.filterTakeoffIds).toEqual([]);
    });

    it('should synchronize multi page run groups', () => {
      const mockNewAnnotationGroup1: AnnotationGroup = {
        id: 'g1',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g1',
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g1',
            multiDrawingLink: { allCounts: [{ count: 1, length: 2, segment: 3 }] },
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 1,
      };

      const mockNewAnnotationGroup2: AnnotationGroup = {
        id: 'g2',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g2',
            multiDrawingLink: {
              allCounts: [
                { count: 1, length: 2, segment: 3 },
                { count: 4, length: 5, segment: 6 },
              ],
            },
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g2',
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 2,
      };

      const state = <any>{
        ...initialState,
        drawingId: '222',
        annotationGroups: [
          {
            ...mockNewAnnotationGroup1,
          },
        ],
      };
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: mockNewAnnotationGroup2,
          crudOperation: CrudOperation.save,
          actionType: ActionType.createGroup,
        },
      ];
      const action = annotationsActions.splitSaveAnnotationGroupsSuccess(annotationGroupSaveObjects);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      const found = result.annotationGroups.find((a) => a.id === 'g1');
      expect(found.annotations.length).toEqual(3);
      const countPoint = found.annotations[2] as AnnotationWith<'multiDrawingLink'>;
      expect(countPoint.multiDrawingLink.allCounts.length).toEqual(2);
      expect(countPoint.multiDrawingLink.allCounts).toEqual(
        (mockNewAnnotationGroup2.annotations[0] as AnnotationWith<'multiDrawingLink'>).multiDrawingLink.allCounts
      );
    });

    it('should synchronize multi page run groups with existing groups', () => {
      const mockAnnotationGroup1: AnnotationGroup = {
        id: 'g1',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g1',
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g1',
            multiDrawingLink: { allCounts: [{ count: 1, length: 2, segment: 3 }] },
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 1,
      };

      const mockAnnotationGroup2: AnnotationGroup = {
        id: 'g2',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g2',
            multiDrawingLink: {
              allCounts: [
                { count: 1, length: 2, segment: 3 },
                { count: 4, length: 5, segment: 6 },
              ],
            },
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g2',
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 2,
      };

      const mockNewAnnotationGroup2: AnnotationGroup = {
        id: 'g2',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g2',
            multiDrawingLink: {
              allCounts: [
                { count: 1, length: 2, segment: 3 },
                { count: 12, length: 33, segment: 9 },
              ],
            },
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g2',
          },
          { id: 'a4', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
          {
            id: 'a5',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g2',
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 2,
      };
      const state = <any>{
        ...initialState,
        drawingId: '222',
        annotationGroups: [mockAnnotationGroup1, mockAnnotationGroup2],
      };
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: mockNewAnnotationGroup2,
          crudOperation: CrudOperation.save,
          actionType: ActionType.createGroup,
        },
      ];
      const action = annotationsActions.splitSaveAnnotationGroupsSuccess(annotationGroupSaveObjects);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      const foundGroup1 = result.annotationGroups.find((a) => a.id === 'g1');
      expect(foundGroup1.annotations.length).toEqual(3);
      const countPointGroup1 = foundGroup1.annotations[2] as AnnotationWith<'multiDrawingLink'>;
      expect(countPointGroup1.multiDrawingLink.allCounts.length).toEqual(2);
      expect(countPointGroup1.multiDrawingLink.allCounts).toEqual(
        (mockNewAnnotationGroup2.annotations[0] as AnnotationWith<'multiDrawingLink'>).multiDrawingLink.allCounts
      );
    });
  });

  describe('updateAnnotationGroupsSuccess', () => {
    it('should replace existing annotation groups in annotationGroups with batch updates', () => {
      const mockNewAnnotationGroup = {
        id: 'g1',
        annotations: [
          { id: 'a1', type: 'line', groupType: 'arrow', groupId: 'g1' },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1', height: 4242 },
          { id: 'a3', type: 'circle', groupType: 'arrow', groupId: 'g1' },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
      } as AnnotationGroup;

      const mockNewAnnotationGroup2 = {
        id: 'g2',
        annotations: [
          { id: 'b1', type: 'line', groupType: 'arrow', groupId: 'g2' },
          { id: 'b2', type: 'circle', groupType: 'arrow', groupId: 'g2' },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
      } as AnnotationGroup;

      const state = <any>{
        ...initialState,
        annotationGroups: [
          {
            ...mockNewAnnotationGroup,
            annotations: [{ id: 'a1', type: 'triangle', groupType: 'triangle', groupId: 'g1', height: 42 }],
          },
          {
            id: 'g2',
            annotations: [{ id: 'old-b1', type: 'square', groupType: 'arrow', groupId: 'g2' }],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: null,
          },
        ],
      };

      const batchPayload = [
        { annotationGroup: mockNewAnnotationGroup, crudOperation: CrudOperation.save, actionType: undefined },
        { annotationGroup: mockNewAnnotationGroup2, crudOperation: CrudOperation.save, actionType: undefined },
      ];
      const action = annotationsActions.updateAnnotationGroupsSuccess(batchPayload);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toEqual(2);

      // Verify both groups were updated
      const updatedGroup1 = result.annotationGroups.find((g) => g.id === 'g1');
      const updatedGroup2 = result.annotationGroups.find((g) => g.id === 'g2');

      expect(updatedGroup1).toEqual(mockNewAnnotationGroup);
      expect(updatedGroup2).toEqual(mockNewAnnotationGroup2);
      expect(result.isAnnotationGroupsUpdated).toBe(true);

      // Verify the annotationsSaved contains both group ids
      expect(result.annotationsSaved.annotationGroupIds).toContain('g1');
      expect(result.annotationsSaved.annotationGroupIds).toContain('g2');
    });

    it('should update annotationsSaved with the drawingId from the first non-multipage group', () => {
      const mockNewAnnotationGroup = {
        id: 'test-groupId',
        drawingId: 'test-drawingId',
      } as AnnotationGroup;

      const payload = [
        { annotationGroup: mockNewAnnotationGroup, crudOperation: CrudOperation.save, actionType: undefined },
      ];
      const action = annotationsActions.updateAnnotationGroupsSuccess(payload);
      const result: AnnotationsState = annotationsReducer(initialState, action);

      expect(result.annotationsSaved).toEqual({
        annotationGroupIds: ['test-groupId'],
        drawingId: 'test-drawingId',
        replacedAnnotationGroups: [],
        correlationId: expect.any(String),
      });
    });

    it('should find and replace existing continuation points from other annotations group within the same multi-page', () => {
      const mockNewAnnotationGroup1: AnnotationGroup = {
        id: 'g1',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g1',
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g1',
            multiDrawingLink: { allCounts: [{ count: 1, length: 2, segment: 3 }] },
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 1,
      };

      const mockNewAnnotationGroup2: AnnotationGroup = {
        id: 'g2',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g2',
            multiDrawingLink: {
              allCounts: [
                { count: 1, length: 2, segment: 3 },
                { count: 4, length: 5, segment: 6 },
              ],
            },
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g2',
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 2,
      };

      const state = <any>{
        ...initialState,
        annotationGroups: [
          {
            ...mockNewAnnotationGroup1,
          },
        ],
      };

      const payload = [
        { annotationGroup: mockNewAnnotationGroup2, crudOperation: CrudOperation.save, actionType: undefined },
      ];
      const action = annotationsActions.updateAnnotationGroupsSuccess(payload);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      const found = result.annotationGroups.find((a) => a.id === 'g1');
      expect(found.annotations.length).toEqual(3);
      const contPoint = found.annotations[2] as AnnotationWith<'multiDrawingLink'>;
      expect(contPoint.multiDrawingLink.allCounts.length).toEqual(1);
      expect(contPoint.multiDrawingLink.allCounts).toEqual([
        (mockNewAnnotationGroup2.annotations[0] as AnnotationWith<'multiDrawingLink'>).multiDrawingLink.allCounts[0],
      ]);
    });

    it('should update estimate line item and takeoff for groups in the same multi-page', () => {
      const mockNewAnnotationGroup1: AnnotationGroup = {
        id: 'g1',
        multiPageId: 'multiPageId',
        estimateLineItemId: 'estimateLineItemId1',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g1',
            takeoffId: 'estimateLineItemId1',
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g1', takeoffId: 'estimateLineItemId1' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g1',
            takeoffId: 'estimateLineItemId1',
            multiDrawingLink: { allCounts: [{ count: 1, length: 2, segment: 3 }] },
          },
        ],
        drawingId: '222',
        estimateId: '333',
        order: 1,
      };

      const mockNewAnnotationGroup2: AnnotationGroup = {
        id: 'g2',
        multiPageId: 'multiPageId',
        annotations: <any>[
          {
            id: 'a1',
            type: 'line',
            groupType: 'arrow',
            groupId: 'g2',
            multiDrawingLink: {
              allCounts: [
                { count: 1, length: 2, segment: 3 },
                { count: 4, length: 5, segment: 6 },
              ],
            },
          },
          { id: 'a2', type: 'triangle', groupType: 'arrow', groupId: 'g2' },
          {
            id: 'a3',
            type: 'circle',
            groupType: 'arrow',
            groupId: 'g2',
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 2,
      };

      const state = <any>{
        ...initialState,
        annotationGroups: [mockNewAnnotationGroup1, mockNewAnnotationGroup2],
      };

      const payload = [
        { annotationGroup: mockNewAnnotationGroup1, crudOperation: CrudOperation.save, actionType: undefined },
      ];
      const action = annotationsActions.updateAnnotationGroupsSuccess(payload);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      const found = result.annotationGroups.find((a) => a.id === 'g2');
      expect(found.estimateLineItemId).toEqual(mockNewAnnotationGroup1.estimateLineItemId);
      found.annotations.forEach((annotation: TakeoffAnnotation) => {
        expect(annotation.takeoffId).toEqual(mockNewAnnotationGroup1.estimateLineItemId);
      });
    });

    it('should reset current annotation in progress', () => {
      const state: AnnotationsState = {
        ...initialState,
        currentAnnotation: {},
      } as AnnotationsState;

      const payload = [
        { annotationGroup: {} as AnnotationGroup, crudOperation: CrudOperation.save, actionType: undefined },
      ];
      const action = annotationsActions.updateAnnotationGroupsSuccess(payload);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.currentAnnotation).toBeNull();
    });
  });

  describe('updateLinkedViewAnnotationSuccess', () => {
    it('should replace the existing linked view and its partner if partner is on the same drawing', () => {
      const mockedLinkedView: AnnotationGroup = {
        id: 'g1',
        annotations: <any>[{ id: 'a1', type: 'line', groupType: 'linkedView', groupId: 'g1', top: 25, left: 274 }],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 1,
      };

      const mockedLinkedViewPartner: AnnotationGroup = {
        id: 'g2',
        annotations: <any>[
          {
            id: 'b1',
            type: 'line',
            groupType: 'linkedView',
            groupId: 'g2',
            top: 25,
            left: 274,
            linkedView: { viewport: { a: 1.5, b: 0, c: 0, d: 1.5, tx: 259.43, ty: -1456.78 } },
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 2,
      };

      const state = <any>{
        ...initialState,
        annotationGroups: [
          {
            ...mockedLinkedView,
            annotations: [{ id: 'a1', type: 'line', groupType: 'linkedView', groupId: 'g1', top: 967, left: 412 }],
          },
          {
            ...mockedLinkedViewPartner,
            annotations: [
              {
                id: 'a1',
                type: 'line',
                groupType: 'linkedView',
                groupId: 'g1',
                top: 967,
                left: 412,
                linkedView: { viewport: { a: 1, b: 0, c: 0, d: 1, tx: 100, ty: -75 } },
              },
            ],
          },
        ],
      };

      const action = annotationsActions.updateLinkedViewAnnotationSuccess([mockedLinkedView, mockedLinkedViewPartner]);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toEqual(2);
      expect(result.annotationGroups[0]).toEqual(mockedLinkedView);
      expect(result.annotationGroups[1]).toEqual(mockedLinkedViewPartner);
    });

    it('should replace the existing linked view but not its partner if partner is not on teh same drawing', () => {
      const mockedLinkedView: AnnotationGroup = {
        id: 'g1',
        annotations: <any>[{ id: 'a1', type: 'line', groupType: 'linkedView', groupId: 'g1', top: 25, left: 274 }],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 1,
      };

      const mockedLinkedViewPartner: AnnotationGroup = {
        id: 'g2',
        annotations: <any>[
          {
            id: 'b1',
            type: 'line',
            groupType: 'linkedView',
            groupId: 'g2',
            top: 25,
            left: 274,
            linkedView: { viewport: { a: 1.5, b: 0, c: 0, d: 1.5, tx: 259.43, ty: -1456.78 } },
          },
        ],
        drawingId: '222',
        estimateId: '333',
        estimateLineItemId: null,
        order: 2,
      };

      const state = <any>{
        ...initialState,
        annotationGroups: [
          {
            ...mockedLinkedView,
            annotations: [{ id: 'a1', type: 'line', groupType: 'linkedView', groupId: 'g1', top: 967, left: 412 }],
          },
        ],
      };

      const action = annotationsActions.updateLinkedViewAnnotationSuccess([mockedLinkedView, mockedLinkedViewPartner]);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toEqual(1);
      expect(result.annotationGroups[0]).toEqual(mockedLinkedView);
    });
  });

  describe('updateAnnotationGroups', () => {
    it('should set isAnnotationGroupsUpdated and isAnnotationGroupError to false ', () => {
      const action = annotationsActions.updateAnnotationGroups(<any>[{}]);
      const result: AnnotationsState = annotationsReducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.isAnnotationGroupsUpdated).toBe(false);
      expect(result.isAnnotationGroupError).toBe(false);
    });
  });

  describe('annotationsError', () => {
    it('should set isAnnotationGroupError to true', () => {
      const state = <any>{ ...initialState, isAnnotationGroupError: false };
      const action = annotationsActions.annotationsError();
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.isAnnotationGroupError).toBe(true);
    });
  });

  describe('updateAnnotationScale', () => {
    it('should set isAnnotationScaleUpdated as false when updateAnnotationScale action is executed', () => {
      const state = <any>{ ...initialState, isAnnotationScaleUpdated: true };
      const action = annotationsActions.updateAnnotationScale('mock-id', 2);
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.isAnnotationScaleUpdated).toBe(false);
    });
  });

  describe('updateAnnotationScaleSuccess', () => {
    it('should set isAnnotationScaleUpdated as true when updateAnnotationScaleSuccess action is executed', () => {
      const state = <any>{ ...initialState, isAnnotationScaleUpdated: false };
      const action = annotationsActions.updateAnnotationScaleSuccess('mock-id', 2);
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.isAnnotationScaleUpdated).toBe(true);
    });
  });

  describe('updateAnnotationScaleFailure', () => {
    it('should set isAnnotationScaleUpdated as true when updateAnnotationScaleFailure action is executed', () => {
      const state = <any>{ ...initialState, isAnnotationScaleUpdated: true };
      const action = annotationsActions.updateAnnotationScaleFailure(<any>{});
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.isAnnotationScaleUpdated).toBe(false);
    });
  });

  describe('setSelectedAnnotation', () => {
    it('should set selectedAnnotationIds and selectionFromExternal', () => {
      const action = annotationsActions.setSelectedAnnotations(['test-annotationId'], true);

      const result = annotationsReducer(initialState, action);

      expect(result.selectedAnnotationIds).toEqual(['test-annotationId']);
      expect(result.selectionFromExternal).toBe(true);
    });
  });

  describe('clearSelectedAnnotations', () => {
    it('should clear selectedAnnotationIds and selectionFromExternal', () => {
      const action = annotationsActions.clearSelectedAnnotations();

      const result = annotationsReducer(
        {
          ...initialState,
          selectedAnnotationIds: ['test-annotationId'],
          selectionFromExternal: true,
        },
        action
      );

      expect(result.selectedAnnotationIds).toEqual([]);
      expect(result.selectionFromExternal).toBe(false);
    });
  });

  describe('setAnnotationsVisibilityByTakeoffIdSuccess', () => {
    let state;
    beforeEach(() => {
      state = {
        annotationGroups: [
          {
            id: 'groupId1',
            drawingId: 'drawingId1',
            estimateLineItemId: 'estimateLineItemId1',
            annotations: [
              { id: 'annotationId1', visible: true, hidden: false },
              { id: 'annotationId2', visible: true, hidden: false },
              { id: 'annotationId3', visible: false, hidden: true },
            ],
            multiPageId: 'multiPageId',
          },
          {
            id: 'groupId2',
            drawingId: 'drawingId1',
            estimateLineItemId: 'estimateLineItemId1',
            annotations: [
              { id: 'annotationId11', visible: true, hidden: false },
              { id: 'annotationId21', visible: true, hidden: false },
              { id: 'annotationId31', visible: false, hidden: true },
            ],
          },
          {
            id: 'groupId3',
            drawingId: 'drawingId1',
            estimateLineItemId: 'estimateLineItemId2',
            annotations: [
              { id: 'annotationId111', visible: true, hidden: false },
              { id: 'annotationId211', visible: true, hidden: false },
              { id: 'annotationId311', visible: false, hidden: true },
            ],
          },
        ],
      } as AnnotationsState;
    });

    [true, false].forEach((visible) =>
      it('should change visibility for updated annotations which are in the current drawing', () => {
        const takeOffIdsByDrawingIds: TakeOffIdsByDrawingId[] = [
          { drawingId: 'drawingId1', takeoffIds: ['estimateLineItemId1'] },
        ];

        const payload = {
          takeOffIdsByDrawingIds,
          isVisible: visible,
        };

        const result = annotationsReducer(
          state,
          annotationsActions.setAnnotationsVisibilityByTakeoffIdSuccess(payload)
        );
        result.annotationGroups[0].annotations.forEach((annotation) => {
          expect(annotation.visible).toBe(visible);
          expect(annotation.hidden).toBe(!visible);
        });
        result.annotationGroups[1].annotations.forEach((annotation) => {
          expect(annotation.visible).toBe(visible);
          expect(annotation.hidden).toBe(!visible);
        });
        expect(result.annotationGroups[2]).toEqual(state.annotationGroups[2]);
      })
    );

    it('should change visibility for updated annotations which are in the same multi-page', () => {
      const takeOffIdsByDrawingIds: TakeOffIdsByDrawingIdAndMultiPageId[] = [
        { drawingId: 'drawingId5', takeoffIds: ['estimateLineItemId1'], multiPageId: 'multiPageId' },
      ];

      const payload = {
        takeOffIdsByDrawingIds,
        isVisible: false,
      };

      const result = annotationsReducer(state, annotationsActions.setAnnotationsVisibilityByTakeoffIdSuccess(payload));
      result.annotationGroups[0].annotations.forEach((annotation) => {
        expect(annotation.visible).toBe(false);
        expect(annotation.hidden).toBe(true);
      });
      result.annotationGroups[1].annotations.forEach((annotation) => {
        expect(annotation.visible).toBe(false);
        expect(annotation.hidden).toBe(true);
      });
      expect(result.annotationGroups[2]).toEqual(state.annotationGroups[2]);
    });

    it('should not change visibility for annotations which are in the current drawing if updated annotations are in other drawing', () => {
      const takeOffIdsByDrawingIds: TakeOffIdsByDrawingId[] = [
        { drawingId: 'drawingId2', takeoffIds: ['estimateLineItemId1'] },
      ];

      const payload = {
        takeOffIdsByDrawingIds,
        isVisible: false,
      };

      const result = annotationsReducer(state, annotationsActions.setAnnotationsVisibilityByTakeoffIdSuccess(payload));
      expect(result.annotationGroups[0]).toEqual(state.annotationGroups[0]);
      expect(result.annotationGroups[1]).toEqual(state.annotationGroups[1]);
      expect(result.annotationGroups[2]).toEqual(state.annotationGroups[2]);
    });

    it('should not change visibility for annotations which are in the current drawing if updated annotations have different takeoff', () => {
      const takeOffIdsByDrawingIds: TakeOffIdsByDrawingId[] = [
        { drawingId: 'drawingId1', takeoffIds: ['estimateLineItemId3'] },
      ];

      const payload = {
        takeOffIdsByDrawingIds,
        isVisible: false,
      };

      const result = annotationsReducer(state, annotationsActions.setAnnotationsVisibilityByTakeoffIdSuccess(payload));
      expect(result.annotationGroups[0]).toEqual(state.annotationGroups[0]);
      expect(result.annotationGroups[1]).toEqual(state.annotationGroups[1]);
      expect(result.annotationGroups[2]).toEqual(state.annotationGroups[2]);
    });
  });

  describe('setAnnotationsVisibilityByGroupIdsSuccess', () => {
    let state;
    beforeEach(() => {
      state = {
        annotationGroups: [
          {
            id: 'groupId1',
            drawingId: 'drawingId1',
            annotations: [
              { id: 'annotationId1', visible: true, hidden: false },
              { id: 'annotationId2', visible: true, hidden: false },
              { id: 'annotationId3', visible: false, hidden: true },
            ],
            multiPageId: 'groupId3',
          },
          {
            id: 'groupId2',
            drawingId: 'drawingId1',
            annotations: [
              { id: 'annotationId11', visible: true, hidden: false },
              { id: 'annotationId21', visible: true, hidden: false },
              { id: 'annotationId31', visible: false, hidden: true },
            ],
          },
          {
            id: 'groupId3',
            drawingId: 'drawingId2',
            annotations: [
              { id: 'annotationId111', visible: true, hidden: false },
              { id: 'annotationId211', visible: true, hidden: false },
              { id: 'annotationId311', visible: false, hidden: true },
            ],
          },
        ],
      } as AnnotationsState;
    });

    [true, false].forEach((visible) =>
      it('should change visibility for updated annotations which are in the current drawing/state', () => {
        const groupIds: string[] = ['groupId1', 'groupId5'];
        const payload = {
          groupIds: groupIds,
          isVisible: visible,
        };

        const result = annotationsReducer(state, annotationsActions.setAnnotationsVisibilityByGroupIdsSuccess(payload));
        result.annotationGroups[0].annotations.forEach((annotation) => {
          expect(annotation.visible).toBe(visible);
          expect(annotation.hidden).toBe(!visible);
        });
        expect(result.annotationGroups[1]).toEqual(state.annotationGroups[1]);
        expect(result.annotationGroups[2]).toEqual(state.annotationGroups[2]);
      })
    );

    it('should change visibility for updated annotations which are in the same multi-page', () => {
      const groupIds: string[] = ['groupId3'];
      const payload = {
        groupIds: groupIds,
        isVisible: false,
      };

      const result = annotationsReducer(state, annotationsActions.setAnnotationsVisibilityByGroupIdsSuccess(payload));
      result.annotationGroups[0].annotations.forEach((annotation) => {
        expect(annotation.visible).toBe(false);
        expect(annotation.hidden).toBe(true);
      });
      expect(result.annotationGroups[1]).toEqual(state.annotationGroups[1]);
      result.annotationGroups[2].annotations.forEach((annotation) => {
        expect(annotation.visible).toBe(false);
        expect(annotation.hidden).toBe(true);
      });
    });
  });

  describe('manuallyAlignDrawingsSuccess', () => {
    it('should set currentDrawingCompareMatrix', () => {
      const state = <any>{ ...initialState, currentDrawingCompareMatrix: null };
      const action = annotationsActions.manuallyAlignDrawingsSuccess([1, 2, 3, 4, 5, 6]);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result.currentDrawingCompareMatrix).toEqual(<any>{ a: 1, b: 2, c: 4, d: 5, tx: 3, ty: 6 });
      expect(result.isDrawingAlignError).toBeFalse();
    });
  });

  describe('automaticallyAlignDrawingsSuccess', () => {
    it('should set currentDrawingCompareMatrix', () => {
      const state = <any>{ ...initialState, currentDrawingCompareMatrix: null, isAutoAlignComplete: false };
      const action = annotationsActions.automaticallyAlignDrawingsSuccess([1, 2, 3, 4, 5, 6]);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result.currentDrawingCompareMatrix).toEqual(<any>{ a: 1, b: 4, c: 2, d: 5, tx: 3, ty: 6 });
      expect(result.isAutoAlignComplete).toBeTrue();
      expect(result.isDrawingAlignError).toBeFalse();
    });
  });

  describe('resetDrawingCompareMatrix', () => {
    it('should reset the DrawingCompareMatrix to null', () => {
      const state = <any>{
        ...initialState,
        currentDrawingCompareMatrix: { a: 1, b: 2, c: 4, d: 5, tx: 3, ty: 6 },
        isAutoAlignComplete: true,
      };
      const action = annotationsActions.resetDrawingCompareMatrix();
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result.currentDrawingCompareMatrix).toBeNull();
      expect(result.isAutoAlignComplete).toBeFalse();
    });

    it('should reset isDrawingAlignError to false', () => {
      const state = <any>{
        ...initialState,
        currentDrawingCompareMatrix: {},
        isDrawingAlignError: true,
      };
      const action = annotationsActions.resetDrawingCompareMatrix();
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result.currentDrawingCompareMatrix).toBeNull();
      expect(result.isDrawingAlignError).toBeFalse();
    });
  });

  describe('unlinkTakeoffsSuccess', () => {
    let state: AnnotationsState;

    beforeEach(() => {
      state = {
        annotationGroups: [
          {
            id: 'groupId1',
            estimateLineItemId: 'takeoffId1',
            annotations: [
              { groupId: 'groupId1', takeoffId: 'takeoffId1' },
              { groupId: 'groupId1', takeoffId: 'takeoffId1' },
            ],
          },
          {
            id: 'groupId2',
            estimateLineItemId: 'takeoffId2',
            annotations: [
              { groupId: 'groupId2', takeoffId: 'takeoffId2' },
              { groupId: 'groupId2', takeoffId: 'takeoffId2' },
            ],
          },
          {
            id: 'groupId3',
            estimateLineItemId: 'takeoffId2',
            annotations: [
              { groupId: 'groupId3', takeoffId: 'takeoffId2' },
              { groupId: 'groupId3', takeoffId: 'takeoffId2' },
            ],
          },
        ],
      } as AnnotationsState;
    });

    it('should reset takeoffId annotations for takeoffId and groupId', () => {
      const unlinkTakeoffIds: UnlinkTakeoffId[] = [
        {
          takeoffId: 'takeoffId2',
          groupId: 'groupId2',
        },
      ];

      const payload = {
        unlinkTakeoffIds,
      };

      const result = annotationsReducer(state, annotationsActions.unlinkTakeoffsSuccess(payload));

      expect(result.annotationGroups[0]).toEqual(state.annotationGroups[0]);
      expect(result.annotationGroups[1].estimateLineItemId).toEqual(null);
      result.annotationGroups[1].annotations.forEach((annotation: TakeoffAnnotation) => {
        expect(annotation.takeoffId).toEqual(null);
      });
      expect(result.annotationGroups[2]).toEqual(state.annotationGroups[2]);
    });

    it('should reset takeoffId annotations for takeoffId and multiPageId', () => {
      state.annotationGroups[0].multiPageId = null;
      state.annotationGroups[1].multiPageId = 'multiPageId';
      state.annotationGroups[2].multiPageId = 'multiPageId';

      const unlinkTakeoffIds: UnlinkTakeoffId[] = [
        {
          takeoffId: 'takeoffId2',
          groupId: 'multiPageId',
        },
      ];
      const payload = {
        unlinkTakeoffIds,
      };
      const result = annotationsReducer(state, annotationsActions.unlinkTakeoffsSuccess(payload));

      expect(result.annotationGroups[0]).toEqual(state.annotationGroups[0]);
      expect(result.annotationGroups[1].estimateLineItemId).toEqual(null);
      result.annotationGroups[1].annotations.forEach((annotation: TakeoffAnnotation) => {
        expect(annotation.takeoffId).toEqual(null);
      });
      expect(result.annotationGroups[2].estimateLineItemId).toEqual(null);
      result.annotationGroups[2].annotations.forEach((annotation: TakeoffAnnotation) => {
        expect(annotation.takeoffId).toEqual(null);
      });
    });

    it('should reset takeoffId annotations for takeoffId', () => {
      const unlinkTakeoffIds: UnlinkTakeoffId[] = [
        {
          takeoffId: 'takeoffId2',
        },
      ];

      const payload = {
        unlinkTakeoffIds,
      };

      const result = annotationsReducer(state, annotationsActions.unlinkTakeoffsSuccess(payload));

      expect(result.annotationGroups[0]).toEqual(state.annotationGroups[0]);
      expect(result.annotationGroups[1].estimateLineItemId).toEqual(null);
      result.annotationGroups[1].annotations.forEach((annotation: TakeoffAnnotation) => {
        expect(annotation.takeoffId).toEqual(null);
      });
      expect(result.annotationGroups[2].estimateLineItemId).toEqual(null);
      result.annotationGroups[2].annotations.forEach((annotation: TakeoffAnnotation) => {
        expect(annotation.takeoffId).toEqual(null);
      });
    });
  });

  describe('automaticallyAlignDrawingsError', () => {
    it('should set currentDrawingCompareMatrix to a blank object', () => {
      const state = <any>{ ...initialState, currentDrawingCompareMatrix: null };
      const action = annotationsActions.automaticallyAlignDrawingsError();
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.currentDrawingCompareMatrix).toEqual({});
      expect(result.isDrawingAlignError).toBeTrue();
    });
  });

  describe('manuallyAlignDrawingsError', () => {
    it('should set currentDrawingCompareMatrix to a blank object', () => {
      const state = <any>{ ...initialState, currentDrawingCompareMatrix: null };
      const action = annotationsActions.manuallyAlignDrawingsError();
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.currentDrawingCompareMatrix).toEqual({});
      expect(result.isDrawingAlignError).toBeTrue();
    });
  });

  describe('deleteLinkedViewAnnotationsSuccess', () => {
    it('should remove the deleted groups from annotationGroups', () => {
      const existingGroups = [{ id: '111' }, { id: '113' }, { id: '112' }];

      const annotationGroupSaveObjects = [{ annotationGroup: { id: '111' } }, { annotationGroup: { id: '112' } }];

      const state = <any>{
        ...initialState,
        annotationGroups: existingGroups,
      };

      const action = annotationsActions.deleteLinkedViewAnnotationsSuccess(<any>annotationGroupSaveObjects);
      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toEqual(1);
      expect(result.annotationGroups).toEqual(<any>[{ id: '113' }]);
      expect(result.annotationsDeleted).toEqual({
        drawingId: undefined,
        correlationId: 'new-guid',
      });
    });
  });

  describe('updateDescriptionsByTakeoffIdsSuccess', () => {
    it('should update descriptions on annotations groups', () => {
      const state = {
        annotationGroups: [
          {
            id: 'groupId1',
            estimateLineItemId: 'takeoffId_1',
            annotations: [],
            description: null,
          },
          {
            id: 'groupId2',
            estimateLineItemId: 'takeoffId_2',
            annotations: [],
            description: null,
          },
          {
            id: 'groupId3',
            estimateLineItemId: 'takeoffId_3',
            annotations: [],
            description: null,
          },
        ],
      } as AnnotationsState;

      const descriptionsByTakeoffIds: DescriptionByTakeoffIds[] = [
        {
          takeoffIds: ['takeoffId_1'],
          description: 'description-1',
        },
        {
          takeoffIds: ['takeoffId_2'],
          description: 'description-2',
        },
      ];

      const result = annotationsReducer(
        state,
        annotationsActions.updateDescriptionsByTakeoffIdsSuccess(descriptionsByTakeoffIds)
      );

      expect(result.annotationGroups[0].description).toEqual('description-1');
      expect(result.annotationGroups[1].description).toEqual('description-2');
      expect(result.annotationGroups[2].description).toEqual(null);
    });
  });

  it('toggleEstimationFilters should set isEstimationFilteringToggled to false', () => {
    const action = annotationsActions.toggleEstimatingFilters(false);
    const result: AnnotationsState = annotationsReducer(initialState, action);
    expect(result.isEstimatingFilteringEnabled).toBe(false);
  });

  describe('deleteTakeoffSuccess', () => {
    it('should remove the deleted annotation group matching the id property', () => {
      const deletedAnnotationGroupId = '156';
      const state = {
        ...initialState,
        annotationGroups: [
          {
            id: '111',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: '999',
            order: 1,
          },
          {
            id: deletedAnnotationGroupId,
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: '123456',
          },
        ],
      } as AnnotationsState;

      const action = annotationsActions.deleteTakeoffSuccess([deletedAnnotationGroupId]);
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.annotationGroups).toEqual([
        {
          id: '111',
          annotations: [],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: '999',
          order: 1,
        },
      ]);
    });

    it('should remove the deleted annotation group matching the multiPageId property', () => {
      const multiPageIdToDelete = 'multiPage123';
      const state = {
        ...initialState,
        annotationGroups: [
          {
            id: '111',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: '999',
            multiPageId: null,
            order: 1,
          },
          {
            id: '222',
            annotations: [],
            drawingId: '333',
            estimateId: '333',
            estimateLineItemId: '456',
            multiPageId: multiPageIdToDelete,
            order: 2,
          },
          {
            id: '333',
            annotations: [],
            drawingId: '444',
            estimateId: '333',
            estimateLineItemId: '789',
            multiPageId: 'differentMultiPageId',
            order: 3,
          },
        ],
      } as AnnotationsState;

      const action = annotationsActions.deleteTakeoffSuccess([multiPageIdToDelete]);
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toBe(2);
      expect(result.annotationGroups).toEqual([
        {
          id: '111',
          annotations: [],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: '999',
          multiPageId: null,
          order: 1,
        },
        {
          id: '333',
          annotations: [],
          drawingId: '444',
          estimateId: '333',
          estimateLineItemId: '789',
          multiPageId: 'differentMultiPageId',
          order: 3,
        },
      ]);
    });

    it('should remove the deleted annotations groups matching the multiPageId and id property', () => {
      const multiPageIdToDelete = 'multiPage123';
      const idToDelete = '111';
      const state = {
        ...initialState,
        annotationGroups: [
          {
            id: idToDelete,
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: '999',
            multiPageId: null,
            order: 1,
          },
          {
            id: '222',
            annotations: [],
            drawingId: '333',
            estimateId: '333',
            estimateLineItemId: '456',
            multiPageId: multiPageIdToDelete,
            order: 2,
          },
          {
            id: '333',
            annotations: [],
            drawingId: '444',
            estimateId: '333',
            estimateLineItemId: '789',
            multiPageId: 'differentMultiPageId',
            order: 3,
          },
        ],
        selectedAnnotationGroupId: '222',
      } as AnnotationsState;

      const action = AnnotationCommands.syncDeletedAnnotationGroups([multiPageIdToDelete, idToDelete]);
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toBe(1);
      expect(result.annotationGroups).toEqual([
        {
          id: '333',
          annotations: [],
          drawingId: '444',
          estimateId: '333',
          estimateLineItemId: '789',
          multiPageId: 'differentMultiPageId',
          order: 3,
        },
      ]);
    });
  });

  describe('syncDeletedAnnotationGroups', () => {
    it('should remove the deleted annotation group matching the id property', () => {
      const deletedAnnotationGroupId = '156';
      const state = {
        ...initialState,
        annotationGroups: [
          {
            id: '111',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: '999',
            order: 1,
          },
          {
            id: deletedAnnotationGroupId,
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: '123456',
            order: 2,
          },
        ],
        selectedAnnotationGroupId: deletedAnnotationGroupId,
      } as AnnotationsState;

      const action = AnnotationCommands.syncDeletedAnnotationGroups([deletedAnnotationGroupId]);
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.annotationGroups).toEqual([
        {
          id: '111',
          annotations: [],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: '999',
          order: 1,
        },
      ]);
    });

    it('should remove the deleted annotation group matching the multiPageId property', () => {
      const multiPageIdToDelete = 'multiPage123';
      const state = {
        ...initialState,
        annotationGroups: [
          {
            id: '111',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: '999',
            multiPageId: null,
            order: 1,
          },
          {
            id: '222',
            annotations: [],
            drawingId: '333',
            estimateId: '333',
            estimateLineItemId: '456',
            multiPageId: multiPageIdToDelete,
            order: 2,
          },
          {
            id: '333',
            annotations: [],
            drawingId: '444',
            estimateId: '333',
            estimateLineItemId: '789',
            multiPageId: 'differentMultiPageId',
            order: 3,
          },
        ],
        selectedAnnotationGroupId: '222',
      } as AnnotationsState;

      const action = AnnotationCommands.syncDeletedAnnotationGroups([multiPageIdToDelete]);
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toBe(2);
      expect(result.annotationGroups).toEqual([
        {
          id: '111',
          annotations: [],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: '999',
          multiPageId: null,
          order: 1,
        },
        {
          id: '333',
          annotations: [],
          drawingId: '444',
          estimateId: '333',
          estimateLineItemId: '789',
          multiPageId: 'differentMultiPageId',
          order: 3,
        },
      ]);
    });

    it('should remove the deleted annotations groups matching the multiPageId and id property', () => {
      const multiPageIdToDelete = 'multiPage123';
      const idToDelete = '111';
      const state = {
        ...initialState,
        annotationGroups: [
          {
            id: idToDelete,
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: '999',
            multiPageId: null,
            order: 1,
          },
          {
            id: '222',
            annotations: [],
            drawingId: '333',
            estimateId: '333',
            estimateLineItemId: '456',
            multiPageId: multiPageIdToDelete,
            order: 2,
          },
          {
            id: '333',
            annotations: [],
            drawingId: '444',
            estimateId: '333',
            estimateLineItemId: '789',
            multiPageId: 'differentMultiPageId',
            order: 3,
          },
        ],
        selectedAnnotationGroupId: '222',
      } as AnnotationsState;

      const action = AnnotationCommands.syncDeletedAnnotationGroups([multiPageIdToDelete, idToDelete]);
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.annotationGroups.length).toBe(1);
      expect(result.annotationGroups).toEqual([
        {
          id: '333',
          annotations: [],
          drawingId: '444',
          estimateId: '333',
          estimateLineItemId: '789',
          multiPageId: 'differentMultiPageId',
          order: 3,
        },
      ]);
    });
  });

  describe('unlinkAnnotationSuccess', () => {
    let state: AnnotationsState;

    beforeEach(() => {
      state = {
        annotationGroups: [
          {
            id: 'groupId1',
            estimateLineItemId: 'takeoffId1',
            description: 'itemDescription1',
            annotations: [
              { groupId: 'groupId1', takeoffId: 'takeoffId1' },
              { groupId: 'groupId1', takeoffId: 'takeoffId1' },
            ],
          },
          {
            id: 'groupId2',
            estimateLineItemId: 'takeoffId2',
            description: 'itemDescription2',
            annotations: [
              { groupId: 'groupId2', takeoffId: 'takeoffId2' },
              { groupId: 'groupId2', takeoffId: 'takeoffId2' },
            ],
          },
          {
            id: 'groupId3',
            estimateLineItemId: 'takeoffId2',
            description: 'itemDescription3',
            annotations: [
              { groupId: 'groupId3', takeoffId: 'takeoffId2' },
              { groupId: 'groupId3', takeoffId: 'takeoffId2' },
            ],
          },
        ],
      } as AnnotationsState;
    });

    it('should reset takeoffId annotations for takeoffId and groupId', () => {
      const unlinkTakeoffIds: UnlinkTakeoffId[] = [
        {
          takeoffId: 'takeoffId2',
          groupId: 'groupId2',
        },
      ];

      const payload = {
        unlinkTakeoffIds,
      };

      const result = annotationsReducer(state, annotationsActions.unlinkAnnotationSuccess(payload));

      expect(result.annotationGroups[0]).toEqual(state.annotationGroups[0]);
      expect(result.annotationGroups[1].estimateLineItemId).toEqual(null);
      expect(result.annotationGroups[1].description).toEqual(null);
      result.annotationGroups[1].annotations.forEach((annotation: TakeoffAnnotation) => {
        expect(annotation.takeoffId).toEqual(null);
      });
      expect(result.annotationGroups[2]).toEqual(state.annotationGroups[2]);
    });

    it('should reset takeoffId annotations for takeoffId and multiPageId', () => {
      state.annotationGroups[0].multiPageId = null;
      state.annotationGroups[1].multiPageId = 'multiPageId';
      state.annotationGroups[2].multiPageId = 'multiPageId';

      const unlinkTakeoffIds: UnlinkTakeoffId[] = [
        {
          takeoffId: 'takeoffId2',
          groupId: 'multiPageId',
        },
      ];
      const payload = {
        unlinkTakeoffIds,
      };
      const result = annotationsReducer(state, annotationsActions.unlinkAnnotationSuccess(payload));

      expect(result.annotationGroups[0]).toEqual(state.annotationGroups[0]);
      expect(result.annotationGroups[1].estimateLineItemId).toEqual(null);
      expect(result.annotationGroups[1].description).toEqual(null);
      result.annotationGroups[1].annotations.forEach((annotation: TakeoffAnnotation) => {
        expect(annotation.takeoffId).toEqual(null);
      });
      expect(result.annotationGroups[2].estimateLineItemId).toEqual(null);
      result.annotationGroups[2].annotations.forEach((annotation: TakeoffAnnotation) => {
        expect(annotation.takeoffId).toEqual(null);
      });
    });

    it('should reset takeoffId annotations for takeoffId', () => {
      const unlinkTakeoffIds: UnlinkTakeoffId[] = [
        {
          takeoffId: 'takeoffId2',
        },
      ];

      const payload = {
        unlinkTakeoffIds,
      };

      const result = annotationsReducer(state, annotationsActions.unlinkAnnotationSuccess(payload));

      expect(result.annotationGroups[0]).toEqual(state.annotationGroups[0]);
      expect(result.annotationGroups[1].estimateLineItemId).toEqual(null);
      expect(result.annotationGroups[1].description).toEqual(null);
      result.annotationGroups[1].annotations.forEach((annotation: TakeoffAnnotation) => {
        expect(annotation.takeoffId).toEqual(null);
      });
      expect(result.annotationGroups[2].estimateLineItemId).toEqual(null);
      result.annotationGroups[2].annotations.forEach((annotation: TakeoffAnnotation) => {
        expect(annotation.takeoffId).toEqual(null);
      });
    });
  });

  describe('syncUnlinkedAnnotationGroup', () => {
    let state: AnnotationsState;

    beforeEach(() => {
      state = {
        annotationGroups: [
          {
            id: 'groupId1',
            estimateLineItemId: 'takeoffId1',
            description: 'itemDescription1',
            annotations: [
              { groupId: 'groupId1', takeoffId: 'takeoffId1' },
              { groupId: 'groupId1', takeoffId: 'takeoffId1' },
            ],
          },
          {
            id: 'groupId2',
            estimateLineItemId: 'takeoffId2',
            description: 'itemDescription2',
            annotations: [
              { groupId: 'groupId2', takeoffId: 'takeoffId2' },
              { groupId: 'groupId2', takeoffId: 'takeoffId2' },
            ],
          },
          {
            id: 'groupId3',
            estimateLineItemId: 'takeoffId2',
            description: 'itemDescription3',
            annotations: [
              { groupId: 'groupId3', takeoffId: 'takeoffId2' },
              { groupId: 'groupId3', takeoffId: 'takeoffId2' },
            ],
          },
        ],
      } as AnnotationsState;
    });

    it('should reset takeoffId annotations for takeoffId and groupId', () => {
      const unlinkTakeoffIds: UnlinkTakeoffId[] = [
        {
          takeoffId: 'takeoffId2',
          groupId: 'groupId2',
        },
      ];

      const result = annotationsReducer(state, AnnotationCommands.syncUnlinkedAnnotationGroup(unlinkTakeoffIds));

      expect(result.annotationGroups[0]).toEqual(state.annotationGroups[0]);
      expect(result.annotationGroups[1].estimateLineItemId).toEqual(null);
      expect(result.annotationGroups[1].description).toEqual(null);
      result.annotationGroups[1].annotations.forEach((annotation: TakeoffAnnotation) => {
        expect(annotation.takeoffId).toEqual(null);
      });
      expect(result.annotationGroups[2]).toEqual(state.annotationGroups[2]);
    });

    it('should reset takeoffId annotations for takeoffId and multiPageId', () => {
      state.annotationGroups[0].multiPageId = null;
      state.annotationGroups[1].multiPageId = 'multiPageId';
      state.annotationGroups[2].multiPageId = 'multiPageId';

      const unlinkTakeoffIds: UnlinkTakeoffId[] = [
        {
          takeoffId: 'takeoffId2',
          groupId: 'multiPageId',
        },
      ];

      const result = annotationsReducer(state, AnnotationCommands.syncUnlinkedAnnotationGroup(unlinkTakeoffIds));

      expect(result.annotationGroups[0]).toEqual(state.annotationGroups[0]);
      expect(result.annotationGroups[1].estimateLineItemId).toEqual(null);
      expect(result.annotationGroups[1].description).toEqual(null);
      result.annotationGroups[1].annotations.forEach((annotation: TakeoffAnnotation) => {
        expect(annotation.takeoffId).toEqual(null);
      });
      expect(result.annotationGroups[2].estimateLineItemId).toEqual(null);
      result.annotationGroups[2].annotations.forEach((annotation: TakeoffAnnotation) => {
        expect(annotation.takeoffId).toEqual(null);
      });
    });

    it('should reset takeoffId annotations for takeoffId', () => {
      const unlinkTakeoffIds: UnlinkTakeoffId[] = [
        {
          takeoffId: 'takeoffId2',
        },
      ];

      const result = annotationsReducer(state, AnnotationCommands.syncUnlinkedAnnotationGroup(unlinkTakeoffIds));

      expect(result.annotationGroups[0]).toEqual(state.annotationGroups[0]);
      expect(result.annotationGroups[1].estimateLineItemId).toEqual(null);
      expect(result.annotationGroups[1].description).toEqual(null);
      result.annotationGroups[1].annotations.forEach((annotation: TakeoffAnnotation) => {
        expect(annotation.takeoffId).toEqual(null);
      });
      expect(result.annotationGroups[2].estimateLineItemId).toEqual(null);
      result.annotationGroups[2].annotations.forEach((annotation: TakeoffAnnotation) => {
        expect(annotation.takeoffId).toEqual(null);
      });
    });
  });

  describe('linkAnnotationSuccess', () => {
    [annotationsActions.linkAnnotationSuccess, AnnotationCommands.syncLinkedAnnotationGroup].forEach((value) => {
      it(`should update the annotationGroups with linkedAnnotationGroup on ${value.type}`, () => {
        const state = {
          annotationGroups: [
            {
              id: '111',
              annotations: [{ takeoffId: null }, { takeoffId: null }],
              drawingId: '222',
              estimateId: '333',
              estimateLineItemId: null,
            },
            {
              id: '222',
              annotations: [{ takeoffId: '123456' }, { takeoffId: '123456' }],
              drawingId: '222',
              estimateId: '333',
              estimateLineItemId: '123456',
            },
          ],
        } as AnnotationsState;

        const linkedAnnotationGroup = {
          id: '111',
          estimateLineItemId: '999',
          annotations: [{ takeoffId: '999' }, { takeoffId: '999' }],
          itemDescription: 'itemDescription',
        };

        const estimateLineItemDescription = 'estimateLineItemDescription';
        const action = value(
          linkedAnnotationGroup.estimateLineItemId,
          linkedAnnotationGroup.id,
          estimateLineItemDescription
        );
        const result: AnnotationsState = annotationsReducer(state, action);

        expect(result.annotationGroups[0].estimateLineItemId).toEqual(linkedAnnotationGroup.estimateLineItemId);
        expect(result.annotationGroups[0].description).toBe(estimateLineItemDescription);
        result.annotationGroups[0].annotations.forEach((annotation: TakeoffAnnotation) => {
          expect(annotation.takeoffId).toEqual(linkedAnnotationGroup.estimateLineItemId);
        });
        expect(result.annotationGroups[1].estimateLineItemId).toEqual('123456');
        expect((result.annotationGroups[1].annotations[0] as TakeoffAnnotation).takeoffId).toEqual('123456');
        expect((result.annotationGroups[1].annotations[1] as TakeoffAnnotation).takeoffId).toEqual('123456');
      });

      it(`should update the annotationGroups using multiPageId instead of id on ${value.type}`, () => {
        const state = {
          annotationGroups: [
            {
              id: '111',
              multiPageId: 'multi-page-123',
              annotations: [{ takeoffId: null }, { takeoffId: null }],
              drawingId: '222',
              estimateId: '333',
              estimateLineItemId: null,
            },
            {
              id: '222',
              annotations: [{ takeoffId: '123456' }, { takeoffId: '123456' }],
              drawingId: '222',
              estimateId: '333',
              estimateLineItemId: '123456',
            },
          ],
        } as AnnotationsState;

        const estimateLineItemId = '999';
        const measurementId = 'multi-page-123';
        const itemDescription = 'Multi-page annotation description';

        const action = value(estimateLineItemId, measurementId, itemDescription);
        const result: AnnotationsState = annotationsReducer(state, action);

        expect(result.annotationGroups[0].estimateLineItemId).toEqual(estimateLineItemId);
        expect(result.annotationGroups[0].description).toBe(itemDescription);
        result.annotationGroups[0].annotations.forEach((annotation: TakeoffAnnotation) => {
          expect(annotation.takeoffId).toEqual(estimateLineItemId);
        });

        expect(result.annotationGroups[1].estimateLineItemId).toEqual('123456');
      });
    });
  });

  describe('deleteAnnotationGroupsByItemIdsSuccess', () => {
    it('should remove the deleted annotation group with the passed in id when deleteAnnotationGroupsByItemIdsSuccess action is executed', () => {
      const state = {
        ...initialState,
        annotationGroups: [
          {
            id: '111',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: '999',
            order: 1,
          },
          {
            id: '156',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: '123456',
            order: 2,
          },
        ],
        isAnnotationGroupDeleted: false,
      } as AnnotationsState;

      const action = annotationsActions.deleteAnnotationGroupsByItemIdsSuccess(['123456']);
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.annotationGroups).toEqual([
        {
          id: '111',
          annotations: [],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: '999',
          order: 1,
        },
      ]);
      expect(result.isAnnotationGroupDeleted).toBe(true);
      expect(result.annotationsDeleted).toEqual({ drawingId: '222', correlationId: 'new-guid' });
    });

    it('should not specify drawingId in annotationsDeleted if deleted group is multi-page', () => {
      const state = {
        ...initialState,
        annotationGroups: [
          {
            id: 'test-groupId',
            estimateLineItemId: 'test-takeoffId',
            drawingId: 'test-drawingId',
            multiPageId: 'test-multiPageId',
          },
        ] as AnnotationGroup[],
      } as AnnotationsState;

      const result = annotationsReducer(
        state,
        annotationsActions.deleteAnnotationGroupsByItemIdsSuccess(['test-takeoffId'])
      );

      expect(result.annotationsDeleted).toEqual({
        drawingId: undefined,
        correlationId: 'new-guid',
      });
    });
  });

  describe('deleteAnnotationGroupsByItemIdsFromTypicalSuccess', () => {
    it('should remove the deleted annotation group with the passed in id when deleteAnnotationGroupsByItemIdsFromTypicalSuccess action is executed', () => {
      const state = {
        ...initialState,
        annotationGroups: [
          {
            id: '111',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: '999',
            order: 1,
          },
          {
            id: '156',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: '123456',
            order: 2,
          },
        ],
        isAnnotationGroupDeleted: false,
      } as AnnotationsState;

      const action = annotationsActions.deleteAnnotationGroupsByItemIdsFromTypicalSuccess(
        ['123456'],
        'typicalHeaderId'
      );
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.annotationGroups).toEqual([
        {
          id: '111',
          annotations: [],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: '999',
          order: 1,
        },
      ]);
      expect(result.isAnnotationGroupDeleted).toBe(true);
      expect(result.annotationsDeleted).toEqual({ drawingId: '222', correlationId: 'new-guid' });
    });

    it('should not specify drawingId in annotationsDeleted if deleted group is multi-page', () => {
      const state = {
        ...initialState,
        annotationGroups: [
          {
            id: 'test-groupId',
            estimateLineItemId: 'test-takeoffId',
            drawingId: 'test-drawingId',
            multiPageId: 'test-multiPageId',
          },
        ] as AnnotationGroup[],
      } as AnnotationsState;

      const result = annotationsReducer(
        state,
        annotationsActions.deleteAnnotationGroupsByItemIdsFromTypicalSuccess(['test-takeoffId'], 'typicalHeaderId')
      );

      expect(result.annotationsDeleted).toEqual({
        drawingId: undefined,
        correlationId: 'new-guid',
      });
    });
  });

  describe('syncDeleteAnnotationGroupsByItemIdsFromTypicalSuccess', () => {
    it('should remove the deleted annotation group with the passed in id when syncDeleteAnnotationGroupsByItemIdsFromTypicalSuccess action is executed', () => {
      const state = {
        ...initialState,
        annotationGroups: [
          {
            id: '111',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: '999',
            order: 1,
          },
          {
            id: '156',
            annotations: [],
            drawingId: '222',
            estimateId: '333',
            estimateLineItemId: '123456',
            order: 2,
          },
        ],
        isAnnotationGroupDeleted: false,
      } as AnnotationsState;

      const action = AnnotationCommands.syncDeleteAnnotationGroupsByItemIdsFromTypicalSuccess(['123456']);
      const result: AnnotationsState = annotationsReducer(state, action);
      expect(result).toBeDefined();
      expect(result.annotationGroups).toEqual([
        {
          id: '111',
          annotations: [],
          drawingId: '222',
          estimateId: '333',
          estimateLineItemId: '999',
          order: 1,
        },
      ]);
      expect(result.isAnnotationGroupDeleted).toBe(true);
      expect(result.annotationsDeleted).toEqual({ drawingId: '222', correlationId: 'new-guid' });
    });

    it('should not specify drawingId in annotationsDeleted if deleted group is multi-page', () => {
      const state = {
        ...initialState,
        annotationGroups: [
          {
            id: 'test-groupId',
            estimateLineItemId: 'test-takeoffId',
            drawingId: 'test-drawingId',
            multiPageId: 'test-multiPageId',
          },
        ] as AnnotationGroup[],
      } as AnnotationsState;

      const result = annotationsReducer(
        state,
        AnnotationCommands.syncDeleteAnnotationGroupsByItemIdsFromTypicalSuccess(['test-takeoffId'])
      );

      expect(result.annotationsDeleted).toEqual({
        drawingId: undefined,
        correlationId: 'new-guid',
      });
    });
  });

  describe('updateAnnotationFilterCategories', () => {
    it('should set the annotation filter', () => {
      const state = deepFreeze({
        ...initialState,
        baseFilters: {
          users: {
            userId1: { checked: false, isVisible: false },
          } as Record<string, { checked: boolean; isVisible: boolean }>,
          layers: {
            layerId1: { checked: true, isVisible: false },
          } as Record<string, { checked: boolean; isVisible: boolean }>,
          workspaces: {
            workspaces1: { checked: true, isVisible: false },
          } as Record<string, { checked: boolean; isVisible: boolean }>,
          isNonTakeoffChecked: true,
          isLinkedChecked: false,
          isUnlinkedChecked: false,
        } as AnnotationFilterState,
      });

      const action = annotationsActions.updateAnnotationFilterCategories([
        {
          id: 'annotation-group-id-1',
          annotations: [{ id: 'annotation-id-1', hidden: false, layerId: 'layerId1' }],
          user: { id: 'userId1' } as AnnotationGroupUser,
        } as AnnotationGroup,
        { id: 'annotation-group-id-2', annotations: [{ id: 'annotation-id-2', hidden: true }] } as AnnotationGroup,
        {
          id: 'annotation-group-id-3',
          annotations: [{ id: 'annotation-id-3', hidden: false, layerId: 'layerId3' }],
          user: { id: 'userId3' } as AnnotationGroupUser,
        } as AnnotationGroup,
        { id: 'annotation-group-id-4', annotations: [{ id: 'annotation-id-4', hidden: false }] } as AnnotationGroup,
        {
          id: 'annotation-group-id-5',
          annotations: [{ id: 'annotation-id-5', hidden: false, label: 'workspaces1' }],
        } as AnnotationGroup,
        {
          id: 'annotation-group-id-6',
          annotations: [{ id: 'annotation-id-6', hidden: false, label: 'workspaces2' }],
        } as AnnotationGroup,
      ] as AnnotationGroup[]);

      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result.baseFilters).toEqual({
        users: {
          userId1: { checked: false, isVisible: true },
          userId3: { checked: true, isVisible: true },
          Unknown: { checked: true, isVisible: true },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        layers: {
          layerId1: { checked: true, isVisible: true, name: undefined },
          layerId3: { checked: true, isVisible: true, name: undefined },
          default: { checked: true, isVisible: true, name: undefined },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        workspaces: {
          workspaces1: { checked: true, isVisible: true },
          workspaces2: { checked: true, isVisible: true },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        isNonTakeoffChecked: true,
        isLinkedChecked: false,
        isUnlinkedChecked: false,
      } as AnnotationFilterState);
    });
  });

  describe('updateFilterTakeoffIds', () => {
    it('should set filterTakeoffIds', () => {
      const state = deepFreeze({
        ...initialState,
      });

      const action = annotationsActions.updateFilterTakeoffIds(['takeoffId1', 'takeoffId3']);

      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result.filterTakeoffIds).toEqual(['takeoffId1', 'takeoffId3']);
    });

    it('should set filterTakeoffIds with empty array if no takeoff ids', () => {
      const state = deepFreeze({
        ...initialState,
      });

      const action = annotationsActions.updateFilterTakeoffIds([]);

      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result.filterTakeoffIds).toEqual([]);
    });

    it('should set filterTakeoffIds with empty array if takeoff ids contain empty string', () => {
      const state = deepFreeze({
        ...initialState,
      });

      const action = annotationsActions.updateFilterTakeoffIds(['']);

      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result.filterTakeoffIds).toEqual([]);
    });
  });

  describe('updateAnnotationBaseFilters', () => {
    it('should set the annotation base filters', () => {
      const state = deepFreeze({
        ...initialState,
      });

      const action = annotationsActions.updateAnnotationBaseFilters({
        users: {
          userId1: { checked: false, isVisible: true },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        layers: {
          layerId1: { checked: false, isVisible: false },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        isNonTakeoffChecked: true,
        isLinkedChecked: false,
        isUnlinkedChecked: false,
      } as AnnotationFilterState);

      const result: AnnotationsState = annotationsReducer(state, action);

      expect(result.baseFilters).toEqual({
        users: {
          userId1: { checked: false, isVisible: true },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        layers: {
          layerId1: { checked: false, isVisible: false },
        } as Record<string, { checked: boolean; isVisible: boolean }>,
        isNonTakeoffChecked: true,
        isLinkedChecked: false,
        isUnlinkedChecked: false,
      } as AnnotationFilterState);
    });
  });

  describe('updateAnnotationBaseFilters', () => {
    it('should should update layer id by group id', () => {
      const annotationGroups = [
        {
          id: 'test-group-id',
          customDescription: 'Old Annotation Description',
          annotations: [
            { id: 'test-annotation-id0', layerId: 'old-layer-id' },
            { id: 'test-annotation-id1', layerId: 'old-layer-id' },
          ],
        },
        {
          id: 'other-group-id',
          customDescription: 'Old Annotation Description',
          annotations: [
            { id: 'test-annotation-id2', layerId: 'old-layer-id' },
            { id: 'test-annotation-id3', layerId: 'old-layer-id' },
          ],
        },
      ] as AnnotationGroup[];
      const state = deepFreeze({
        ...initialState,
        annotationGroups,
      });

      const action = MeasurementsEvents.measurementPatched({
        measurementId: 'test-group-id',
        patch: { layerId: 'new-layer-id' },
      });

      const result = annotationsReducer(state, action);

      expect(result.annotationGroups).toEqual([
        {
          id: 'test-group-id',
          customDescription: 'Old Annotation Description',
          annotations: [
            { id: 'test-annotation-id0', layerId: 'new-layer-id' },
            { id: 'test-annotation-id1', layerId: 'new-layer-id' },
          ],
        },
        {
          id: 'other-group-id',
          customDescription: 'Old Annotation Description',
          annotations: [
            { id: 'test-annotation-id2', layerId: 'old-layer-id' },
            { id: 'test-annotation-id3', layerId: 'old-layer-id' },
          ],
        },
      ] as AnnotationGroup[]);
    });

    it('should update annotation description by multi-page id', () => {
      const annotationGroups = [
        {
          id: 'test-group-id1',
          multiPageId: 'test-multi-page-id',
          customDescription: 'Old Annotation Description',
          annotations: [
            { id: 'test-annotation-id0', layerId: 'old-layer-id' },
            { id: 'test-annotation-id1', layerId: 'old-layer-id' },
          ],
        },
        {
          id: 'other-group-id',
          customDescription: 'Old Annotation Description',
          annotations: [
            { id: 'test-annotation-id2', layerId: 'old-layer-id' },
            { id: 'test-annotation-id3', layerId: 'old-layer-id' },
          ],
        },
        {
          id: 'test-group-id2',
          multiPageId: 'test-multi-page-id',
          customDescription: 'Old Annotation Description',
          annotations: [
            { id: 'test-annotation-id0', layerId: 'old-layer-id' },
            { id: 'test-annotation-id1', layerId: 'old-layer-id' },
          ],
        },
      ] as AnnotationGroup[];
      const state = deepFreeze({
        ...initialState,
        annotationGroups,
      });

      const action = MeasurementsEvents.measurementPatched({
        measurementId: 'test-multi-page-id',
        patch: { annotationDescription: 'New Annotation Description' },
      });

      const result = annotationsReducer(state, action);

      expect(result.annotationGroups).toEqual([
        {
          id: 'test-group-id1',
          multiPageId: 'test-multi-page-id',
          customDescription: 'New Annotation Description',
          annotations: [
            { id: 'test-annotation-id0', layerId: 'old-layer-id' },
            { id: 'test-annotation-id1', layerId: 'old-layer-id' },
          ],
        },
        {
          id: 'other-group-id',
          customDescription: 'Old Annotation Description',
          annotations: [
            { id: 'test-annotation-id2', layerId: 'old-layer-id' },
            { id: 'test-annotation-id3', layerId: 'old-layer-id' },
          ],
        },
        {
          id: 'test-group-id2',
          multiPageId: 'test-multi-page-id',
          customDescription: 'New Annotation Description',
          annotations: [
            { id: 'test-annotation-id0', layerId: 'old-layer-id' },
            { id: 'test-annotation-id1', layerId: 'old-layer-id' },
          ],
        },
      ] as AnnotationGroup[]);
    });

    it('should do nothing if no measurement found', () => {
      const annotationGroups = [
        {
          id: 'test-group-id',
          customDescription: 'Old Annotation Description',
          annotations: [
            { id: 'test-annotation-id0', layerId: 'old-layer-id' },
            { id: 'test-annotation-id1', layerId: 'old-layer-id' },
          ],
        },
        {
          id: 'other-group-id',
          customDescription: 'Old Annotation Description',
          annotations: [
            { id: 'test-annotation-id2', layerId: 'old-layer-id' },
            { id: 'test-annotation-id3', layerId: 'old-layer-id' },
          ],
        },
      ] as AnnotationGroup[];
      const state = deepFreeze({
        ...initialState,
        annotationGroups,
      });

      const action = MeasurementsEvents.measurementPatched({
        measurementId: 'measurement-from-a-different-drawing',
        patch: { layerId: 'new-layer-id' },
      });

      const result = annotationsReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('discardPendingAnnotationGroupsByMultiPageId', () => {
    it('should remove all pending annotation groups with the specified multiPageId', () => {
      const multiPageId = 'test-multipage-id';
      const pendingGroups = {
        group1: {
          id: 'group1',
          multiPageId: multiPageId,
          drawingId: 'drawing1',
          annotations: [],
        } as AnnotationGroup,
        group2: {
          id: 'group2',
          multiPageId: 'different-multipage-id',
          drawingId: 'drawing1',
          annotations: [],
        } as AnnotationGroup,
        group3: {
          id: 'group3',
          multiPageId: multiPageId,
          drawingId: 'drawing2',
          annotations: [],
        } as AnnotationGroup,
        group4: {
          id: 'group4',
          multiPageId: null,
          drawingId: 'drawing3',
          annotations: [],
        } as AnnotationGroup,
      };

      const initialStateWithPendingGroups = {
        ...initialState,
        pendingAnnotationGroupsById: pendingGroups,
      };

      const action = annotationsActions.discardPendingAnnotationGroupsByMultiPageId(multiPageId);
      const result = annotationsReducer(initialStateWithPendingGroups, action);

      expect(result.pendingAnnotationGroupsById).toEqual({
        group2: pendingGroups['group2'],
        group4: pendingGroups['group4'],
      });
      expect(result.pendingAnnotationGroupsById['group1']).toBeUndefined();
      expect(result.pendingAnnotationGroupsById['group3']).toBeUndefined();
      expect(result.pendingAnnotationGroupsById['group2']).toBeDefined();
      expect(result.pendingAnnotationGroupsById['group4']).toBeDefined();
    });
  });

  /** Freezes given object and nested objects (useful in testing immutability). */
  function deepFreeze<T>(obj: T) {
    Object.values(obj).forEach((value) => Object.isFrozen(value) || deepFreeze(value));
    return Object.freeze(obj);
  }
});
