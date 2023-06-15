import { TestBed } from '@angular/core/testing';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationBaseFilter,
  AnnotationFilterState,
  AnnotationGroup,
  TakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { AnnotationFiltersService } from './annotation-filters.service';

describe('AnnotationFiltersService', () => {
  let annotationFiltersService: AnnotationFiltersService;
  let annotationObjectInfo: AnnotationObjectInfo;
  let stateService: StateService;
  let annotationsFacade: AnnotationsFacade;

  beforeEach(() => {
    stateService = MockService(StateService);
    stateService.enableUnlinkedFeature$ = new Subject<boolean>();
    spyOnAllFunctions(stateService);

    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);
    annotationsFacade.isEstimatingFilteringEnabled$ = new Subject<boolean>();

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        { provide: AnnotationObjectInfo, useFactory: () => annotationObjectInfo },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateService },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
      ],
    });
    annotationObjectInfo = MockService(AnnotationObjectInfo);
    annotationFiltersService = TestBed.inject(AnnotationFiltersService);
  });

  it('should be created', () => {
    expect(annotationFiltersService).toBeTruthy();
  });

  describe('appendTakeoffIdsToFilter()', () => {
    [null, undefined, []].forEach((takeoffIds) => {
      it(`should not add takeoffIds = ${JSON.stringify(takeoffIds)} in the filterTakeoffIds collection`, () => {
        annotationFiltersService.appendTakeoffIdsToFilter(takeoffIds);

        expect(annotationFiltersService.getFilterTakeoffIds()).toEqual(null);
      });
    });

    it(`should append a new takeoffId to the filterTakeoffIds collection`, function () {
      annotationFiltersService.setOrClearFilterTakeoffIds(['takeoffId_1']);
      annotationFiltersService.appendTakeoffIdsToFilter(['takeoffId_2']);

      expect(annotationFiltersService.getFilterTakeoffIds()).toEqual(['takeoffId_1', 'takeoffId_2']);
    });

    it(`should add unique takeoffIds in the filterTakeoffIds collection`, () => {
      annotationFiltersService.setOrClearFilterTakeoffIds(['takeoffId_1']);
      annotationFiltersService.appendTakeoffIdsToFilter(['takeoffId_2', 'takeoffId_2']);

      expect(annotationFiltersService.getFilterTakeoffIds()).toEqual(['takeoffId_1', 'takeoffId_2']);
    });

    [null, undefined, []].forEach((takeoffIds) => {
      it(`should not add takeoffIds filter if actual filter is = '${JSON.stringify(takeoffIds)}'`, () => {
        spyOn(annotationFiltersService, 'getFilterTakeoffIds').and.returnValue(takeoffIds);

        annotationFiltersService.appendTakeoffIdsToFilter(['takeoffId_1']);

        expect((annotationFiltersService as any).filterTakeoffIds).toEqual(null);
      });
    });
  });

  describe('setOrClearFilterTakeoffIds()', () => {
    it('should set filters if takeoffIds is GUID EMPTY', () => {
      const takeoffIds = [Guid.EMPTY];

      expect(annotationFiltersService.setOrClearFilterTakeoffIds(takeoffIds));
      expect(annotationFiltersService.getFilterTakeoffIds()).toEqual(takeoffIds);
    });

    [null, undefined].forEach((takeoffIds) => {
      it(`should clear the annotations filter for takeoffIds = '${takeoffIds}'`, () => {
        expect(annotationFiltersService.setOrClearFilterTakeoffIds(takeoffIds));
        expect(annotationFiltersService.getFilterTakeoffIds()).toEqual(null);
      });
    });

    it('should disable base filters when receive takeoffs', (done) => {
      let takeoffIds = ['test1', 'test2'];
      annotationFiltersService.setOrClearFilterTakeoffIds(takeoffIds);

      annotationFiltersService.baseFilters$.pipe(take(1)).subscribe((item) => {
        expect(item.isDisabled).toEqual(true);
        done();
      });
    });

    it('should enable base filters when receive takeoffs', (done) => {
      const annotationFilterState: AnnotationFilterState = new AnnotationFilterState();
      annotationFilterState.isDisabled = true;

      annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
      annotationFiltersService.setOrClearFilterTakeoffIds([]);

      annotationFiltersService.baseFilters$.pipe(take(1)).subscribe((item) => {
        expect(item.isDisabled).toEqual(false);
        done();
      });
    });
  });

  describe('clearFilterTakeoffIds()', () => {
    it('should clear the takeoffIds filter', () => {
      const takeoffIds = ['takeoffId1'];
      annotationFiltersService.setFilterTakeoffIds(takeoffIds);
      expect(annotationFiltersService.getFilterTakeoffIds()).toEqual(takeoffIds);

      annotationFiltersService.clearFilterTakeoffIds();
      expect(annotationFiltersService.getFilterTakeoffIds()).toEqual(null);
    });
  });

  describe('setFilterTakeoffIds()', () => {
    it('should set the takeoffIds filter', () => {
      expect(annotationFiltersService.getFilterTakeoffIds()).toEqual(null);

      const takeoffIds = ['takeoffId1'];
      annotationFiltersService.setFilterTakeoffIds(takeoffIds);
      expect(annotationFiltersService.getFilterTakeoffIds()).toEqual(takeoffIds);
    });
  });

  describe('updateAnnotationFilterCategories', () => {
    describe('users', () => {
      let annotationGroups;
      beforeEach(() => {
        annotationGroups = [
          { id: '1', user: { id: 'a1', name: 'Stan' }, annotations: [{ hidden: false }] },
          { id: '2', user: { id: 'a1', name: 'Stan' }, annotations: [{ hidden: false }] },
          { id: '3', user: { id: 'b2', name: 'Cartman' }, annotations: [{ hidden: false }] },
          { id: '4', user: { id: 'b2', name: 'Cartman' }, annotations: [{ hidden: false }] },
          { id: '5', annotations: [{ hidden: false }] },
          { id: '6', annotations: [{ hidden: true }] },
          { id: '7', user: { id: 'b2', name: 'Cartman' }, annotations: [{ hidden: true }] },
          { id: '8', user: { id: 'c1', name: 'Test_User' }, annotations: [{ hidden: true }] },
        ] as AnnotationGroup[];
      });

      it('should use the current list of annotation groups to populate the list of annotation users', (done) => {
        const expectedUsers: AnnotationBaseFilter[] = [
          { id: 'a1', name: 'Stan', isChecked: true },
          { id: 'b2', name: 'Cartman', isChecked: true },
          { id: 'Unknown', name: '', isChecked: true },
        ];

        const expectedAnnotationFilterState: AnnotationFilterState = new AnnotationFilterState();
        expectedAnnotationFilterState.users = expectedUsers;

        annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, null, false);

        annotationFiltersService.baseFilters$.subscribe((item) => {
          expect(item).toEqual(expectedAnnotationFilterState);
          done();
        });
      });

      it('should update the annotation filter state users with new users enabled, but preserve any existing state values when is called without reset', (done) => {
        const annotationFilterState: AnnotationFilterState = new AnnotationFilterState();
        const users: AnnotationBaseFilter[] = [{ id: 'b2', name: 'Cartman', isChecked: false }];
        annotationFilterState.users = users;
        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, null, false);

        const expectedUsers: AnnotationBaseFilter[] = [
          { id: 'a1', name: 'Stan', isChecked: true },
          { id: 'b2', name: 'Cartman', isChecked: false },
          { id: 'Unknown', name: '', isChecked: true },
        ];

        annotationFiltersService.baseFilters$.subscribe((item) => {
          expect(item.users).toEqual(expectedUsers);
          done();
        });
      });

      it('should update the annotation filter state users with new users enabled and set default for any existing state values when is called with reset', (done) => {
        const annotationFilterState: AnnotationFilterState = new AnnotationFilterState();
        const users: AnnotationBaseFilter[] = [{ id: 'b2', name: 'Cartman', isChecked: false }];
        annotationFilterState.users = users;
        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, null, true);

        const expectedUsers: AnnotationBaseFilter[] = [
          { id: 'a1', name: 'Stan', isChecked: true },
          { id: 'b2', name: 'Cartman', isChecked: true },
          { id: 'Unknown', name: '', isChecked: true },
        ];

        annotationFiltersService.baseFilters$.subscribe((item) => {
          expect(item.users).toEqual(expectedUsers);
          done();
        });
      });

      it('should remove users from previous filter state if new annotations are from other users', (done) => {
        const annotationFilterState: AnnotationFilterState = new AnnotationFilterState();
        const users: AnnotationBaseFilter[] = [{ id: 'c3', name: '_ToRemove_', isChecked: false }];
        annotationFilterState.users = users;
        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, null, false);

        const expectedUsers: AnnotationBaseFilter[] = [
          { id: 'a1', name: 'Stan', isChecked: true },
          { id: 'b2', name: 'Cartman', isChecked: true },
          { id: 'Unknown', name: '', isChecked: true },
        ];

        annotationFiltersService.baseFilters$.subscribe((item) => {
          expect(item.users).toEqual(expectedUsers);
          done();
        });
      });
    });

    describe('layers', () => {
      let annotationGroups;
      let layers;
      beforeEach(() => {
        annotationGroups = [
          { id: '1', annotations: [{ layerId: 'a1', hidden: false }] },
          { id: '2', annotations: [{ layerId: 'a1', hidden: false }] },
          { id: '3', annotations: [{ layerId: 'b2', hidden: false }] },
          { id: '4', annotations: [{ layerId: 'b2', hidden: false }] },
          { id: '5', annotations: [{ hidden: false }] },
          { id: '6', annotations: [{ hidden: true }] },
          { id: '7', annotations: [{ layerId: 'b2', hidden: true }] },
          { id: '8', annotations: [{ layerId: 'c3', hidden: true }] },
        ] as AnnotationGroup[];
        layers = [{ id: 'a1', nodeName: 'layer1' }, { id: 'b2', nodeName: 'layer2' }, { id: 'default' }] as LayerNode[];
      });

      it('should use the current list of annotation groups to populate the list of annotation layers', (done) => {
        const expectedLayers: AnnotationBaseFilter[] = [
          { id: 'a1', name: 'layer1', isChecked: true },
          { id: 'b2', name: 'layer2', isChecked: true },
          { id: 'default', name: undefined, isChecked: true },
        ];
        const expectedUser: AnnotationBaseFilter[] = [{ id: 'Unknown', name: '', isChecked: true }];

        const expectedAnnotationFilterState: AnnotationFilterState = new AnnotationFilterState();
        expectedAnnotationFilterState.layers = expectedLayers;
        expectedAnnotationFilterState.users = expectedUser;

        annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, layers, false);

        annotationFiltersService.baseFilters$.subscribe((item) => {
          expect(item).toEqual(expectedAnnotationFilterState);
          done();
        });
      });

      it('should use the current list of annotation groups to populate the list of annotation layers include layers missing annotations', (done) => {
        spyOnAllFunctions(console);
        const expectedLayers: AnnotationBaseFilter[] = [
          { id: 'a1', name: 'layer1', isChecked: true },
          { id: 'b2', name: 'b2', isChecked: true },
          { id: 'default', name: undefined, isChecked: true },
        ];
        const expectedUser: AnnotationBaseFilter[] = [{ id: 'Unknown', name: '', isChecked: true }];
        const fewLayers = [{ id: 'a1', nodeName: 'layer1' }, { id: 'default' }] as LayerNode[];

        const expectedAnnotationFilterState: AnnotationFilterState = new AnnotationFilterState();
        expectedAnnotationFilterState.layers = expectedLayers;
        expectedAnnotationFilterState.users = expectedUser;

        annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, fewLayers, false);

        annotationFiltersService.baseFilters$.subscribe((item) => {
          expect(item).toEqual(expectedAnnotationFilterState);
          done();
        });
      });

      it('should update the annotation filter state layers with new layers enabled, but preserve any existing state values when is called without reset', (done) => {
        const annotationFilterState: AnnotationFilterState = new AnnotationFilterState();
        const layerFilters: AnnotationBaseFilter[] = [{ id: 'b2', name: 'layer2', isChecked: false }];
        annotationFilterState.layers = layerFilters;

        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, layers, false);

        const expectedLayers: AnnotationBaseFilter[] = [
          { id: 'a1', name: 'layer1', isChecked: true },
          { id: 'b2', name: 'layer2', isChecked: false },
          { id: 'default', name: undefined, isChecked: true },
        ];

        const expectedAnnotationFilterState: AnnotationFilterState = new AnnotationFilterState();
        expectedAnnotationFilterState.layers = expectedLayers;

        annotationFiltersService.baseFilters$.subscribe((item) => {
          expect(item.layers).toEqual(expectedLayers);
          done();
        });
      });

      it('should update the annotation filter state layers with new layers enabled and set default value for any existing state values when is called with reset', (done) => {
        const annotationFilterState: AnnotationFilterState = new AnnotationFilterState();
        const layerFilters: AnnotationBaseFilter[] = [{ id: 'b2', name: 'layer2', isChecked: false }];
        annotationFilterState.layers = layerFilters;

        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, layers, true);

        const expectedLayers: AnnotationBaseFilter[] = [
          { id: 'a1', name: 'layer1', isChecked: true },
          { id: 'b2', name: 'layer2', isChecked: true },
          { id: 'default', name: undefined, isChecked: true },
        ];

        const expectedAnnotationFilterState: AnnotationFilterState = new AnnotationFilterState();
        expectedAnnotationFilterState.layers = expectedLayers;

        annotationFiltersService.baseFilters$.subscribe((item) => {
          expect(item.layers).toEqual(expectedLayers);
          done();
        });
      });

      it('should remove layers from previous filter state if new annotations are from other layers', (done) => {
        const annotationFilterState: AnnotationFilterState = new AnnotationFilterState();
        const layerFilters: AnnotationBaseFilter[] = [{ id: 'c3', name: '_ToRemove_', isChecked: false }];
        annotationFilterState.layers = layerFilters;
        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, layers, false);

        const expectedLayers: AnnotationBaseFilter[] = [
          { id: 'a1', name: 'layer1', isChecked: true },
          { id: 'b2', name: 'layer2', isChecked: true },
          { id: 'default', name: undefined, isChecked: true },
        ];

        annotationFiltersService.baseFilters$.subscribe((item) => {
          expect(item.layers).toEqual(expectedLayers);
          done();
        });
      });
    });

    describe('annotation types', () => {
      let annotationTypes: AnnotationBaseFilter[];
      let annotationGroups;
      let showNonTakeoff: AnnotationBaseFilter;
      let showUnlinked: AnnotationBaseFilter;
      let showLinked: AnnotationBaseFilter;
      beforeEach(() => {
        annotationTypes = [];
        showNonTakeoff = {
          id: 'showNonTakeoff',
          name: 'en.sharedAnnotations.filters.nonTakeoff',
          isChecked: true,
        };
        annotationTypes.push(showNonTakeoff);

        showUnlinked = {
          id: 'showUnlinked',
          name: 'en.sharedAnnotations.filters.unlinked',
          isChecked: true,
        };
        annotationTypes.push(showUnlinked);

        showLinked = {
          id: 'showLinked',
          name: 'en.sharedAnnotations.filters.linked',
          isChecked: true,
        };
        annotationTypes.push(showLinked);

        annotationGroups = [
          { id: '1', user: { id: 'c1', name: 'Test_User' }, annotations: [{ hidden: false }] },
        ] as AnnotationGroup[];
      });

      it('should preserve any existing state values for annotation types when is called without reset', (done) => {
        (stateService.enableUnlinkedFeature$ as Subject<boolean>).next(true);
        const annotationFilterState: AnnotationFilterState = new AnnotationFilterState();
        annotationTypes[0].isChecked = false;
        annotationFilterState.annotationTypes = annotationTypes;

        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, null, false);

        annotationFiltersService.baseFilters$.subscribe((item) => {
          expect(item.annotationTypes).toEqual(annotationFilterState.annotationTypes);
          done();
        });
      });

      it('should set default values for annotation types when is called with reset', (done) => {
        (stateService.enableUnlinkedFeature$ as Subject<boolean>).next(true);

        const expectedAnnotationTypes = annotationTypes.map((item) => ({ ...item }));
        const annotationFilterState: AnnotationFilterState = new AnnotationFilterState();
        annotationTypes[0].isChecked = false;
        annotationFilterState.annotationTypes = annotationTypes;

        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, null, true);

        annotationFiltersService.baseFilters$.subscribe((item) => {
          expect(item.annotationTypes).toEqual(expectedAnnotationTypes);
          done();
        });
      });

      it('should not have `showUnlinked` annotation types if enableUnlinkedFeature is false', (done) => {
        (stateService.enableUnlinkedFeature$ as Subject<boolean>).next(false);

        annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, null, true);

        annotationFiltersService.baseFilters$.subscribe((item) => {
          expect(item.annotationTypes.length).toEqual(2);
          expect(item.annotationTypes).toContain(jasmine.objectContaining(showNonTakeoff));
          expect(item.annotationTypes).not.toContain(jasmine.objectContaining(showUnlinked));
          expect(item.annotationTypes).toContain(jasmine.objectContaining(showLinked));
          done();
        });
      });

      it('should translate the annotation types', () => {
        const translocoService = TestBed.inject(TranslocoService);
        const translationSpy = spyOn(translocoService, 'translate');

        (stateService.enableUnlinkedFeature$ as Subject<boolean>).next(true);
        annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, null, true);

        expect(translationSpy).toHaveBeenCalledTimes(3);
      });
    });

    it('should do nothing if annotation groups is falsy', (done) => {
      annotationFiltersService.updateAnnotationFilterCategories(null, [], false);

      annotationFiltersService.baseFilters$.subscribe((item) => {
        expect(item).toEqual(new AnnotationFilterState());
        done();
      });
    });

    describe('annotationFiltersInUse', () => {
      let annotationGroups;
      let layers;
      let annotationTypes: AnnotationBaseFilter[];
      let annotationFilterState: AnnotationFilterState;
      beforeEach(() => {
        annotationGroups = [
          { id: '1', user: { id: 'a1', name: 'Stan' }, annotations: [{ layerId: 'a1', hidden: false }] },
          { id: '2', user: { id: 'a1', name: 'Stan' }, annotations: [{ layerId: 'a1', hidden: false }] },
          { id: '3', user: { id: 'b2', name: 'Cartman' }, annotations: [{ layerId: 'b2', hidden: false }] },
          { id: '4', user: { id: 'b2', name: 'Cartman' }, annotations: [{ layerId: 'b2', hidden: false }] },
          { id: '5', annotations: [{ hidden: false }] },
          { id: '6', annotations: [{ hidden: true }] },
          { id: '7', annotations: [{ layerId: 'b2', hidden: true }] },
          { id: '8', annotations: [{ layerId: 'c3', hidden: true }] },
        ] as AnnotationGroup[];
        layers = [{ id: 'a1', nodeName: 'layer1' }, { id: 'b2', nodeName: 'layer2' }, { id: 'default' }] as LayerNode[];

        annotationTypes = [];
        const showNonTakeoff: AnnotationBaseFilter = {
          id: 'showNonTakeoff',
          name: 'en.sharedAnnotations.filters.nonTakeoff',
          isChecked: true,
        };
        annotationTypes.push(showNonTakeoff);

        const showUnlinked: AnnotationBaseFilter = {
          id: 'showUnlinked',
          name: 'en.sharedAnnotations.filters.unlinked',
          isChecked: true,
        };
        annotationTypes.push(showUnlinked);

        const showLinked: AnnotationBaseFilter = {
          id: 'showLinked',
          name: 'en.sharedAnnotations.filters.linked',
          isChecked: true,
        };
        annotationTypes.push(showLinked);

        const layerBaseFilters: AnnotationBaseFilter[] = [
          { id: 'a1', name: 'layer1', isChecked: true },
          { id: 'b2', name: 'layer2', isChecked: true },
          { id: 'default', name: undefined, isChecked: true },
        ];

        const userBaseFilters: AnnotationBaseFilter[] = [
          { id: 'a1', name: 'Stan', isChecked: true },
          { id: 'b2', name: 'Cartman', isChecked: true },
          { id: 'Unknown', name: '', isChecked: true },
        ];

        annotationFilterState = new AnnotationFilterState();
        annotationFilterState.layers = layerBaseFilters;
        annotationFilterState.users = userBaseFilters;
        annotationFilterState.annotationTypes = annotationTypes;
      });

      it('should be on true when an user filter is unchecked', () => {
        annotationFilterState.users[0].isChecked = false;
        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, layers, false);

        expect(annotationFiltersService.annotationFiltersInUse).toEqual(true);
      });

      it('should be on true when an layer filter is unchecked', () => {
        annotationFilterState.layers[0].isChecked = false;
        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, layers, false);

        expect(annotationFiltersService.annotationFiltersInUse).toEqual(true);
      });

      it('should be on true when an annotation type filter is unchecked', () => {
        annotationFilterState.annotationTypes[0].isChecked = false;
        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, layers, false);

        expect(annotationFiltersService.annotationFiltersInUse).toEqual(true);
      });

      it('should be on false when reset filters', () => {
        annotationFilterState.annotationTypes[0].isChecked = false;
        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, layers, false);

        annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, layers, true);

        expect(annotationFiltersService.annotationFiltersInUse).toEqual(false);
      });
    });
  });

  describe('updateAnnotationBaseFilters', () => {
    it('should change base filters', (done) => {
      const annotationFilterState: AnnotationFilterState = new AnnotationFilterState();
      const layerFilters: AnnotationBaseFilter[] = [{ id: '1', name: 'Test', isChecked: false }];
      annotationFilterState.layers = layerFilters;
      annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);

      annotationFiltersService.baseFilters$.subscribe((item) => {
        expect(item).toEqual(annotationFilterState);
        done();
      });
    });
  });

  describe('filterAnnotationGroups', () => {
    it('should filter annotations by takeoffIds', () => {
      (annotationsFacade.isEstimatingFilteringEnabled$ as Subject<boolean>).next(true);
      annotationFiltersService.setFilterTakeoffIds(['takeoffId1', 'takeoffId2']);

      const annotationGroups = [
        { id: 'id1', estimateLineItemId: 'takeoffId1', annotations: [{ takeoffId: 'takeoffId1' }] },
        { id: 'id2', estimateLineItemId: null, annotations: [{ takeoffId: undefined }] },
        { id: 'id3', estimateLineItemId: 'takeoffId2', annotations: [{ takeoffId: 'takeoffId2' }] },
        { id: 'id4', estimateLineItemId: 'takeoffId3', annotations: [{ takeoffId: 'takeoffId3' }] },
      ] as AnnotationGroup[];

      const result = annotationFiltersService.filterAnnotationGroups(annotationGroups, null);

      const expectedAnnotationGroups = [
        { id: 'id1', estimateLineItemId: 'takeoffId1', annotations: [{ takeoffId: 'takeoffId1' }] },
        { id: 'id2', estimateLineItemId: null, annotations: [{ takeoffId: undefined }] },
        { id: 'id3', estimateLineItemId: 'takeoffId2', annotations: [{ takeoffId: 'takeoffId2' }] },
      ] as AnnotationGroup[];

      expect(result).toEqual(expectedAnnotationGroups);
    });

    describe('doAnnotationFiltering', () => {
      let annotationTypes: AnnotationBaseFilter[];
      let annotationFilterState: AnnotationFilterState;
      let annotationGroups;
      beforeEach(() => {
        (annotationsFacade.isEstimatingFilteringEnabled$ as Subject<boolean>).next(false);
        annotationGroups = [
          {
            id: '1',
            user: { id: 'a1', name: 'Binky' },
            annotations: [{ groupType: 'connectedLine', takeoffId: 'test', layerId: 'x1' }],
          },
          {
            id: '2',
            user: { id: 'b2', name: 'Pinky' },
            annotations: [{ groupType: 'connectedLine', takeoffId: 'test', layerId: 'y2' }],
          },
          {
            id: '3',
            user: { id: 'c3', name: 'Inky' },
            annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }],
          },
          { id: '4', annotations: [{ groupType: 'connectedLine', takeoffId: 'test', layerId: 'z3' }] }, // Unknown user
        ] as AnnotationGroup[];

        annotationTypes = [];
        const showNonTakeoff: AnnotationBaseFilter = {
          id: 'showNonTakeoff',
          name: 'en.sharedAnnotations.filters.nonTakeoff',
          isChecked: true,
        };
        annotationTypes.push(showNonTakeoff);

        const showUnlinked: AnnotationBaseFilter = {
          id: 'showUnlinked',
          name: 'en.sharedAnnotations.filters.unlinked',
          isChecked: true,
        };
        annotationTypes.push(showUnlinked);

        const showLinked: AnnotationBaseFilter = {
          id: 'showLinked',
          name: 'en.sharedAnnotations.filters.linked',
          isChecked: true,
        };
        annotationTypes.push(showLinked);

        const layerBaseFilters: AnnotationBaseFilter[] = [
          { id: 'x1', name: 'layer1', isChecked: true },
          { id: 'y2', name: 'layer2', isChecked: true },
          { id: 'z3', name: 'layer3', isChecked: true },
          { id: 'default', name: undefined, isChecked: true },
        ];

        const userBaseFilters: AnnotationBaseFilter[] = [
          { id: 'a1', name: 'Binky', isChecked: true },
          { id: 'b2', name: 'Pinky', isChecked: true },
          { id: 'c3', name: 'Inky', isChecked: true },
          { id: 'Unknown', name: '', isChecked: true },
        ];

        annotationFilterState = new AnnotationFilterState();
        annotationFilterState.layers = layerBaseFilters;
        annotationFilterState.users = userBaseFilters;
        annotationFilterState.annotationTypes = annotationTypes;

        spyOn(annotationObjectInfo, 'isTakeoffType').and.callFake((annotation): annotation is TakeoffAnnotation => {
          return annotation.groupType === 'connectedLine' ? true : false;
        });
        spyOn(annotationObjectInfo, 'isWorkspace').and.callFake((annotation) => {
          return annotation.groupType === 'rectangleWorkspace' ? true : false;
        });
        spyOn(annotationObjectInfo, 'isLinked').and.callFake((annotation) => {
          return 'takeoffId' in annotation && annotation.takeoffId ? true : false;
        });
      });

      it('should do annotation filtering when estimatingfilters is enabled but filter takeoffs are not set', () => {
        (annotationsFacade.isEstimatingFilteringEnabled$ as Subject<boolean>).next(true);
        annotationFiltersService.setFilterTakeoffIds(['takeoffId1', 'takeoffId2']);

        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        const result = annotationFiltersService.filterAnnotationGroups(annotationGroups, []);

        expect(result.length).toEqual(4);
        expect(result).toEqual(annotationGroups);
      });

      it('should do annotation filtering when filter takeoffs are set but estimating filters are disabled', () => {
        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        const result = annotationFiltersService.filterAnnotationGroups(annotationGroups, []);

        expect(result.length).toEqual(4);
        expect(result).toEqual(annotationGroups);
      });

      it('should show all annotations when all users and all layers are selected in the filter options', () => {
        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        const result = annotationFiltersService.filterAnnotationGroups(annotationGroups, []);

        expect(result.length).toEqual(4);
        expect(result).toEqual(annotationGroups);
      });

      it('should filter out annotations for users that are deselected in the filter options', () => {
        annotationFilterState.users.find((user) => user.name === 'Pinky').isChecked = false;
        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        const result = annotationFiltersService.filterAnnotationGroups(annotationGroups, []);

        expect(result.length).toEqual(3);
        expect(result.some((annotationGroup) => annotationGroup.user?.name === 'Pinky')).toBe(false);
      });

      it('should filter out annotations for "Unknown" users that are deselected in the filter options', () => {
        annotationFilterState.users.find((user) => user.id === 'Unknown').isChecked = false;
        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        const result = annotationFiltersService.filterAnnotationGroups(annotationGroups, []);

        expect(result.length).toEqual(3);
        expect(result.some((annotationGroup) => !annotationGroup.user)).toBe(false);
      });

      it('should filter out all annotations when all users are deselected in the filter options', () => {
        annotationFilterState.users.forEach((user) => (user.isChecked = false));
        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        const result = annotationFiltersService.filterAnnotationGroups(annotationGroups, []);

        expect(result.length).toEqual(0);
      });

      it('should filter out annotations for layers that are deselected in the filter options', () => {
        annotationFilterState.layers.find((layer) => layer.id === 'y2').isChecked = false;
        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        const result = annotationFiltersService.filterAnnotationGroups(annotationGroups, []);

        expect(result.length).toEqual(3);
        expect(result.some((annotationGroup) => annotationGroup.annotations[0].layerId === 'y2')).toBe(false);
      });

      it('should filter out annotations for "default" layers that are deselected in the filter options', () => {
        annotationFilterState.layers.find((layer) => layer.id === 'default').isChecked = false;
        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        const result = annotationFiltersService.filterAnnotationGroups(annotationGroups, []);

        expect(result.length).toEqual(3);
        expect(result.some((g) => !g.annotations[0].layerId)).toBe(false);
      });

      it('should filter out all annotations when all layers are deselected in the filter options', () => {
        annotationFilterState.layers.forEach((layer) => (layer.isChecked = false));
        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        const result = annotationFiltersService.filterAnnotationGroups(annotationGroups, []);

        expect(result.length).toEqual(0);
      });

      it('should filter out NonTakeoff annotations if state has showNonTakeoff as false', () => {
        const annotationGroups = [
          { id: '1', annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }] },
          { id: '2', annotations: [{ groupType: 'rectangle' }] },
        ] as AnnotationGroup[];
        annotationFilterState.annotationTypes.find(
          (annotationType) => annotationType.id === 'showNonTakeoff'
        ).isChecked = false;

        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        const result = annotationFiltersService.filterAnnotationGroups(annotationGroups, []);

        expect(result.length).toEqual(1);
        expect(result[0]).toEqual(annotationGroups[0]);
      });

      it('should filter out Workspace annotations if filterChangeEvent state has showNonTakeoff as false', () => {
        const annotationGroups = [
          { id: '1', annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }] },
          { id: '2', annotations: [{ groupType: 'rectangleWorkspace' }] },
        ] as AnnotationGroup[];
        annotationFilterState.annotationTypes.find(
          (annotationType) => annotationType.id === 'showNonTakeoff'
        ).isChecked = false;

        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        const result = annotationFiltersService.filterAnnotationGroups(annotationGroups, []);

        expect(result.length).toBe(1);
        expect(result[0]).toEqual(annotationGroups[0]);
      });

      it('should filter out Linked annotations if state has showLinked as false', () => {
        const annotationGroups = [
          { id: '1', annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }] },
          { id: '2', annotations: [{ groupType: 'rectangle' }] },
        ] as AnnotationGroup[];
        annotationFilterState.annotationTypes.find((annotationType) => annotationType.id === 'showLinked').isChecked =
          false;

        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        const result = annotationFiltersService.filterAnnotationGroups(annotationGroups, []);

        expect(result.length).toEqual(1);
        expect(result[0]).toEqual(annotationGroups[1]);
      });

      it('should filter out Unlinked annotations if state has showUnlinked as false', () => {
        const annotationGroups = [
          { id: '1', annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }] },
          { id: '2', annotations: [{ groupType: 'connectedLine' }] },
        ] as AnnotationGroup[];
        annotationFilterState.annotationTypes.find((annotationType) => annotationType.id === 'showUnlinked').isChecked =
          false;

        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        const result = annotationFiltersService.filterAnnotationGroups(annotationGroups, []);

        expect(result.length).toEqual(1);
        expect(result[0]).toEqual(annotationGroups[0]);
      });

      it('should filter out Unlinked and Linked annotations if state has showUnlinked as false and showLinked as false', () => {
        const annotationGroups = [
          { id: '1', annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }] },
          { id: '2', annotations: [{ groupType: 'connectedLine' }] },
        ] as AnnotationGroup[];
        annotationFilterState.annotationTypes.find((annotationType) => annotationType.id === 'showUnlinked').isChecked =
          false;
        annotationFilterState.annotationTypes.find((annotationType) => annotationType.id === 'showLinked').isChecked =
          false;

        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        const result = annotationFiltersService.filterAnnotationGroups(annotationGroups, []);

        expect(result.length).toBe(0);
      });

      it('should not show Unlinked annotations if creating user is filtered but Unlinked annotations are not', () => {
        const annotationGroups = [
          {
            id: '1',
            annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }],
            user: { id: '1', name: 'Test1' },
          },
          { id: '2', annotations: [{ groupType: 'connectedLine' }], user: { id: '2', name: 'Test2' } },
        ] as AnnotationGroup[];

        const layerBaseFilters: AnnotationBaseFilter[] = [{ id: 'default', name: undefined, isChecked: true }];
        const userBaseFilters: AnnotationBaseFilter[] = [
          { id: '1', name: 'Test1', isChecked: false },
          { id: '2', name: 'Test2', isChecked: true },
        ];

        annotationFilterState.users = userBaseFilters;
        annotationFilterState.layers = layerBaseFilters;

        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        const result = annotationFiltersService.filterAnnotationGroups(annotationGroups, []);

        expect(result.length).toEqual(1);
        expect(result[0]).toEqual(annotationGroups[1]);
      });

      it('should add linked views for the drawing once the filtering is complete', () => {
        const temporaryLinksForDrawing = [{ id: '4' }] as AnnotationGroup[];
        const annotationGroups = [
          { id: '1', annotations: [{ groupType: 'connectedLine', takeoffId: 'test' }] },
          { id: '2', annotations: [{ groupType: 'rectangle' }] },
        ] as AnnotationGroup[];

        annotationFiltersService.updateAnnotationBaseFilters(annotationFilterState);
        const result = annotationFiltersService.filterAnnotationGroups(annotationGroups, temporaryLinksForDrawing);

        expect(result.length).toBe(3);
        expect(result[0]).toEqual(annotationGroups[0]);
        expect(result[1]).toEqual(annotationGroups[1]);
        expect(result[2]).toEqual(temporaryLinksForDrawing[0]);
      });
    });
  });
});
