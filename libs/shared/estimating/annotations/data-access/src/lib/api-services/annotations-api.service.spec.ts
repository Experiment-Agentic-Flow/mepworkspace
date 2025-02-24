import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActionType,
  Annotation,
  AnnotationFilterState,
  AnnotationGroup,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Actions } from '@ngrx/effects';
import { MockService } from 'ng-mocks';
import { EMPTY, Subject, of } from 'rxjs';
import * as AnnotationActions from '../+state/annotations.actions';
import { AnnotationsFacade } from '../+state/annotations.facade';
import { AnnotationsService } from '../services/annotations.service';
import { AnnotationsApiService } from './annotations-api.service';

describe('AnnotationsApiService', () => {
  let annotationsFacade: AnnotationsFacade;
  let annotationsService: AnnotationsService;
  let actions$: Subject<any>;

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade, {
      annotationQtyOrLinkChanged$: of({ changedAnnotationGroupIds: ['123'] }),
      annotationGroups$: of(<any>[{ id: '123' }, { id: '456' }]),
      filterableAnnotationGroups$: EMPTY,
      get filteredAnnotationGroups$() {
        return EMPTY;
      },
      currentAdderOrElevationValue$: of(12345),
      currentAdderOrElevationValue: signal(12345),
      get currentAnnotation$() {
        return of(undefined);
      },
      get selectedAnnotationGroups$() {
        return of([]);
      },
    });

    actions$ = new Subject();

    annotationsService = MockService(AnnotationsService);
    spyOnAllFunctions(annotationsService);

    TestBed.configureTestingModule({
      providers: [
        AnnotationsApiService,
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AnnotationsService, useValue: annotationsService },
        { provide: Actions, useValue: actions$ },
      ],
    });
  });

  describe('annotationQtyOrLinkChanged$', () => {
    it('should return the annotations groups that are saved and quantities or linked/unlinked changed status', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const emits = [];

      api.annotationQtyOrLinkChanged$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual({ changedAnnotationGroupIds: ['123'] });
    });
  });

  describe('annotationGroups$', () => {
    it('should return the annotations groups for the current drawing', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const emits = [];

      api.annotationGroups$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual([{ id: '123' }, { id: '456' }]);
    });
  });

  describe('filterableAnnotationGroups$', () => {
    it('should return the annotations groups for the current sub job', () => {
      const annotationsGroups = [
        { id: 'sub-job-annotation-group-id-1' } as AnnotationGroup,
        { id: 'sub-job-annotation-group-id-2' } as AnnotationGroup,
      ];
      annotationsFacade.filterableAnnotationGroups$ = of(annotationsGroups);
      const api = TestBed.inject(AnnotationsApiService);
      const emits = [];

      api.filterableAnnotationGroups$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(annotationsGroups);
    });
  });

  describe('filteredAnnotationGroups$', () => {
    it('should return the annotations groups by filters and sub job or non takeoffs', () => {
      const annotationsGroups = [
        { id: 'sub-job-annotation-group-id-1' } as AnnotationGroup,
        { id: 'sub-job-annotation-group-id-2' } as AnnotationGroup,
      ];
      spyOnProperty(annotationsFacade, 'filteredAnnotationGroups$', 'get').and.returnValue(of(annotationsGroups));
      const api = TestBed.inject(AnnotationsApiService);
      const emits = [];

      api.filteredAnnotationGroups$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(annotationsGroups);
    });
  });

  describe('currentAdderOrElevationValue$', () => {
    it('should return the current Adder Or Elevation Value', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const emits = [];

      api.currentAdderOrElevationValue$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(12345);
    });
  });

  describe('currentAdderOrElevationValue', () => {
    it('should return the current Adder Or Elevation Value', () => {
      const api = TestBed.inject(AnnotationsApiService);

      expect(api.currentAdderOrElevationValue()).toEqual(12345);
    });
  });

  describe('updateCurrentAdderOrElevationValue', () => {
    it('should update the current Adder Or Elevation Value', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const updateCurrentAdderOrElevationValueSpy = spyOn(annotationsFacade, 'updateCurrentAdderOrElevationValue');

      api.updateCurrentAdderOrElevationValue(12345);

      expect(updateCurrentAdderOrElevationValueSpy).toHaveBeenCalledWith(12345);
    });
  });

  describe('updateFilterTakeoffIds', () => {
    it('should update the filter takeoff ids', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const updateFilterTakeoffIdsSpy = spyOn(annotationsFacade, 'updateFilterTakeoffIds');

      api.updateFilterTakeoffIds(['takeoff-id-1', 'takeoff-id-2']);

      expect(updateFilterTakeoffIdsSpy).toHaveBeenCalledWith(['takeoff-id-1', 'takeoff-id-2']);
    });
  });

  describe('updateAnnotationBaseFilters', () => {
    it('should update the annotation base filters', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const updateAnnotationBaseFiltersSpy = spyOn(annotationsFacade, 'updateAnnotationBaseFilters');
      const baseFilters = {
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
      } as AnnotationFilterState;

      api.updateAnnotationBaseFilters(baseFilters);

      expect(updateAnnotationBaseFiltersSpy).toHaveBeenCalledWith(baseFilters);
    });
  });

  describe('deleteAnnotationGroupById', () => {
    it('should delete the annotation group by id', () => {
      const groupId = 'group-id';
      const api = TestBed.inject(AnnotationsApiService);
      const deleteAnnotationGroupByIdSpy = spyOn(annotationsFacade, 'deleteAnnotationGroupById');

      api.deleteAnnotationGroupById(groupId);

      expect(deleteAnnotationGroupByIdSpy).toHaveBeenCalledWith(groupId);
    });
  });

  describe('setOrderAndSaveAnnotationGroups', () => {
    it('should set the order and save the annotation groups', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const setOrderAndSaveAnnotationGroupsSpy = spyOn(annotationsFacade, 'setOrderAndSaveAnnotationGroups');

      api.setOrderAndSaveAnnotationGroups(['123', '456'], 'back');

      expect(setOrderAndSaveAnnotationGroupsSpy).toHaveBeenCalledWith(['123', '456'], 'back');
    });
  });
  describe('resetCurrentAnnotationGroup', () => {
    it('should reset the current annotation', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const resetCurrentAnnotationGroupSpy = spyOn(annotationsFacade, 'resetCurrentAnnotationGroup');

      api.resetCurrentAnnotationGroup();

      expect(resetCurrentAnnotationGroupSpy).toHaveBeenCalled();
    });
  });

  describe('linkedAnnotationGroupsPersistenceRequiresHandling$', () => {
    it('should return the annotation group when a linked group is deleted', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const emits = [];

      api.linkedAnnotationGroupsPersistenceRequiresHandling$.subscribe((value) => emits.push(value));

      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToCreate: [annotationGroup],
        groupsToUpdate: [],
        groupIdsToDelete: [],
        takeoffIdsToDelete: [],
        actionType: ActionType.merge,
      };
      actions$.next(
        AnnotationActions.linkedAnnotationGroupsPersistenceRequiresHandling(annotationGroupPersistenceData)
      );

      expect(emits[0]).toEqual(annotationGroupPersistenceData);
    });
  });

  describe('linkedAnnotationGroupsDeletionRequiresHandling$', () => {
    it('should return the linked annotation persistence groups that require handling', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const emits = [];

      api.linkedAnnotationGroupsDeletionRequiresHandling$.subscribe((value) => emits.push(value));

      const annotationGroup: AnnotationGroup = {
        id: '123',
        ...({ drawingId: 'testDrawingId', estimateId: 'testEstimateId' } as AnnotationGroup),
      };
      actions$.next(AnnotationActions.linkedAnnotationGroupsDeletionRequiresHandling(annotationGroup));

      expect(emits[0]).toEqual(annotationGroup);
    });
  });

  describe('loadAnnotationsForDrawing', () => {
    it('should load annotations for a given drawingId', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const loadAnnotationsForDrawingSpy = spyOn(annotationsFacade, 'loadAnnotationsForDrawing');

      api.loadAnnotationsForDrawing('123');

      expect(loadAnnotationsForDrawingSpy).toHaveBeenCalledWith('123');
    });
  });

  describe('handleGroupPersistence', () => {
    it('should handle the persistence state of a group of annotations', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const handleGroupPersistenceSpy = spyOn(annotationsFacade, 'handleGroupPersistence');

      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToCreate: [annotationGroup],
        groupsToUpdate: [],
        groupIdsToDelete: [],
        takeoffIdsToDelete: [],
        actionType: ActionType.merge,
      };

      api.handleGroupPersistence(annotationGroupPersistenceData);

      expect(handleGroupPersistenceSpy).toHaveBeenCalledWith(annotationGroupPersistenceData);
    });
  });

  describe('persistGroups', () => {
    it('should finalize the persistence a group of annotations', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const persistGroupsSpy = spyOn(annotationsFacade, 'persistGroups');

      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToCreate: [annotationGroup],
        groupsToUpdate: [],
        groupIdsToDelete: [],
        takeoffIdsToDelete: [],
        actionType: ActionType.merge,
      };

      api.persistGroups(annotationGroupPersistenceData);

      expect(persistGroupsSpy).toHaveBeenCalledWith(annotationGroupPersistenceData);
    });
  });

  describe('handleDeletion', () => {
    it('should pass along groups to be deleted', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const handleDeletionSpy = spyOn(annotationsFacade, 'handleGroupDeletion');

      const groupId = '123';

      api.handleGroupDeletion(groupId);

      expect(handleDeletionSpy).toHaveBeenCalledWith(groupId);
    });
  });

  describe('cannotDeleteMultiDrawingLink', () => {
    it('should call the facade to handle the deletion of a multi-drawing link', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const cannotDeleteMultiDrawingLinkSpy = spyOn(annotationsFacade, 'cannotDeleteMultiDrawingLink');

      api.cannotDeleteMultiDrawingLink();

      expect(cannotDeleteMultiDrawingLinkSpy).toHaveBeenCalled();
    });
  });

  describe('currentAnnotation$', () => {
    it('should return currentAnnotation$ from annotationsFacade', () => {
      spyOnProperty(annotationsFacade, 'currentAnnotation$', 'get').and.returnValue(
        of({ id: '123' } as AnnotationGroup)
      );

      const api = TestBed.inject(AnnotationsApiService);
      let emits;

      api.currentAnnotation$.subscribe((value) => (emits = value));

      expect(emits).toBeDefined();
      expect(emits).toEqual({ id: '123' });
    });
  });

  describe('selectedAnnotationGroups$', () => {
    it('should return selectedAnnotationGroups$ from annotationsFacade', () => {
      spyOnProperty(annotationsFacade, 'selectedAnnotationGroups$', 'get').and.returnValue(
        of([{ id: '123' } as AnnotationGroup])
      );

      const api = TestBed.inject(AnnotationsApiService);
      let emits;

      api.selectedAnnotationGroups$.subscribe((value) => (emits = value));

      expect(emits).toBeDefined();
      expect(emits).toEqual([{ id: '123' }]);
    });
  });

  describe('getDrawingIdsByTakeoffIds', () => {
    it('should get drawing ids by takeoff ids', async () => {
      const annotationsApi = TestBed.inject(AnnotationsApiService);
      (annotationsService.getDrawingIdsByTakeoffIds as jasmine.Spy).and.resolveTo(['drawing-id-1', 'drawing-id-2']);

      const drawingIds = await annotationsApi.getDrawingIdsByTakeoffIds(['takeoff-id-1', 'takeoff-id-2']);

      expect(drawingIds).toEqual(['drawing-id-1', 'drawing-id-2']);
      expect(annotationsService.getDrawingIdsByTakeoffIds).toHaveBeenCalledOnceWith(['takeoff-id-1', 'takeoff-id-2']);
    });
  });

  describe('clearSelectedAnnotations', () => {
    it('should clear the selected annotations', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const clearSelectedAnnotationsSpy = spyOn(annotationsFacade, 'clearSelectedAnnotations');

      api.clearSelectedAnnotations();

      expect(clearSelectedAnnotationsSpy).toHaveBeenCalled();
    });
  });

  describe('setSelectedAnnotations', () => {
    it('should set the selected annotations', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const setSelectedAnnotationsSpy = spyOn(annotationsFacade, 'setSelectedAnnotations');
      const annotationIds = ['id-1', 'id-2'];

      api.setSelectedAnnotations(annotationIds, true);

      expect(setSelectedAnnotationsSpy).toHaveBeenCalledWith(annotationIds, true);
    });
  });

  describe('setCurrentAnnotationGroup()', () => {
    it('should set the current annotation group', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const setCurrentAnnotationGroupSpy = spyOn(annotationsFacade, 'setCurrentAnnotationGroup');
      const annotationGroup = { id: '123' } as AnnotationGroup;

      api.setCurrentAnnotationGroup(annotationGroup);

      expect(setCurrentAnnotationGroupSpy).toHaveBeenCalledWith(annotationGroup);
    });
  });
});
