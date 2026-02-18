import { TestBed } from '@angular/core/testing';
import {
  Annotation,
  AnnotationFilterState,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationGroupUser,
  AnnotationType,
  AutoCountTakeoffAnnotation,
  CircleAnnotation,
  CountTakeoffAnnotation,
  LengthTakeoffAnnotation,
  LengthTakeoffAnnotationGroup,
  LengthTakeoffCircleAnnotation,
  ManualCountTakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { ANNOTATIONS_FEATURE_KEY, AnnotationsState } from './annotations.reducer';
import { AnnotationsSelectors } from './annotations.selectors';

describe('AnnotationsSelectors', () => {
  let annotationsSelectors: AnnotationsSelectors;
  let state: { [ANNOTATIONS_FEATURE_KEY]: AnnotationsState };
  let estimatesApi: EstimatesApi;
  let selectedSubJobSubject: BehaviorSubject<SubJob | null>;

  beforeEach(() => {
    selectedSubJobSubject = new BehaviorSubject<SubJob | null>(null);

    state = {
      [ANNOTATIONS_FEATURE_KEY]: {
        drawingId: 'test-drawingId',
        annotationGroups: [],
        loaded: false,
        pendingAnnotationGroupsById: {},
        annotationGroupsBeingSaved: [],
        currentAnnotation: null,
        isAnnotationGroupError: true,
        isAnnotationGroupsUpdated: true,
        isAnnotationGroupDeleted: true,
        isAnnotationScaleUpdated: false,
        selectedAnnotationIds: [],
        selectionFromExternal: false,
        annotationsSaved: {
          annotationGroupIds: [],
          drawingId: '',
          replacedAnnotationGroups: [],
          correlationId: '',
        },
        annotationsDeleted: {
          drawingId: '',
          correlationId: '',
        },
        currentDrawingCompareMatrix: null,
        isEstimatingFilteringEnabled: false,
        currentAdderOrElevationValue: 37.25,
        isAutoAlignComplete: false,
        isDrawingAlignError: false,
        promptDeleteLinkedGroupId: '',
        filterTakeoffIds: [],
        baseFilters: {} as AnnotationFilterState,
      },
    };

    estimatesApi = MockService(EstimatesApi, {
      selectedSubJob$: selectedSubJobSubject.asObservable(),
    });

    TestBed.configureTestingModule({
      providers: [
        // Did not mock the AnnotationObjectInfo in order to actual verify if is takeoff or is linked.
        AnnotationsSelectors,
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
    });

    annotationsSelectors = TestBed.inject(AnnotationsSelectors);
  });

  describe('getAnnotationsSaved', () => {
    it('should return annotationsSaved', () => {
      const annotationsSaved: AnnotationsState['annotationsSaved'] = {
        annotationGroupIds: ['group1-id', 'group2-id'],
        drawingId: 'test-drawingId',
        replacedAnnotationGroups: [],
        correlationId: 'correlation-id',
      };
      state[ANNOTATIONS_FEATURE_KEY].annotationsSaved = annotationsSaved;

      const result = annotationsSelectors.getAnnotationsSaved(state);
      expect(result).toBe(annotationsSaved);
    });
  });

  describe('getAnnotationsDeleted', () => {
    it('should return annotationsDeleted', () => {
      const annotationsDeleted: AnnotationsState['annotationsDeleted'] = {
        drawingId: 'test-drawingId',
        correlationId: 'correlation-id',
      };
      state[ANNOTATIONS_FEATURE_KEY].annotationsDeleted = annotationsDeleted;

      const result = annotationsSelectors.getAnnotationsDeleted(state);
      expect(result).toBe(annotationsDeleted);
    });
  });

  describe('getIsAnnotationGroupsUpdated', () => {
    it('should return isAnnotationGroupsUpdated value', () => {
      const result = annotationsSelectors.getIsAnnotationGroupsUpdated(state);
      expect(result).toBe(true);
    });
  });

  describe('getCurrentAdderOrElevationValue', () => {
    it('should return the current adder or elevation value', () => {
      const result = annotationsSelectors.getCurrentAdderOrElevationValue(state);
      expect(result).toBe(37.25);
    });
  });

  describe('getIsAnnotationGroupDeletedSuccess', () => {
    it('should return isAnnotationGroupDeleted value', () => {
      const result = annotationsSelectors.getIsAnnotationGroupDeleted(state);
      expect(result).toBe(true);
    });
  });

  describe('getDrawingCompareMatrix', () => {
    it('should return current drawing compare matrix value', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          currentDrawingCompareMatrix: { a: 1, b: 2, c: 4, d: 5, tx: 3, ty: 6 },
        },
      };

      const result = annotationsSelectors.getDrawingCompareMatrix(state);
      expect(result).toEqual({ a: 1, b: 2, c: 4, d: 5, tx: 3, ty: 6 });
    });
  });

  describe('getIsAnnotationGroupError', () => {
    it('should return the isAnnotationGroupError value', () => {
      const result = annotationsSelectors.getIsAnnotationGroupError(state);
      expect(result).toBe(true);
    });
  });

  describe('getCurrentAnnotationGroup', () => {
    it('should return the current annotation', () => {
      const mockCurrentAnnotation = {
        annotations: [
          { type: 'line', length: 25 },
          { type: 'line', length: 75 },
        ],
      } as AnnotationsState['currentAnnotation'];

      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          currentAnnotation: mockCurrentAnnotation,
        },
      };

      const result = annotationsSelectors.getCurrentAnnotationGroup(state);
      expect(result).toEqual(mockCurrentAnnotation);
    });
  });

  describe('getAnnotationGroups', () => {
    it('should only return persistent annotations if there are no pending annotations', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroups: <AnnotationGroup[]>[
            {
              annotations: [<Annotation>{ type: 'line', length: 25 }, <Annotation>{ type: 'line', length: 75 }],
            },
          ],
          pendingAnnotationGroupsById: {},
        },
      };

      const result = annotationsSelectors.getAnnotationGroups(state);

      expect(result).toEqual(state[ANNOTATIONS_FEATURE_KEY].annotationGroups);
      expect(result.length).toEqual(1);
    });

    it('should only return persistent annotations if there are pending annotations on another drawing', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroups: <AnnotationGroup[]>[
            {
              annotations: [<Annotation>{ type: 'line', length: 25 }, <Annotation>{ type: 'line', length: 75 }],
              order: 1,
            },
          ],
          pendingAnnotationGroupsById: {
            groupId: {
              id: 'groupId',
              drawingId: 'drawingId',
              estimateId: 'estimateId',
              estimateLineItemId: 'estimateLineItemId',
              annotations: [
                { type: 'line', length: 25 },
                { type: 'line', length: 75 },
              ],
              order: 1,
            } as AnnotationGroup,
          },
          drawingId: 'anotherDrawingId',
        },
      };

      const result = annotationsSelectors.getAnnotationGroups(state);
      expect(result).toEqual(state[ANNOTATIONS_FEATURE_KEY].annotationGroups);
    });

    it('if the same group is persisted, being saved and pending, it should return the pending one', () => {
      const drawingId = state[ANNOTATIONS_FEATURE_KEY].drawingId;
      state[ANNOTATIONS_FEATURE_KEY].annotationGroups = [
        { id: 'test-group-id', description: 'persisted', drawingId },
      ] as AnnotationGroup[];
      state[ANNOTATIONS_FEATURE_KEY].annotationGroupsBeingSaved = [
        { id: 'test-group-id', description: 'being saved', drawingId },
      ] as AnnotationGroup[];
      state[ANNOTATIONS_FEATURE_KEY].pendingAnnotationGroupsById = {
        'test-group-id': { id: 'test-group-id', description: 'pending', drawingId } as AnnotationGroup,
      };

      const result = annotationsSelectors.getAnnotationGroups(state);

      expect(result).toEqual([{ id: 'test-group-id', description: 'pending', drawingId } as AnnotationGroup]);
    });

    it('if the same group is persisted and being saved, it should return the one being saved', () => {
      const drawingId = state[ANNOTATIONS_FEATURE_KEY].drawingId;
      state[ANNOTATIONS_FEATURE_KEY].annotationGroups = [
        { id: 'test-group-id', description: 'persisted', drawingId },
      ] as AnnotationGroup[];
      state[ANNOTATIONS_FEATURE_KEY].annotationGroupsBeingSaved = [
        { id: 'test-group-id', description: 'being saved', drawingId },
      ] as AnnotationGroup[];
      state[ANNOTATIONS_FEATURE_KEY].pendingAnnotationGroupsById = {};

      const result = annotationsSelectors.getAnnotationGroups(state);

      expect(result).toEqual([{ id: 'test-group-id', description: 'being saved', drawingId } as AnnotationGroup]);
    });

    it('if the same group is persisted and pending, it should return the pending one', () => {
      const drawingId = state[ANNOTATIONS_FEATURE_KEY].drawingId;
      state[ANNOTATIONS_FEATURE_KEY].annotationGroups = [
        { id: 'test-group-id', description: 'persisted', drawingId },
      ] as AnnotationGroup[];
      state[ANNOTATIONS_FEATURE_KEY].annotationGroupsBeingSaved = [];
      state[ANNOTATIONS_FEATURE_KEY].pendingAnnotationGroupsById = {
        'test-group-id': { id: 'test-group-id', description: 'pending', drawingId } as AnnotationGroup,
      };

      const result = annotationsSelectors.getAnnotationGroups(state);

      expect(result).toEqual([{ id: 'test-group-id', description: 'pending', drawingId } as AnnotationGroup]);
    });

    it('if the same group is being saved and pending, it should return the pending one', () => {
      const drawingId = state[ANNOTATIONS_FEATURE_KEY].drawingId;
      state[ANNOTATIONS_FEATURE_KEY].annotationGroups = [];
      state[ANNOTATIONS_FEATURE_KEY].annotationGroupsBeingSaved = [
        { id: 'test-group-id', description: 'being saved', drawingId },
      ] as AnnotationGroup[];
      state[ANNOTATIONS_FEATURE_KEY].pendingAnnotationGroupsById = {
        'test-group-id': { id: 'test-group-id', description: 'pending', drawingId } as AnnotationGroup,
      };

      const result = annotationsSelectors.getAnnotationGroups(state);

      expect(result).toEqual([{ id: 'test-group-id', description: 'pending', drawingId } as AnnotationGroup]);
    });

    it('should return persistent and pending annotations if there are pending annotations on the same drawing', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroups: <AnnotationGroup[]>[
            {
              annotations: [
                { type: 'line', length: 25 },
                { type: 'line', length: 75 },
              ],
              order: 1,
            },
          ],
          pendingAnnotationGroupsById: {
            groupId: {
              id: 'groupId',
              drawingId: 'drawingId',
              estimateId: 'estimateId',
              estimateLineItemId: 'estimateLineItemId',
              annotations: [
                { type: 'line', length: 25 },
                { type: 'line', length: 75 },
              ],
              order: 1,
            } as AnnotationGroup,
          },
          drawingId: 'drawingId',
        },
      };

      const result = annotationsSelectors.getAnnotationGroups(state);

      expect(result).toEqual([
        state[ANNOTATIONS_FEATURE_KEY].annotationGroups[0],
        state[ANNOTATIONS_FEATURE_KEY].pendingAnnotationGroupsById.groupId,
      ]);
    });

    it('should include and sort groups that are being saved for the current drawing', () => {
      const drawingId = 'current-drawing';
      const beingSavedGroup = { id: 's1', drawingId: drawingId, order: 1, annotations: [] } as AnnotationGroup;
      const persistentGroup = { id: 'p1', drawingId: drawingId, order: 2, annotations: [] } as AnnotationGroup;

      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          drawingId: drawingId,
          annotationGroups: [persistentGroup],
          pendingAnnotationGroupsById: {},
          annotationGroupsBeingSaved: [beingSavedGroup],
        },
      };

      const result = annotationsSelectors.getAnnotationGroups(state);

      expect(result.length).toEqual(2);

      expect(result).toEqual([beingSavedGroup, persistentGroup]);
    });
  });

  describe('getAnnotationLoadData', () => {
    it('should return the load data without annotation groups if not loaded', () => {
      state[ANNOTATIONS_FEATURE_KEY].drawingId = 'loaded-drawing-id';
      state[ANNOTATIONS_FEATURE_KEY].loaded = false;
      state[ANNOTATIONS_FEATURE_KEY].annotationGroups = [];

      const result = annotationsSelectors.getAnnotationLoadData(state);

      expect(result).toEqual({ drawingId: 'loaded-drawing-id', loaded: false });
    });

    it('should return the load data with annotation groups if loaded', () => {
      state[ANNOTATIONS_FEATURE_KEY].drawingId = 'loaded-drawing-id';
      state[ANNOTATIONS_FEATURE_KEY].loaded = true;
      state[ANNOTATIONS_FEATURE_KEY].annotationGroups = [{ id: 'loaded-group-id' }] as AnnotationGroup[];

      const result = annotationsSelectors.getAnnotationLoadData(state);

      expect(result).toEqual({
        drawingId: 'loaded-drawing-id',
        loaded: true,
        annotationGroups: [{ id: 'loaded-group-id' }] as AnnotationGroup[],
      });
    });
  });

  describe('getMaxOrder', () => {
    it('should return the max order value', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroups: [
            {
              annotations: [<Annotation>{ type: 'line', length: 25 }, <Annotation>{ type: 'line', length: 75 }],
              order: 1,
            } as AnnotationGroup,
            {
              annotations: [<Annotation>{ type: 'line', length: 25 }, <Annotation>{ type: 'line', length: 75 }],
              order: 2,
            } as AnnotationGroup,
          ],
        },
      };

      const result = annotationsSelectors.getMaxOrder(state);

      expect(result).toEqual(2);
    });

    it('should return 0 if there are no annotation groups', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroups: [],
        },
      };

      const result = annotationsSelectors.getMaxOrder(state);

      expect(result).toEqual(0);
    });
  });

  describe('getMinOrder', () => {
    it('should return the min order value', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroups: [
            {
              annotations: [<Annotation>{ type: 'line', length: 25 }, <Annotation>{ type: 'line', length: 75 }],
              order: 1,
            } as AnnotationGroup,
            {
              annotations: [<Annotation>{ type: 'line', length: 25 }, <Annotation>{ type: 'line', length: 75 }],
              order: 2,
            } as AnnotationGroup,
          ],
        },
      };

      const result = annotationsSelectors.getMinOrder(state);

      expect(result).toEqual(1);
    });

    it('should return 0 if there are no annotation groups', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroups: [],
        },
      };

      const result = annotationsSelectors.getMinOrder(state);

      expect(result).toEqual(0);
    });
  });

  describe('getPendingAnnotationGroupsById ', () => {
    it('should return pendingAnnotationGroupsById', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          pendingAnnotationGroupsById: {
            groupId: {
              id: 'groupId',
              drawingId: 'drawingId',
              estimateId: 'estimateId',
              estimateLineItemId: 'estimateLineItemId',
              annotations: [
                { type: 'line', length: 25 },
                { type: 'line', length: 75 },
              ],
              order: 1,
            } as AnnotationGroup,
          },
        },
      };

      const result = annotationsSelectors.getPendingAnnotationGroupsById(state);

      expect(result).toBe(state[ANNOTATIONS_FEATURE_KEY].pendingAnnotationGroupsById);
    });
  });

  describe('getIsEstimatingFilteringEnabled', () => {
    it('should return isEstimationFilteringToggled value', () => {
      const result = annotationsSelectors.getIsEstimatingFilteringEnabled(state);
      expect(result).toBe(false);
    });
  });

  describe('getIsAnnotationScaleUpdated', () => {
    it('should return false if the isAnnotationScaleUpdated is false', () => {
      state[ANNOTATIONS_FEATURE_KEY].isAnnotationScaleUpdated = false;
      const result = annotationsSelectors.getIsAnnotationScaleUpdated(state);
      expect(result).toBe(false);
    });
  });

  describe('getAnnotationGroupType', () => {
    it('should return selected annotation type', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['id-2-0'],
          annotationGroups: [
            {
              id: 'id-1',
              annotations: [
                {
                  id: 'id-1-0',
                  groupId: 'id-1',
                  type: AnnotationType.rectangle,
                  groupType: AnnotationGroupType.rectangle,
                },
                {
                  id: 'id-1-1',
                  groupId: 'id-1',
                  type: AnnotationType.rectangle,
                  groupType: AnnotationGroupType.rectangle,
                },
              ],
            },
            {
              id: 'id-2',
              annotations: [
                { id: 'id-2-0', groupId: 'id-2', type: AnnotationType.circle, groupType: AnnotationGroupType.circle },
                { id: 'id-2-1', groupId: 'id-2', type: AnnotationType.circle, groupType: AnnotationGroupType.circle },
              ],
            },
          ] as AnnotationGroup[],
        },
      };

      const result = annotationsSelectors.getAnnotationGroupType(state);
      expect(result).toEqual(AnnotationGroupType.circle);
    });

    it('should return null when no groupType available', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['id-2-0'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-2',
              annotations: [
                <Annotation>{ id: 'id-2-0', groupId: 'id-2', type: 'line', length: 25 },
                <Annotation>{ id: 'id-2-1', groupId: 'id-2', type: 'line', length: 75 },
              ],
            },
          ],
        },
      };

      const result = annotationsSelectors.getAnnotationGroupType(state);

      expect(result).toBeUndefined();
    });

    it('should return null when no annotations available', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['id-2-0'],
          annotationGroups: undefined,
        },
      };

      const result = annotationsSelectors.getAnnotationGroupType(state);

      expect(result).toBeUndefined();
    });
  });

  describe('getSelectedAnnotationGroup', () => {
    it('should return annotationDetails', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['id-0-0'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-0',
              annotations: [{ id: 'id-0-0', groupId: 'id-0' }],
              user: { id: 'id', name: 'test' },
            },
          ],
        },
      };

      const result = annotationsSelectors.getSelectedAnnotationGroup(state);
      expect(result.user).toEqual(state[ANNOTATIONS_FEATURE_KEY].annotationGroups[0].user);
    });

    it('should return undefined when no annotationDetails', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['id-0-0'],
          annotationGroups: null,
        },
      };
      const result = annotationsSelectors.getSelectedAnnotationGroup(state);
      expect(result).toBeUndefined();
    });

    it('should return undefined when there is more than 1 annotation group selected', () => {
      state[ANNOTATIONS_FEATURE_KEY].annotationGroups = [
        {
          id: 'group-id-1',
          annotations: [
            { id: 'annotation-id-1', groupId: 'group-id-1' },
            { id: 'annotation-id-2', groupId: 'group-id-1' },
          ],
        },
        {
          id: 'group-id-2',
          annotations: [
            { id: 'annotation-id-3', groupId: 'group-id-2' },
            { id: 'annotation-id-4', groupId: 'group-id-2' },
          ],
        },
      ] as AnnotationGroup[];
      state[ANNOTATIONS_FEATURE_KEY].selectedAnnotationIds = ['annotation-id-1', 'annotation-id-3'];

      const result = annotationsSelectors.getSelectedAnnotationGroup(state);

      expect(result).toBeUndefined();
    });
  });

  describe('getSelectedAnnotationStyleId', () => {
    it('should return the style id from the first annotation in the annotations list when annotation groupType is not lineHighlighter', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: '123',
              user: { id: 'id', name: 'test' },
              annotations: [
                { id: '1', groupId: '123', styleId: 'style1', groupType: AnnotationGroupType.lengthTakeoff },
              ],
            },
          ],
        },
      };

      const result = annotationsSelectors.getSelectedAnnotationStyleId(state);
      expect(result).toEqual(state[ANNOTATIONS_FEATURE_KEY].annotationGroups[0].annotations[0].styleId);
    });

    it('should return the style id from the second annotation in the annotations list when annotation groupType is lineHighlighter ', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: '123',
              user: { id: 'id', name: 'test' },
              annotations: [
                {
                  id: '1',
                  groupId: '123',
                  styleId: 'style1',
                  groupType: AnnotationGroupType.lineHighlighter,
                  type: AnnotationType.circle,
                },
                {
                  id: '2',
                  groupId: '123',
                  styleId: 'style1',
                  groupType: AnnotationGroupType.lineHighlighter,
                  type: AnnotationType.line,
                },
              ],
            },
          ],
        },
      };

      const result = annotationsSelectors.getSelectedAnnotationStyleId(state);
      expect(result).toEqual(state[ANNOTATIONS_FEATURE_KEY].annotationGroups[0].annotations[1].styleId);
    });

    it('should return undefined if annotation id is null', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: [],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: '123',
              user: { id: 'id', name: 'test' },
              annotations: [],
            },
          ],
        },
      };

      const result = annotationsSelectors.getSelectedAnnotationStyleId(state);
      expect(result).toEqual(undefined);
    });
  });

  describe('getSelectedAnnotationLayerId', () => {
    it('should return the selected annotation layer id', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: '123',
              user: { id: 'id', name: 'test' },
              annotations: [{ id: '1', groupId: '123', layerId: 'layer-id' }],
            },
          ],
        },
      };

      const result = annotationsSelectors.getSelectedAnnotationLayerId(state);
      expect(result).toEqual(state[ANNOTATIONS_FEATURE_KEY].annotationGroups[0].annotations[0].layerId);
    });

    it('should return the empty string if annotation layer id is null', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['aid-0'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: '123',
              user: { id: 'id', name: 'test' },
              annotations: [{ id: 'aid-0' }],
            },
          ],
        },
      };

      const result = annotationsSelectors.getSelectedAnnotationLayerId(state);
      expect(result).toEqual('');
    });

    it('should return the empty string annotation layer id when no selected annotation', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: [],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: '123',
              user: { id: 'id', name: 'test' },
              annotations: [],
            },
          ],
        },
      };

      const result = annotationsSelectors.getSelectedAnnotationLayerId(state);
      expect(result).toEqual('');
    });
  });

  describe('getSelectedCountAnnotations', () => {
    it('should return selectedAnnotation if it is having selected annotation id when group type is connectedLine', () => {
      const connectedLineAnnotation = <LengthTakeoffCircleAnnotation>{
        id: 'test-1',
        groupId: 'id-1',
        type: AnnotationType.circle,
        pointText: 'text',
        groupType: AnnotationGroupType.lengthTakeoff,
      };
      const circleAnnotation = <Annotation>{
        id: 'test-2',
        groupId: 'id-1',
        type: AnnotationType.circle,
        groupType: AnnotationGroupType.circle,
      };

      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [connectedLineAnnotation, circleAnnotation],
            },
          ],
        },
      };

      const result = annotationsSelectors.getSelectedCountAnnotations(state);
      expect(result).toEqual([connectedLineAnnotation]);
    });

    it('should return selectedAnnotation if it is having selected annotation id when group type is pointGroup', () => {
      const pointGroupAnnotation = <ManualCountTakeoffAnnotation>{
        id: 'test-1',
        groupId: 'id-1',
        type: AnnotationType.circle,
        pointText: 'text',
        groupType: AnnotationGroupType.manualCountTakeoff,
      };
      const circleAnnotation = <Annotation>{
        id: 'test-2',
        groupId: 'id-1',
        type: AnnotationType.circle,
        groupType: AnnotationGroupType.circle,
      };

      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [pointGroupAnnotation, circleAnnotation],
            },
          ],
        },
      };
      const result = annotationsSelectors.getSelectedCountAnnotations(state);
      expect(result).toEqual([pointGroupAnnotation]);
    });

    it('should return selectedAnnotation if it is having selected annotation id when group type is searchResults', () => {
      const searchResultsAnnotation = <AutoCountTakeoffAnnotation>{
        id: 'test-1',
        groupId: 'id-1',
        type: AnnotationType.circle,
        pointText: 'text',
        groupType: AnnotationGroupType.autoCountTakeoff,
      };
      const circleAnnotation = <Annotation>{
        id: 'test-2',
        groupId: 'id-1',
        type: AnnotationType.circle,
        groupType: AnnotationGroupType.circle,
      };

      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [searchResultsAnnotation, circleAnnotation],
            },
          ],
        },
      };
      const result = annotationsSelectors.getSelectedCountAnnotations(state);
      expect(result).toEqual([searchResultsAnnotation]);
    });

    it('should return null when the selected annotation is not undefined', () => {
      const searchResultsAnnotation = <Annotation>{
        id: 'test-1',
        type: AnnotationType.circle,
        pointText: 'text',
        groupType: AnnotationGroupType.autoCountTakeoff,
      };

      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: [],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [searchResultsAnnotation],
            },
          ],
        },
      };
      const result = annotationsSelectors.getSelectedCountAnnotations(state);
      expect(result).toEqual(null);
    });
  });

  describe('getSelectedCircleAnnotations', () => {
    it('should return selectedAnnotation if it is having selected annotation id when group type is connectedLine', () => {
      const connectedLineAnnotation = <LengthTakeoffAnnotation>{
        id: 'test-1',
        groupId: 'id-1',
        type: AnnotationType.circle,
        pointText: 'text',
        groupType: AnnotationGroupType.lengthTakeoff,
      };
      const circleAnnotation = <LengthTakeoffCircleAnnotation>{
        id: 'test-2',
        groupId: 'id-1',
        type: AnnotationType.circle,
        pointText: 'text',
        groupType: AnnotationGroupType.lengthTakeoff,
      };

      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['test-2'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [connectedLineAnnotation, circleAnnotation],
            },
          ],
        },
      };

      const result = annotationsSelectors.getSelectedCircleAnnotations(state);
      expect(result).toEqual([circleAnnotation]);
    });

    it('should return selectedAnnotation if it is having selected annotation id when group type is pointGroup', () => {
      const pointGroupAnnotation = <CountTakeoffAnnotation>{
        id: 'test-1',
        groupId: 'id-1',
        type: AnnotationType.circle,
        pointText: 'text',
        groupType: AnnotationGroupType.manualCountTakeoff,
      };
      const circleAnnotation = <CircleAnnotation>{
        id: 'test-2',
        groupId: 'id-1',
        type: AnnotationType.circle,
        groupType: AnnotationGroupType.circle,
      };

      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [pointGroupAnnotation, circleAnnotation],
            },
          ],
        },
      };
      const result = annotationsSelectors.getSelectedCircleAnnotations(state);
      expect(result).toEqual([pointGroupAnnotation]);
    });

    it('should return selectedAnnotation if it is having selected annotation id when group type is searchResults', () => {
      const searchResultAnnotation = <AutoCountTakeoffAnnotation>{
        id: 'test-1',
        groupId: 'id-1',
        type: AnnotationType.circle,
        pointText: 'text',
        groupType: AnnotationGroupType.autoCountTakeoff,
      };
      const circleAnnotation = <CircleAnnotation>{
        id: 'test-2',
        groupId: 'id-1',
        type: AnnotationType.circle,
        groupType: AnnotationGroupType.circle,
      };

      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [searchResultAnnotation, circleAnnotation],
            },
          ],
        },
      };
      const result = annotationsSelectors.getSelectedCircleAnnotations(state);
      expect(result).toEqual([searchResultAnnotation]);
    });

    it('should return empty array when group is other than pointgroup and connectedline , ', () => {
      const annotation = <Annotation>{
        id: 'test-1',
        type: AnnotationType.note,
        groupType: AnnotationGroupType.note,
      };
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [annotation],
            },
          ],
        },
      };
      const result = annotationsSelectors.getSelectedCircleAnnotations(state);
      expect(result).toEqual([]);
    });

    it('should return empty array when group undefined', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: undefined,
            },
          ],

          selectedAnnotationIds: undefined,
        },
      };
      const result = annotationsSelectors.getSelectedCircleAnnotations(state);
      expect(result).toEqual([]);
    });
  });

  describe('getSelectedGroupAdders', () => {
    it('happy', () => {
      state[ANNOTATIONS_FEATURE_KEY].annotationGroups = [
        {
          id: 'test-group-id',
          annotations: [
            {
              id: 'test-annotation-id',
              groupId: 'test-group-id',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
            },
            {
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
            },
            {
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              adder: 10,
            },
            {
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
            },
            {
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              adder: 100,
            },
            {
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lengthTakeoff,
            },
            {
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
              adder: 10,
            },
          ],
        } as LengthTakeoffAnnotationGroup,
      ];
      state[ANNOTATIONS_FEATURE_KEY].selectedAnnotationIds = ['test-annotation-id'];

      const result = annotationsSelectors.getSelectedGroupAdders(state);

      expect(result).toEqual([
        { value: 10, count: 2 },
        { value: 100, count: 1 },
      ]);
    });

    it('should return an empty array if the group is multi-page (currently not supported)', () => {
      // Currently we don't have support for getting adder information for groups on the other drawings/pages, so we
      // choose not to return any adder information (which is preferable to returning partial information, see HON-18543).

      state[ANNOTATIONS_FEATURE_KEY].annotationGroups = [
        {
          id: 'test-group-id',
          multiPageId: 'test-multi-page-id',
          annotations: [
            {
              id: 'test-annotation-id',
              groupId: 'test-group-id',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
            },
            {
              type: AnnotationType.line,
              groupId: 'test-group-id',
              groupType: AnnotationGroupType.lengthTakeoff,
            },
            {
              type: AnnotationType.circle,
              groupId: 'test-group-id',
              groupType: AnnotationGroupType.lengthTakeoff,
              adder: 10,
            },
          ],
        } as LengthTakeoffAnnotationGroup,
      ];
      state[ANNOTATIONS_FEATURE_KEY].selectedAnnotationIds = ['test-annotation-id'];

      const result = annotationsSelectors.getSelectedGroupAdders(state);

      expect(result).toEqual([]);
    });

    it('should return an empty array if there is no selected group', () => {
      state[ANNOTATIONS_FEATURE_KEY].annotationGroups = [];
      state[ANNOTATIONS_FEATURE_KEY].selectedAnnotationIds = [];

      const result = annotationsSelectors.getSelectedGroupAdders(state);

      expect(result).toEqual([]);
    });
  });

  describe('getSelectedAnnotationHasAdderOrElevation', () => {
    it('should return adder if the selected annotation is having adder property', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  groupId: 'id-1',
                  type: AnnotationType.circle,
                  adder: 12,
                  groupType: AnnotationGroupType.lengthTakeoff,
                },
              ],
            },
          ],
        },
      };

      expect(annotationsSelectors.getSelectedAnnotationHasAdderOrElevation(state)).toEqual('adder');
    });

    it('should return elevation if the selected annotation is having elevation property', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  groupId: 'id-1',
                  type: AnnotationType.circle,
                  elevation: 12,
                  groupType: AnnotationGroupType.lengthTakeoff,
                },
              ],
            },
          ],
        },
      };

      expect(annotationsSelectors.getSelectedAnnotationHasAdderOrElevation(state)).toEqual('elevation');
    });

    it('should return null if the selected annotation is undefined', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-3',
                  type: AnnotationType.circle,
                  elevation: 12,
                  groupType: AnnotationGroupType.lengthTakeoff,
                },
              ],
            },
          ],
        },
      };

      expect(annotationsSelectors.getSelectedAnnotationHasAdderOrElevation(state)).toEqual(null);
    });

    it('should return null if the selected annotation is not having any properties', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  type: AnnotationType.circle,
                  groupType: AnnotationGroupType.lengthTakeoff,
                },
              ],
            },
          ],
        },
      };

      expect(annotationsSelectors.getSelectedAnnotationHasAdderOrElevation(state)).toEqual(null);
    });
  });

  describe('getSelectedAnnotationIds', () => {
    it('should return the selected annotation ids', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['123', '456'],
        },
      };

      const result = annotationsSelectors.getSelectedAnnotationIds(state);
      expect(result).toEqual(['123', '456']);
    });
  });

  describe('getSelectedAnnotation', () => {
    it('should return the selected annotation', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['selected-annotation-id'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'selected-annotation-group-id',
              annotations: [
                <Annotation>{
                  id: 'selected-annotation-id',
                  groupId: 'selected-annotation-group-id',
                  type: AnnotationType.circle,
                  elevation: 12,
                  groupType: AnnotationGroupType.lengthTakeoff,
                },
              ],
            },
          ],
        },
      };

      expect(annotationsSelectors.getSelectedAnnotation(state)).toEqual({
        id: 'selected-annotation-id',
        groupId: 'selected-annotation-group-id',
        type: AnnotationType.circle,
        elevation: 12,
        groupType: AnnotationGroupType.lengthTakeoff,
      } as Annotation);
    });
  });

  describe('getSelectedAnnotationsAdderElevation', () => {
    it('should return adder value if the selected annotation is having adder value', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  groupId: 'id-1',
                  type: AnnotationType.circle,
                  adder: 12,
                  groupType: AnnotationGroupType.lengthTakeoff,
                },
              ],
            },
          ],
        },
      };

      expect(annotationsSelectors.getSelectedAnnotationsAdderElevation(state)).toEqual([12]);
    });

    it('should return elevation value if the selected annotation is having elevation value', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  groupId: 'id-1',
                  type: AnnotationType.circle,
                  adder: null,
                  elevation: 12,
                  groupType: AnnotationGroupType.lengthTakeoff,
                },
              ],
            },
          ],
        },
      };

      expect(annotationsSelectors.getSelectedAnnotationsAdderElevation(state)).toEqual([12]);
    });

    it('should return [] if the selected annotation is undefined', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: [],

          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  type: AnnotationType.line,
                  groupType: AnnotationGroupType.lengthTakeoff,
                },
              ],
            },
          ],
        },
      };

      expect(annotationsSelectors.getSelectedAnnotationsAdderElevation(state)).toEqual([]);
    });

    it('should return [] if no group found that matches selected group id', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['test-2'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  type: AnnotationType.circle,
                  adder: 12,
                  groupType: AnnotationGroupType.lengthTakeoff,
                },
              ],
            },
          ],
        },
      };

      expect(annotationsSelectors.getSelectedAnnotationsAdderElevation(state)).toEqual([]);
    });

    it('should return [] if annotation type is not circle', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['test-1'],
          annotationGroups: [
            {
              id: 'id-1',
              annotations: [
                {
                  id: 'test-1',
                  groupId: 'id-1',
                  type: AnnotationType.line,
                  groupType: AnnotationGroupType.lengthTakeoff,
                },
              ],
            },
          ] as AnnotationGroup[],
        },
      };

      expect(annotationsSelectors.getSelectedAnnotationsAdderElevation(state)).toEqual([]);
    });

    it('should return [] if the selected annotation id or group id is undefined or null', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: [],
          annotationGroups: [],
        },
      };

      expect(annotationsSelectors.getSelectedAnnotationsAdderElevation(state)).toEqual([]);
    });
  });

  describe('getSelectedAnnotationSegmentDetails', () => {
    it('should return details if selected annotation is defined and counted value is true', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  groupId: 'id-1',
                  type: AnnotationType.line,
                  counted: true,
                  groupType: AnnotationGroupType.lengthTakeoff,
                },
              ],
            },
          ],
        },
      };

      const result = annotationsSelectors.getSelectedAnnotationSegmentDetails(state);
      expect(result.annotation).toBeDefined();
      expect(result.includeInLength).toBeFalsy();
    });

    it('should return true if selected annotation is defined but not line type', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                <Annotation>{
                  id: 'test-1',
                  groupId: 'id-1',
                  type: AnnotationType.circle,
                  counted: true,
                  groupType: AnnotationGroupType.lengthTakeoff,
                },
              ],
            },
          ],
        },
      };

      const result = annotationsSelectors.getSelectedAnnotationSegmentDetails(state);
      expect(result.annotation).toBeUndefined();
      expect(result.includeInLength).toBeTruthy();
    });

    it('should return undefined if selected annotation is undefined', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['test-1'],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-2',
              annotations: [],
            },
          ],
        },
      };

      const result = annotationsSelectors.getSelectedAnnotationSegmentDetails(state);
      expect(result).toBeUndefined();
    });
  });

  describe('getIsAutoAlignComplete', () => {
    it('should return getIsAutoAlignComplete value', () => {
      const result = annotationsSelectors.getIsAutoAlignComplete(state);
      expect(result).toBe(false);
    });
  });

  describe('getIsDrawingAlignError', () => {
    it('should return isDrawingAlignError value', () => {
      const result = annotationsSelectors.getIsDrawingAlignError(state);
      expect(result).toBe(false);
    });
  });

  describe('getFilterTakeoffIds', () => {
    it('should return filterTakeoffIds value', () => {
      const result = annotationsSelectors.getFilterTakeoffIds(state);
      expect(result).toEqual([]);
    });
  });

  describe('getAnyFilterTakeoffIds', () => {
    it('should show if any takeoff ids are filtered', () => {
      const result = annotationsSelectors.getAnyFilterTakeoffIds(state);
      expect(result).toEqual(false);
    });
  });

  describe('getBaseFilters', () => {
    it('should return baseFilters value', () => {
      const result = annotationsSelectors.getBaseFilters(state);
      expect(result).toEqual({} as AnnotationFilterState);
    });
  });

  describe('getFilterableAnnotationGroups', () => {
    it('should return the annotation groups that contain the selected sub job id', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroups: [
            {
              id: 'annotation-group-id-1',
              subJobId: 'sub-job-id',
              annotations: [{ visible: true, groupType: AnnotationGroupType.lengthTakeoff }],
            } as AnnotationGroup,
            {
              id: 'annotation-group-id-2',
              annotations: [{ visible: true, groupType: AnnotationGroupType.lengthTakeoff }],
            } as AnnotationGroup,
          ],
        },
      };

      selectedSubJobSubject.next({ id: 'sub-job-id' } as SubJob);

      const result = annotationsSelectors.getFilterableAnnotationGroups(state);

      expect(result).toEqual([
        {
          id: 'annotation-group-id-1',
          subJobId: 'sub-job-id',
          annotations: [{ visible: true, groupType: AnnotationGroupType.lengthTakeoff }],
        } as AnnotationGroup,
      ]);
    });

    it('should return the annotation groups that contain the selected sub job id or are non-takeoff', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroups: [
            {
              id: 'annotation-group-id-1',
              subJobId: 'sub-job-id',
              annotations: [{ visible: true, groupType: AnnotationGroupType.lengthTakeoff }],
            } as AnnotationGroup,
            {
              id: 'annotation-group-id-2',
              annotations: [{ visible: true, groupType: AnnotationGroupType.lengthTakeoff }],
            } as AnnotationGroup,
            {
              id: 'annotation-group-id-3',
              annotations: [{ visible: true, groupType: AnnotationGroupType.rectangle }],
            } as AnnotationGroup,
          ],
        },
      };

      selectedSubJobSubject.next({ id: 'sub-job-id' } as SubJob);

      const result = annotationsSelectors.getFilterableAnnotationGroups(state);

      expect(result).toEqual([
        {
          id: 'annotation-group-id-1',
          subJobId: 'sub-job-id',
          annotations: [{ visible: true, groupType: AnnotationGroupType.lengthTakeoff }],
        } as AnnotationGroup,
        {
          id: 'annotation-group-id-3',
          annotations: [{ visible: true, groupType: AnnotationGroupType.rectangle }],
        } as AnnotationGroup,
      ]);
    });

    it('should return all the annotation groups if no selected sub job', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroups: [
            {
              id: 'annotation-group-id-1',
              subJobId: 'sub-job-id',
              annotations: [{ visible: true }],
            } as AnnotationGroup,
            { id: 'annotation-group-id-2', annotations: [{ visible: true }] } as AnnotationGroup,
          ],
        },
      };

      const result = annotationsSelectors.getFilterableAnnotationGroups(state);

      expect(result).toEqual([
        { id: 'annotation-group-id-1', subJobId: 'sub-job-id', annotations: [{ visible: true }] } as AnnotationGroup,
        { id: 'annotation-group-id-2', annotations: [{ visible: true }] } as AnnotationGroup,
      ]);
    });

    it('should return the annotation groups that are visible', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroups: [
            {
              id: 'gid1',
              annotations: [{ id: 'aid1', visible: true }],
            } as AnnotationGroup,
            {
              id: 'gid2',
              annotations: [{ id: 'aid2', visible: false }],
            } as AnnotationGroup,
          ],
        },
      };

      const result = annotationsSelectors.getFilterableAnnotationGroups(state);

      expect(result).toEqual([{ id: 'gid1', annotations: [{ id: 'aid1', visible: true }] } as AnnotationGroup]);
    });
  });

  describe('getFilteredAnnotationGroups', () => {
    it('should return the unlinked annotations and takeoff annotations that are filtered from desktop application', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroups: [
            {
              annotations: [
                {
                  groupType: AnnotationGroupType.lengthTakeoff,
                  visible: true,
                } as Annotation,
              ],
              estimateLineItemId: 'estimateLineItemId',
            } as AnnotationGroup,
            {
              annotations: [
                {
                  groupType: AnnotationGroupType.lengthTakeoff,
                  visible: true,
                } as Annotation,
              ],
              estimateLineItemId: null,
            } as AnnotationGroup,
            {
              annotations: [
                {
                  groupType: AnnotationGroupType.circle,
                  visible: true,
                } as Annotation,
              ],
              estimateLineItemId: null,
            } as AnnotationGroup,
          ] as AnnotationGroup[],
          pendingAnnotationGroupsById: {},
          drawingId: 'anotherDrawingId',
          filterTakeoffIds: ['estimateLineItemId'],
          isEstimatingFilteringEnabled: true,
          baseFilters: {
            users: {
              userId1: { checked: true, isVisible: true },
              userId2: { checked: false, isVisible: true },
            } as Record<string, { checked: boolean; isVisible: boolean }>,
            layers: {
              layerId1: { checked: true, isVisible: true },
              layerId2: { checked: false, isVisible: true },
            } as Record<string, { checked: boolean; isVisible: boolean }>,
            isNonTakeoffChecked: true,
            isLinkedChecked: false,
            isUnlinkedChecked: false,
          } as AnnotationFilterState,
        },
      };

      const result = annotationsSelectors.getFilteredAnnotationGroups(state);

      expect(result).toEqual([
        {
          annotations: [
            {
              groupType: AnnotationGroupType.lengthTakeoff,
              visible: true,
            } as Annotation,
          ],
          estimateLineItemId: 'estimateLineItemId',
        } as AnnotationGroup,
        {
          annotations: [
            {
              groupType: AnnotationGroupType.lengthTakeoff,
              visible: true,
            } as Annotation,
          ],
          estimateLineItemId: null,
        } as AnnotationGroup,
        {
          annotations: [
            {
              groupType: AnnotationGroupType.circle,
              visible: true,
            } as Annotation,
          ],
          estimateLineItemId: null,
        } as AnnotationGroup,
      ] as AnnotationGroup[]);
    });

    it('should return the non takeoff annotations', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroups: [
            {
              annotations: [{ layerId: 'layerId1', groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
              user: { id: 'userId1' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [
                {
                  layerId: 'layerId1',
                  groupType: AnnotationGroupType.lengthTakeoff,
                  takeoffId: 'takeoffId',
                  visible: true,
                } as Annotation,
              ],
              user: { id: 'userId1' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [
                {
                  layerId: 'layerId1',
                  groupType: AnnotationGroupType.lengthTakeoff,
                  takeoffId: null,
                  visible: true,
                } as Annotation,
              ],
              user: { id: 'userId1' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [{ layerId: 'layerId2', groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
              user: { id: 'userId2' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [{ groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
            } as AnnotationGroup,
            {
              annotations: [{ groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
              user: { id: 'userId3' } as AnnotationGroupUser,
            } as AnnotationGroup,
          ] as AnnotationGroup[],
          pendingAnnotationGroupsById: {},
          drawingId: 'anotherDrawingId',
          filterTakeoffIds: [],
          isEstimatingFilteringEnabled: false,
          baseFilters: {
            users: {
              userId1: { checked: true, isVisible: true },
              userId2: { checked: false, isVisible: true },
              userId3: { checked: true, isVisible: true },
            } as Record<string, { checked: boolean; isVisible: boolean }>,
            layers: {
              layerId1: { checked: true, isVisible: true },
              layerId2: { checked: false, isVisible: true },
            } as Record<string, { checked: boolean; isVisible: boolean }>,
            isNonTakeoffChecked: true,
            isLinkedChecked: false,
            isUnlinkedChecked: false,
          } as AnnotationFilterState,
        },
      };

      const result = annotationsSelectors.getFilteredAnnotationGroups(state);

      expect(result).toEqual([
        {
          annotations: [{ layerId: 'layerId1', groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
          user: { id: 'userId1' } as AnnotationGroupUser,
        } as AnnotationGroup,
      ] as AnnotationGroup[]);
    });

    it('should return the linked annotations', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroups: [
            {
              annotations: [{ layerId: 'layerId1', groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
              user: { id: 'userId1' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [
                {
                  layerId: 'layerId1',
                  groupType: AnnotationGroupType.lengthTakeoff,
                  takeoffId: 'takeoffId',
                  visible: true,
                } as Annotation,
              ],
              user: { id: 'userId1' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [
                {
                  layerId: 'layerId1',
                  groupType: AnnotationGroupType.lengthTakeoff,
                  takeoffId: null,
                  visible: true,
                } as Annotation,
              ],
              user: { id: 'userId1' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [{ layerId: 'layerId2', groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
              user: { id: 'userId2' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [{ groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
            } as AnnotationGroup,
            {
              annotations: [{ groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
              user: { id: 'userId3' } as AnnotationGroupUser,
            } as AnnotationGroup,
          ] as AnnotationGroup[],
          pendingAnnotationGroupsById: {},
          drawingId: 'anotherDrawingId',
          filterTakeoffIds: [],
          isEstimatingFilteringEnabled: false,
          baseFilters: {
            users: {
              userId1: { checked: true, isVisible: true },
              userId2: { checked: false, isVisible: true },
              userId3: { checked: true, isVisible: true },
            } as Record<string, { checked: boolean; isVisible: boolean }>,
            layers: {
              layerId1: { checked: true, isVisible: true },
              layerId2: { checked: false, isVisible: true },
            } as Record<string, { checked: boolean; isVisible: boolean }>,
            isNonTakeoffChecked: false,
            isLinkedChecked: true,
            isUnlinkedChecked: false,
          } as AnnotationFilterState,
        },
      };

      const result = annotationsSelectors.getFilteredAnnotationGroups(state);

      expect(result).toEqual([
        {
          annotations: [
            {
              layerId: 'layerId1',
              groupType: AnnotationGroupType.lengthTakeoff,
              takeoffId: 'takeoffId',
              visible: true,
            } as Annotation,
          ],
          user: { id: 'userId1' } as AnnotationGroupUser,
        } as AnnotationGroup,
      ] as AnnotationGroup[]);
    });

    it('should return the unlinked annotations', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroups: [
            {
              annotations: [{ layerId: 'layerId1', groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
              user: { id: 'userId1' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [
                {
                  layerId: 'layerId1',
                  groupType: AnnotationGroupType.lengthTakeoff,
                  takeoffId: 'takeoffId',
                  visible: true,
                } as Annotation,
              ],
              user: { id: 'userId1' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [
                {
                  layerId: 'layerId1',
                  groupType: AnnotationGroupType.lengthTakeoff,
                  takeoffId: null,
                  visible: true,
                } as Annotation,
              ],
              user: { id: 'userId1' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [{ layerId: 'layerId2', groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
              user: { id: 'userId2' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [{ groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
            } as AnnotationGroup,
            {
              annotations: [{ groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
              user: { id: 'userId3' } as AnnotationGroupUser,
            } as AnnotationGroup,
          ] as AnnotationGroup[],
          pendingAnnotationGroupsById: {},
          drawingId: 'anotherDrawingId',
          filterTakeoffIds: [],
          isEstimatingFilteringEnabled: false,
          baseFilters: {
            users: {
              userId1: { checked: true, isVisible: true },
              userId2: { checked: false, isVisible: true },
              userId3: { checked: true, isVisible: true },
            } as Record<string, { checked: boolean; isVisible: boolean }>,
            layers: {
              layerId1: { checked: true, isVisible: true },
              layerId2: { checked: false, isVisible: true },
            } as Record<string, { checked: boolean; isVisible: boolean }>,
            isNonTakeoffChecked: false,
            isLinkedChecked: false,
            isUnlinkedChecked: true,
          } as AnnotationFilterState,
        },
      };

      const result = annotationsSelectors.getFilteredAnnotationGroups(state);

      expect(result).toEqual([
        {
          annotations: [
            {
              layerId: 'layerId1',
              groupType: AnnotationGroupType.lengthTakeoff,
              takeoffId: null,
              visible: true,
            } as Annotation,
          ],
          user: { id: 'userId1' } as AnnotationGroupUser,
        } as AnnotationGroup,
      ] as AnnotationGroup[]);
    });

    it('should return the non takeoff, linked, unlinked, workspaces and pathways annotations', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroups: [
            {
              annotations: [{ layerId: 'layerId1', groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
              user: { id: 'userId1' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [
                {
                  layerId: 'layerId1',
                  groupType: AnnotationGroupType.lengthTakeoff,
                  takeoffId: 'takeoffId',
                  visible: true,
                } as Annotation,
              ],
              user: { id: 'userId1' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [
                {
                  layerId: 'layerId1',
                  groupType: AnnotationGroupType.lengthTakeoff,
                  takeoffId: null,
                  visible: true,
                } as Annotation,
              ],
              user: { id: 'userId1' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [{ layerId: 'layerId2', groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
              user: { id: 'userId2' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [{ groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
            } as AnnotationGroup,
            {
              annotations: [{ groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
              user: { id: 'userId3' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [
                {
                  groupType: AnnotationGroupType.rectangularWorkspace,
                  layerId: 'layerId1',
                  visible: true,
                  label: 'workspace1',
                } as Annotation,
              ],
              user: { id: 'userId1' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [
                {
                  groupType: AnnotationGroupType.polygonWorkspace,
                  layerId: 'layerId1',
                  visible: true,
                  label: 'workspace2',
                } as Annotation,
              ],
              user: { id: 'userId1' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [
                {
                  groupType: AnnotationGroupType.pathway,
                  layerId: 'layerId1',
                  visible: true,
                } as Annotation,
              ],
              user: { id: 'userId1' } as AnnotationGroupUser,
              customDescription: 'pathway1',
            } as AnnotationGroup,
            {
              annotations: [
                {
                  groupType: AnnotationGroupType.pathway,
                  layerId: 'layerId1',
                  visible: true,
                } as Annotation,
              ],
              user: { id: 'userId1' } as AnnotationGroupUser,
              customDescription: 'pathway2',
            } as AnnotationGroup,
            {
              annotations: [
                {
                  groupType: AnnotationGroupType.avoidanceArea,
                  layerId: 'layerId1',
                  visible: true,
                } as Annotation,
              ],
              user: { id: 'userId1' } as AnnotationGroupUser,
              customDescription: 'avoidanceArea1',
            } as AnnotationGroup,
            {
              annotations: [
                {
                  groupType: AnnotationGroupType.avoidanceArea,
                  layerId: 'layerId1',
                  visible: true,
                } as Annotation,
              ],
              user: { id: 'userId1' } as AnnotationGroupUser,
              customDescription: 'avoidanceArea2',
            } as AnnotationGroup,
          ] as AnnotationGroup[],
          pendingAnnotationGroupsById: {},
          drawingId: 'anotherDrawingId',
          filterTakeoffIds: [],
          isEstimatingFilteringEnabled: false,
          baseFilters: {
            users: {
              userId1: { checked: true, isVisible: true },
              userId2: { checked: false, isVisible: true },
              userId3: { checked: true, isVisible: true },
            } as Record<string, { checked: boolean; isVisible: boolean }>,
            layers: {
              layerId1: { checked: true, isVisible: true, name: 'Layer 1' },
              layerId2: { checked: false, isVisible: true, name: 'Layer 2' },
            } as Record<string, { checked: boolean; isVisible: boolean; name: string }>,
            pathways: {
              pathway1: { checked: true, isVisible: true },
              pathway2: { checked: false, isVisible: true },
            },
            avoidanceAreas: {
              avoidanceArea1: { checked: true, isVisible: true },
              avoidanceArea2: { checked: false, isVisible: true },
            },
            workspaces: {
              workspace1: { checked: true, isVisible: true },
              workspace2: { checked: false, isVisible: true },
            },
            isNonTakeoffChecked: true,
            isLinkedChecked: true,
            isUnlinkedChecked: true,
          } as AnnotationFilterState,
        },
      };

      const result = annotationsSelectors.getFilteredAnnotationGroups(state);

      expect(result).toEqual([
        {
          annotations: [{ layerId: 'layerId1', groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
          user: { id: 'userId1' } as AnnotationGroupUser,
        } as AnnotationGroup,
        {
          annotations: [
            {
              layerId: 'layerId1',
              groupType: AnnotationGroupType.lengthTakeoff,
              takeoffId: 'takeoffId',
              visible: true,
            } as Annotation,
          ],
          user: { id: 'userId1' } as AnnotationGroupUser,
        } as AnnotationGroup,
        {
          annotations: [
            {
              layerId: 'layerId1',
              groupType: AnnotationGroupType.lengthTakeoff,
              takeoffId: null,
              visible: true,
            } as Annotation,
          ],
          user: { id: 'userId1' } as AnnotationGroupUser,
        } as AnnotationGroup,
        {
          annotations: [
            {
              groupType: AnnotationGroupType.rectangularWorkspace,
              layerId: 'layerId1',
              visible: true,
              label: 'workspace1',
            } as Annotation,
          ],
          user: { id: 'userId1' } as AnnotationGroupUser,
        } as AnnotationGroup,
        {
          annotations: [
            {
              groupType: AnnotationGroupType.pathway,
              layerId: 'layerId1',
              visible: true,
            } as Annotation,
          ],
          customDescription: 'pathway1',
          user: { id: 'userId1' } as AnnotationGroupUser,
        } as AnnotationGroup,
        {
          annotations: [
            {
              groupType: AnnotationGroupType.avoidanceArea,
              layerId: 'layerId1',
              visible: true,
            } as Annotation,
          ],
          customDescription: 'avoidanceArea1',
          user: { id: 'userId1' } as AnnotationGroupUser,
        } as AnnotationGroup,
      ] as AnnotationGroup[]);
    });

    it('should return the UNKNOWN_USER user and DEFAULT_LAYER annotations', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroups: [
            {
              annotations: [{ layerId: 'layerId1', groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
              user: { id: 'userId1' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [
                {
                  layerId: 'layerId1',
                  groupType: AnnotationGroupType.lengthTakeoff,
                  takeoffId: 'takeoffId',
                  visible: true,
                } as Annotation,
              ],
              user: { id: 'userId1' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [
                {
                  layerId: 'layerId1',
                  groupType: AnnotationGroupType.lengthTakeoff,
                  takeoffId: null,
                  visible: true,
                } as Annotation,
              ],
              user: { id: 'userId1' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [{ layerId: 'layerId2', groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
              user: { id: 'userId2' } as AnnotationGroupUser,
            } as AnnotationGroup,
            {
              annotations: [{ groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
            } as AnnotationGroup,
            {
              annotations: [{ groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
              user: { id: 'userId3' } as AnnotationGroupUser,
            } as AnnotationGroup,
          ] as AnnotationGroup[],
          pendingAnnotationGroupsById: {},
          drawingId: 'anotherDrawingId',
          filterTakeoffIds: [],
          isEstimatingFilteringEnabled: false,
          baseFilters: {
            users: {
              Unknown: { checked: true, isVisible: true },
            } as Record<string, { checked: boolean; isVisible: boolean }>,
            layers: {
              default: { checked: true, isVisible: true },
            } as Record<string, { checked: boolean; isVisible: boolean }>,
            isNonTakeoffChecked: true,
            isLinkedChecked: true,
            isUnlinkedChecked: true,
          } as AnnotationFilterState,
        },
      };

      const result = annotationsSelectors.getFilteredAnnotationGroups(state);

      expect(result).toEqual([
        {
          annotations: [{ groupType: AnnotationGroupType.arrow, visible: true } as Annotation],
        } as AnnotationGroup,
      ] as AnnotationGroup[]);
    });
  });

  describe('getSelectedAnnotationGroups', () => {
    it('should return selected annotation groups', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: ['id-1-0'],
          annotationGroups: [
            {
              id: 'id-1',
              annotations: [
                { id: 'id-1-0', groupId: 'id-1', type: AnnotationType.line, length: 25 },
                { id: 'id-1-1', groupId: 'id-1', type: AnnotationType.line, length: 75 },
              ],
              order: 1,
            } as AnnotationGroup,
            {
              id: 'id-2',
              annotations: [
                { id: 'id-2-0', groupId: 'id-2', type: AnnotationType.line, length: 25 },
                { id: 'id-2-1', groupId: 'id-2', type: AnnotationType.line, length: 75 },
              ],
              order: 2,
            } as AnnotationGroup,
          ],
        },
      };

      const result = annotationsSelectors.getSelectedAnnotationGroups(state);
      expect(result).toEqual([state[ANNOTATIONS_FEATURE_KEY].annotationGroups[0]]);
    });

    it('should return empty array when no selected annotations', () => {
      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectedAnnotationIds: [],
          annotationGroups: <AnnotationGroup[]>[
            {
              id: 'id-1',
              annotations: [
                { id: 'id-1-0', groupId: 'id-1', type: 'line', length: 25 },
                { id: 'id-1-1', groupId: 'id-1', type: 'line', length: 75 },
              ],
            },
            {
              id: 'id-2',
              annotations: [
                { id: 'id-2-0', groupId: 'id-2', type: 'line', length: 25 },
                { id: 'id-2-1', groupId: 'id-2', type: 'line', length: 75 },
              ],
            },
          ],
        },
      };

      const result = annotationsSelectors.getSelectedAnnotationGroups(state);
      expect(result).toEqual([]);
    });
  });
  describe('getSelectionFromExternal', () => {
    it('should return selectionFromExternal value', () => {
      let result = annotationsSelectors.getSelectionFromExternal(state);
      expect(result).toBe(false);

      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          selectionFromExternal: true,
        },
      };

      result = annotationsSelectors.getSelectionFromExternal(state);
      expect(result).toBe(true);
    });
  });

  describe('getPromptDeleteLinkedGroupId', () => {
    it('should return promptDeleteLinkedGroupId value', () => {
      let result = annotationsSelectors.getPromptDeleteLinkedGroupId(state);
      expect(result).toBe('');

      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          promptDeleteLinkedGroupId: 'test-id',
        },
      };

      result = annotationsSelectors.getPromptDeleteLinkedGroupId(state);
      expect(result).toBe('test-id');
    });
  });

  describe('getAnnotationGroupsBeingSaved', () => {
    it('should return annotationGroupsBeingSaved', () => {
      let result = annotationsSelectors.getAnnotationGroupsBeingSaved(state);
      expect(result).toEqual([]);

      const mockGroupsBeingSaved = [
        {
          id: 'group-being-saved-1',
          drawingId: 'test-drawingId',
          estimateId: 'test-estimateId',
          estimateLineItemId: 'test-estimateLineItemId',
          annotations: [{ id: 'a1', groupId: 'group-being-saved-1' }],
          order: 5,
        },
      ] as AnnotationGroup[];

      state = {
        [ANNOTATIONS_FEATURE_KEY]: {
          ...state[ANNOTATIONS_FEATURE_KEY],
          annotationGroupsBeingSaved: mockGroupsBeingSaved,
        },
      };

      result = annotationsSelectors.getAnnotationGroupsBeingSaved(state);

      expect(result).toBe(mockGroupsBeingSaved);
      expect(result.length).toBe(1);
    });
  });
});
