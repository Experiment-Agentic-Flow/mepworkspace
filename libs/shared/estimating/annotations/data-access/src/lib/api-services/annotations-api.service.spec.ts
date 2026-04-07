import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationCommands, AnnotationGroupPersistenceData } from '@hcworkspace/shared/estimating/annotations/api';
import { ActionType, AnnotationGroup, DescriptionByTakeoffIds } from '@hcworkspace/shared/estimating/annotations/model';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Actions } from '@ngrx/effects';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, Subject, of } from 'rxjs';
import * as AnnotationActions from '../+state/annotations.actions';
import { AnnotationsFacade } from '../+state/annotations.facade';
import { AnnotationsApiService } from './annotations-api.service';
import { Store } from '@ngrx/store';

describe('AnnotationsApiService', () => {
  let annotationsFacade: AnnotationsFacade;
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
      get selectedAnnotationGroups() {
        return signal([]);
      },
      pendingAnnotationGroupsById$: of({
        'group-id-1': { id: 'group-id-1' } as AnnotationGroup,
        'group-id-2': { id: 'group-id-2' } as AnnotationGroup,
      }),
    });
    spyOnAllFunctions(annotationsFacade);

    actions$ = new Subject();

    TestBed.configureTestingModule({
      providers: [
        AnnotationsApiService,
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: Actions, useValue: actions$ },
        provideMockStore(),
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
      jest.spyOn(annotationsFacade, 'filteredAnnotationGroups$', 'get').mockReturnValue(of(annotationsGroups));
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
      const updateCurrentAdderOrElevationValueSpy = jest.spyOn(annotationsFacade, 'updateCurrentAdderOrElevationValue');

      api.updateCurrentAdderOrElevationValue(12345);

      expect(updateCurrentAdderOrElevationValueSpy).toHaveBeenCalledWith(12345);
    });
  });

  describe('updateFilterTakeoffIds', () => {
    it('should update the filter takeoff ids', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const updateFilterTakeoffIdsSpy = jest.spyOn(annotationsFacade, 'updateFilterTakeoffIds');

      api.updateFilterTakeoffIds(['takeoff-id-1', 'takeoff-id-2']);

      expect(updateFilterTakeoffIdsSpy).toHaveBeenCalledWith(['takeoff-id-1', 'takeoff-id-2']);
    });
  });

  describe('deleteAnnotationGroupById', () => {
    it('should delete the annotation group by id', () => {
      const groupId = 'group-id';
      const api = TestBed.inject(AnnotationsApiService);
      const deleteAnnotationGroupByIdSpy = jest.spyOn(annotationsFacade, 'deleteAnnotationGroupById');

      api.deleteAnnotationGroupById(groupId);

      expect(deleteAnnotationGroupByIdSpy).toHaveBeenCalledWith(groupId);
    });
  });

  describe('setOrderAndSaveAnnotationGroups', () => {
    it('should set the order and save the annotation groups', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const setOrderAndSaveAnnotationGroupsSpy = jest.spyOn(annotationsFacade, 'setOrderAndSaveAnnotationGroups');

      api.setOrderAndSaveAnnotationGroups(['123', '456'], 'back');

      expect(setOrderAndSaveAnnotationGroupsSpy).toHaveBeenCalledWith(['123', '456'], 'back');
    });
  });
  describe('resetCurrentAnnotationGroup', () => {
    it('should reset the current annotation', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const resetCurrentAnnotationGroupSpy = jest.spyOn(annotationsFacade, 'resetCurrentAnnotationGroup');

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
      const annotationGroupPersistenceData: AnnotationGroupPersistenceData = {
        groupsToSave: [annotationGroup],
        groupIdsToDelete: [],
        annotationsToDeleteInfo: [],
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
      const loadAnnotationsForDrawingSpy = jest.spyOn(annotationsFacade, 'loadAnnotationsForDrawing');

      api.loadAnnotationsForDrawing('123');

      expect(loadAnnotationsForDrawingSpy).toHaveBeenCalledWith('123');
    });
  });

  describe('reloadAnnotationGroups', () => {
    it('should dispatch the reloadAnnotationGroups action', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const dispatchSpy = jest.spyOn(TestBed.inject(Store), 'dispatch');

      api.reloadAnnotationGroups();

      expect(dispatchSpy).toHaveBeenCalledWith(AnnotationCommands.reloadAnnotationGroups());
    });
  });

  describe('updateAnnotationsScale', () => {
    it('should call updateAnnotationsScale on the annotationsFacade', () => {
      const api = TestBed.inject(AnnotationsApiService);
      jest.spyOn(annotationsFacade, 'updateAnnotationsScale');

      api.updateAnnotationsScale('123', 1.234);

      expect(annotationsFacade.updateAnnotationsScale).toHaveBeenCalledWith('123', 1.234);
    });
  });

  describe('scheduleAnnotationGroupUpdate', () => {
    it('should schedule annotation group update', () => {
      const update = () => {};

      TestBed.inject(AnnotationsApiService).scheduleAnnotationGroupUpdate('test-group-id', update);

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith('test-group-id', update);
    });
  });

  describe('scheduleAnnotationGroupsUpdate', () => {
    it('should schedule annotation groups update', () => {
      const groups = [{ id: 'test-group-id' }] as AnnotationGroup[];
      const update = () => {};

      TestBed.inject(AnnotationsApiService).scheduleAnnotationGroupsUpdate(groups, update);

      expect(annotationsFacade.scheduleAnnotationGroupsUpdate).toHaveBeenCalledWith(groups, update);
    });
  });

  describe('handleGroupPersistence', () => {
    it('should handle the persistence state of a group of annotations', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const handleGroupPersistenceSpy = jest.spyOn(annotationsFacade, 'handleGroupPersistence');

      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData: AnnotationGroupPersistenceData = {
        groupsToSave: [annotationGroup],
        groupIdsToDelete: [],
        annotationsToDeleteInfo: [],
        actionType: ActionType.merge,
      };

      api.handleGroupPersistence(annotationGroupPersistenceData);

      expect(handleGroupPersistenceSpy).toHaveBeenCalledWith(annotationGroupPersistenceData);
    });
  });

  describe('persistGroups', () => {
    it('should finalize the persistence a group of annotations', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const persistGroupsSpy = jest.spyOn(annotationsFacade, 'persistGroups');

      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData: AnnotationGroupPersistenceData = {
        groupsToSave: [annotationGroup],
        groupIdsToDelete: [],
        annotationsToDeleteInfo: [],
        actionType: ActionType.merge,
      };

      api.persistGroups(annotationGroupPersistenceData);

      expect(persistGroupsSpy).toHaveBeenCalledWith(annotationGroupPersistenceData);
    });
  });

  describe('handleDeletion', () => {
    it('should pass along groups to be deleted', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const handleDeletionSpy = jest.spyOn(annotationsFacade, 'handleGroupDeletion');

      const groupId = '123';

      api.handleGroupDeletion(groupId);

      expect(handleDeletionSpy).toHaveBeenCalledWith(groupId);
    });
  });

  describe('currentAnnotation$', () => {
    it('should return currentAnnotation$ from annotationsFacade', () => {
      jest.spyOn(annotationsFacade, 'currentAnnotation$', 'get').mockReturnValue(of({ id: '123' } as AnnotationGroup));

      const api = TestBed.inject(AnnotationsApiService);
      let emits;

      api.currentAnnotation$.subscribe((value) => (emits = value));

      expect(emits).toBeDefined();
      expect(emits).toEqual({ id: '123' });
    });
  });

  describe('selectedAnnotationGroups$', () => {
    it('should return selectedAnnotationGroups$ from annotationsFacade', () => {
      jest
        .spyOn(annotationsFacade, 'selectedAnnotationGroups$', 'get')
        .mockReturnValue(of([{ id: '123' } as AnnotationGroup]));

      const api = TestBed.inject(AnnotationsApiService);
      let emits: AnnotationGroup[];

      api.selectedAnnotationGroups$.subscribe((value) => (emits = value));

      expect(emits).toBeDefined();
      expect(emits).toEqual([{ id: '123' }]);
    });
  });

  describe('selectedAnnotationGroups', () => {
    it('should return selectedAnnotationGroups from annotationsFacade', () => {
      jest
        .spyOn(annotationsFacade, 'selectedAnnotationGroups')
        .mockImplementation(signal([{ id: '123' } as AnnotationGroup]));

      const api = TestBed.inject(AnnotationsApiService);

      expect(api.selectedAnnotationGroups()).toBeDefined();
      expect(api.selectedAnnotationGroups()).toEqual([{ id: '123' }]);
    });
  });

  describe('clearSelectedAnnotations', () => {
    it('should clear the selected annotations', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const clearSelectedAnnotationsSpy = jest.spyOn(annotationsFacade, 'clearSelectedAnnotations');

      api.clearSelectedAnnotations();

      expect(clearSelectedAnnotationsSpy).toHaveBeenCalled();
    });
  });

  describe('setSelectedAnnotations', () => {
    it('should set the selected annotations', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const setSelectedAnnotationsSpy = jest.spyOn(annotationsFacade, 'setSelectedAnnotations');
      const annotationIds = ['id-1', 'id-2'];

      api.setSelectedAnnotations(annotationIds, true);

      expect(setSelectedAnnotationsSpy).toHaveBeenCalledWith(annotationIds, true);
    });
  });

  describe('toggleAnnotationDetailsPanel', () => {
    it('should toggle the annotation details panel', () => {
      const api = TestBed.inject(AnnotationsApiService);
      jest.spyOn(annotationsFacade, 'toggleAnnotationDetailsPanel');

      api.toggleAnnotationDetailsPanel();

      expect(annotationsFacade.toggleAnnotationDetailsPanel).toHaveBeenCalled();
    });
  });

  describe('setCurrentAnnotationGroup()', () => {
    it('should set the current annotation group', () => {
      const api = TestBed.inject(AnnotationsApiService);
      const setCurrentAnnotationGroupSpy = jest.spyOn(annotationsFacade, 'setCurrentAnnotationGroup');
      const annotationGroup = { id: '123' } as AnnotationGroup;

      api.setCurrentAnnotationGroup(annotationGroup);

      expect(setCurrentAnnotationGroupSpy).toHaveBeenCalledWith(annotationGroup);
    });
  });

  describe('updateAnnotationsScale', () => {
    it('should update the annotation scale', () => {
      const annotationsApi = TestBed.inject(AnnotationsApiService);
      const updateAnnotationsScaleSpy = jest.spyOn(annotationsFacade, 'updateAnnotationsScale');
      const drawingId = 'id-1';
      const scaleMultiplier = 2;

      annotationsApi.updateAnnotationsScale(drawingId, scaleMultiplier);

      expect(updateAnnotationsScaleSpy).toHaveBeenCalledWith(drawingId, scaleMultiplier);
    });
  });

  describe('updateLinkedViewAnnotation', () => {
    it('should update the linked view annotation', () => {
      const annotationsApi = TestBed.inject(AnnotationsApiService);
      const updateLinkedViewAnnotationSpy = jest.spyOn(annotationsFacade, 'updateLinkedViewAnnotation');
      const annotationGroup = { id: '123' } as AnnotationGroup;
      const viewport = { a: 1, b: 0, c: 0, d: 1, tx: 2, ty: 3 } as TransformMatrix;

      annotationsApi.updateLinkedViewAnnotation(annotationGroup, viewport);

      expect(updateLinkedViewAnnotationSpy).toHaveBeenCalledWith(annotationGroup, viewport);
    });
  });

  describe('setPendingAnnotationGroups', () => {
    it('should call setPendingAnnotationGroup on the facade for each annotation group', () => {
      const annotationsApi = TestBed.inject(AnnotationsApiService);
      const setPendingAnnotationGroupSpy = jest.spyOn(annotationsFacade, 'setPendingAnnotationGroup');

      const annotationGroups = [
        { id: 'group1', drawingId: 'drawing1', annotations: [] } as AnnotationGroup,
        { id: 'group2', drawingId: 'drawing1', annotations: [] } as AnnotationGroup,
        { id: 'group3', drawingId: 'drawing2', annotations: [] } as AnnotationGroup,
      ];

      annotationsApi.setPendingAnnotationGroups(annotationGroups);

      expect(setPendingAnnotationGroupSpy).toHaveBeenCalledTimes(3);
      expect(setPendingAnnotationGroupSpy).toHaveBeenCalledWith(annotationGroups[0]);
      expect(setPendingAnnotationGroupSpy).toHaveBeenCalledWith(annotationGroups[1]);
      expect(setPendingAnnotationGroupSpy).toHaveBeenCalledWith(annotationGroups[2]);
    });
  });

  describe('commitPendingAnnotationGroupById', () => {
    it('should call commitPendingAnnotationGroupById on the facade with the group id', () => {
      TestBed.inject(AnnotationsApiService).commitPendingAnnotationGroupById('groupId');

      expect(annotationsFacade.commitPendingAnnotationGroupById).toHaveBeenCalledWith('groupId');
    });
  });

  describe('discardPendingAnnotationGroups', () => {
    it('should call discardPendingAnnotationGroup on the facade for each group ID', () => {
      const annotationsApi = TestBed.inject(AnnotationsApiService);
      const discardPendingAnnotationGroupSpy = jest.spyOn(annotationsFacade, 'discardPendingAnnotationGroup');

      const groupIds = ['group-id-1', 'group-id-2', 'group-id-3'];

      annotationsApi.discardPendingAnnotationGroups(groupIds);

      expect(discardPendingAnnotationGroupSpy).toHaveBeenCalledTimes(3);
      expect(discardPendingAnnotationGroupSpy).toHaveBeenCalledWith('group-id-1');
      expect(discardPendingAnnotationGroupSpy).toHaveBeenCalledWith('group-id-2');
      expect(discardPendingAnnotationGroupSpy).toHaveBeenCalledWith('group-id-3');
    });

    it('should handle empty array of group IDs', () => {
      const annotationsApi = TestBed.inject(AnnotationsApiService);
      const discardPendingAnnotationGroupSpy = jest.spyOn(annotationsFacade, 'discardPendingAnnotationGroup');

      annotationsApi.discardPendingAnnotationGroups([]);

      expect(discardPendingAnnotationGroupSpy).not.toHaveBeenCalled();
    });
  });

  describe('commitPendingAnnotationGroupsByMultiPageId', () => {
    it('should commit pending annotation groups by multi page id', () => {
      const annotationsApi = TestBed.inject(AnnotationsApiService);
      const commitPendingAnnotationGroupsByMultiPageIdSpy = jest.spyOn(
        annotationsFacade,
        'commitPendingAnnotationGroupsByMultiPageId'
      );
      const multiPageId = 'multi-page-id';

      annotationsApi.commitPendingAnnotationGroupsByMultiPageId(multiPageId);

      expect(commitPendingAnnotationGroupsByMultiPageIdSpy).toHaveBeenCalledWith(multiPageId);
    });
  });

  describe('discardPendingAnnotationGroupsByMultiPageId', () => {
    it('should discard pending annotation groups by multi page id', () => {
      const annotationsApi = TestBed.inject(AnnotationsApiService);
      const discardPendingAnnotationGroupsByMultiPageIdSpy = jest.spyOn(
        annotationsFacade,
        'discardPendingAnnotationGroupsByMultiPageId'
      );
      const multiPageId = 'multi-page-id';

      annotationsApi.discardPendingAnnotationGroupsByMultiPageId(multiPageId);

      expect(discardPendingAnnotationGroupsByMultiPageIdSpy).toHaveBeenCalledWith(multiPageId);
    });
  });

  describe('discardAnnotationGroupsBeingSaved', () => {
    it('should delegate to the facade', () => {
      const annotationsApi = TestBed.inject(AnnotationsApiService);
      const discardSpy = jest.spyOn(annotationsFacade, 'discardAnnotationGroupsBeingSaved');

      annotationsApi.discardAnnotationGroupsBeingSaved();

      expect(discardSpy).toHaveBeenCalled();
    });
  });

  describe('linkAnnotationGroup', () => {
    it('should link the annotation group based on group id and takeoff id', () => {
      jest.spyOn(annotationsFacade, 'linkAnnotationGroup').mockImplementation();

      TestBed.inject(AnnotationsApiService).linkAnnotationGroup('annotation-group-id', 'takeoff-id');

      expect(annotationsFacade.linkAnnotationGroup).toHaveBeenCalledWith('annotation-group-id', 'takeoff-id');
    });
  });

   describe('updateDescriptionsByTakeoffIds', () => {
    it('should update the annotation description by takeoff id', () => {
      jest.spyOn(annotationsFacade, 'updateDescriptionsByTakeoffIds').mockImplementation();
      const descriptionByTakeoffIds: DescriptionByTakeoffIds[] = [{
        takeoffIds: ['takeoff-id-1', 'takeoff-id-2'],
        description: 'New Description',
      }]

      TestBed.inject(AnnotationsApiService).updateDescriptionsByTakeoffIds(descriptionByTakeoffIds);

      expect(annotationsFacade.updateDescriptionsByTakeoffIds).toHaveBeenCalledWith(descriptionByTakeoffIds);
    });
  });
});
