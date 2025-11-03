import { signal } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AnnotationGroupPersistenceData } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  Annotation,
  AnnotationFilterState,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  CrudOperation,
  DescriptionByTakeoffIds,
  TakeOffIdsByDrawingId,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationQuantityProcessor,
  AnnotationUpdateHelper,
} from '@hcworkspace/shared/estimating/annotations/util';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { provideMockActions } from '@ngrx/effects/testing';
import { MemoizedSelector, Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Observable, of } from 'rxjs';
import { take } from 'rxjs/operators';
import * as annotationsActions from './annotations.actions';
import { AnnotationsFacade } from './annotations.facade';
import { AnnotationsSelectors } from './annotations.selectors';

describe('AnnotationsFacade', () => {
  let actions$: Observable<any>;
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let annotationsSelectors: AnnotationsSelectors;
  let annotationUpdateHelper: AnnotationUpdateHelper;
  let estimatesApi: EstimatesApi;

  beforeEach(() => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor);
    spyOnAllFunctions(annotationQuantityProcessor);
    (annotationQuantityProcessor.getGroupQuantities as jest.Mock).mockReturnValue({
      countedLength: 12.3456789,
      totalSegments: 2,
      countedSegments: 1,
      totalLength: 23.45678,
      countedCount: 3,
      totalCount: 4,
    });

    annotationUpdateHelper = MockService(AnnotationUpdateHelper);
    spyOnAllFunctions(annotationUpdateHelper);

    estimatesApi = MockService(EstimatesApi, {
      selectedSubJob$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessor },
        { provide: AnnotationUpdateHelper, useValue: annotationUpdateHelper },
        { provide: EstimatesApi, useValue: estimatesApi },
        AnnotationsFacade,
        provideMockStore(),
        provideMockActions(() => actions$),
      ],
    });

    // Use an actual instance of AnnotationsSelectors in order to verify in the `fakeSelectors` method that the
    // selectors are being called and mock the returned values of those.
    annotationsSelectors = TestBed.inject(AnnotationsSelectors);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  function fakeSelector<T>(selector: MemoizedSelector<any, T>, fakeResult: Observable<T>) {
    fakeSelectors([[selector, fakeResult]]);
  }

  function fakeSelectors(selectorAndResultsPair: SelectorAndResultsPair<any>[]) {
    const mockStore = TestBed.inject(Store);
    (mockStore.select as jest.Mock).mockImplementation((_selector) => {
      const item = selectorAndResultsPair.find((x) => x[0] === _selector);
      if (item) {
        return item[1];
      }
      return EMPTY;
    });
    (mockStore.selectSignal as jest.Mock).mockImplementation((_selector) => {
      const item = selectorAndResultsPair.find((x) => x[0] === _selector);
      if (item) {
        const selectedSignal = signal<any>(undefined);
        item[1].pipe(take(1)).subscribe((value) => selectedSignal.set(value));
        return selectedSignal;
      }
      return EMPTY;
    });
  }

  type SelectorAndResultsPair<T> = [selector: MemoizedSelector<any, T>, fakeResult: Observable<T>];

  beforeEach(() => {
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'select').mockImplementation();
    jest.spyOn(mockStore, 'selectSignal').mockImplementation();

    // ensure that selectors return an EMPTY observable rather than undefined
    fakeSelectors([]);
  });

  it('should be created', () => {
    const subject = TestBed.inject(AnnotationsFacade);
    expect(subject).toBeTruthy();
  });

  describe('setCurrentAnnotationGroup', () => {
    it('should dispatch an action to update the current annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      subject.setCurrentAnnotationGroup(null);

      expect(dispatchSpy.mock.lastCall[0]).toEqual(annotationsActions.setCurrentAnnotationGroup(null));
    });
  });

  describe('resetCurrentAnnotationGroup', () => {
    it('should dispatch an action to reset the current annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      subject.resetCurrentAnnotationGroup();

      expect(dispatchSpy.mock.lastCall[0]).toEqual(annotationsActions.resetCurrentAnnotationGroup());
    });
  });

  describe('updateAnnotationsGroups', () => {
    it('should dispatch an action to update annotation groups with correct structure', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      const annotationGroupSaveObjects = [
        {
          annotationGroup: { id: '12345' } as any,
          crudOperation: CrudOperation.save,
          actionType: ActionType.updateWorkspaceScale,
        },
      ];

      subject.updateAnnotationsGroups(annotationGroupSaveObjects);

      expect(dispatchSpy.mock.lastCall[0]).toEqual(
        annotationsActions.updateAnnotationGroups(annotationGroupSaveObjects)
      );
    });
  });

  describe('loadAnnotationsForDrawing', () => {
    it('should dispatch an action to load the annotations for a drawing', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);
      subject.loadAnnotationsForDrawing(null);
      expect(dispatchSpy.mock.lastCall[0]).toEqual(annotationsActions.loadDrawingAnnotations(null));
    });
  });

  describe('deleteAnnotationGroupById', () => {
    it('should dispatch an action to delete the annotations group by its id', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      subject.deleteAnnotationGroupById('123456');

      expect(dispatchSpy.mock.lastCall[0]).toEqual(annotationsActions.deleteAnnotationGroupById('123456'));
    });
  });

  describe('saveAnnotationGroups', () => {
    it('should dispatch an action to save a split annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);
      const expected = <any>{ id: 'test' };

      subject.saveAnnotationGroups(expected);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.saveAnnotationGroups(expected));
    });
  });

  describe('setPendingAnnotationGroup', () => {
    it('should dispatch an action to set a pending annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);
      const expected = <AnnotationGroup>{ id: 'test' };

      subject.setPendingAnnotationGroup(expected);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.setPendingAnnotationGroups([expected]));
    });
  });

  describe('commitPendingAnnotationGroupById', () => {
    it('should dispatch commitPendingAnnotationGroupById', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      const patchFn = (group: AnnotationGroup) => {
        group.estimateId = 'updated-estimate-id';
      };

      subject.commitPendingAnnotationGroupById('group-id', patchFn);

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.commitPendingAnnotationGroupById('group-id', patchFn)
      );
    });

    it('should be callable without a patch function', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      subject.commitPendingAnnotationGroupById('group-id');

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.commitPendingAnnotationGroupById('group-id', expect.any(Function))
      );
      const patchFn = (dispatchSpy.mock.lastCall[0] as any).patch;
      expect(typeof patchFn).toBe('function');
      expect(() => {
        patchFn({ id: 'test-group-id' } as AnnotationGroup);
      }).not.toThrow();
    });
  });

  describe('commitPendingLinkedAnnotationGroups', () => {
    it('should dispatch commitPendingLinkedAnnotationGroups action with the provided groups', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      const annotationGroups = [
        { id: 'group1', estimateId: 'estimate1', estimateLineItemId: 'item1' } as AnnotationGroup,
        { id: 'group2', estimateId: 'estimate1', estimateLineItemId: 'item1' } as AnnotationGroup,
      ];

      subject.commitPendingLinkedAnnotationGroups(annotationGroups);

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.commitPendingLinkedAnnotationGroups(annotationGroups)
      );
    });
  });

  describe('discardPendingAnnotationGroup', () => {
    it('should dispatch an action to discard a pending annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);
      const expected = 'test-string';

      subject.discardPendingAnnotationGroup(expected);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.discardPendingAnnotationGroup(expected));
    });
  });

  describe('splitSaveAnnotationGroups', () => {
    it('should dispatch an action to save a split annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);
      const expected = <any>{ id: 'test' };

      subject.splitSaveAnnotationGroups(expected);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.splitSaveAnnotationGroups(expected));
    });
  });

  describe('mergeSaveAnnotationGroups', () => {
    it('should dispatch an action to save a split annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);
      const expected = <any>{ id: 'test' };

      subject.mergeSaveAnnotationGroups(expected);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.mergeSaveAnnotationGroups(expected));
    });
  });

  describe('saveAnnotationGroupsByAction', () => {
    it('should not dispatch an action if annotation group is empty', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);
      const annotationGroups = [] as AnnotationGroupSaveObject[];

      subject.saveAnnotationGroupsByAction(annotationGroups);

      expect(dispatchSpy).not.toHaveBeenCalled();
    });
    it('should dispatch an action to save a split annotation group if action type is split', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);
      const annotationGroups = [
        { annotationGroup: { id: 'test' } as AnnotationGroup, actionType: ActionType.split },
      ] as AnnotationGroupSaveObject[];

      subject.saveAnnotationGroupsByAction(annotationGroups);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.splitSaveAnnotationGroups(annotationGroups));
    });

    it('should dispatch an action to save a merge annotation group if action type is merge', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);
      const annotationGroups = [
        { annotationGroup: { id: 'test' } as AnnotationGroup, actionType: ActionType.merge },
      ] as AnnotationGroupSaveObject[];

      subject.saveAnnotationGroupsByAction(annotationGroups);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.mergeSaveAnnotationGroups(annotationGroups));
    });

    it('should dispatch an action to delete linked views if action type is delete deleteLinkedView', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);
      const annotationGroups = [
        { annotationGroup: { id: 'test' } as AnnotationGroup, actionType: ActionType.deleteLinkedView },
      ] as AnnotationGroupSaveObject[];

      subject.saveAnnotationGroupsByAction(annotationGroups);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.deleteLinkedViewAnnotations(annotationGroups));
    });

    [{ actionType: ActionType.addPoint }].forEach((testCase) => {
      it(`should dispatch an action to save annotation group if action type is ${testCase.actionType}`, () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
        const subject = TestBed.inject(AnnotationsFacade);
        const annotationGroups = [
          { annotationGroup: { id: 'test' } as AnnotationGroup, actionType: testCase.actionType },
        ] as AnnotationGroupSaveObject[];

        subject.saveAnnotationGroupsByAction(annotationGroups);

        expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.saveAnnotationGroups(annotationGroups));
      });
    });
  });

  describe('updateAnnotationsScale', () => {
    [
      { scaleMultiplierRatio: 0.5, expected: true },
      { scaleMultiplierRatio: 1.78, expected: true },
      { scaleMultiplierRatio: 0, expected: false },
      { scaleMultiplierRatio: 1, expected: false },
      { scaleMultiplierRatio: Infinity, expected: false },
      { scaleMultiplierRatio: NaN, expected: false },
      { scaleMultiplierRatio: null, expected: false },
      { scaleMultiplierRatio: undefined, expected: false },
    ].forEach((testCase) => {
      it(`should ${testCase.expected ? '' : 'NOT'} dispatch a updateAnnotationScale action with scaleMultiplierRatio = ${testCase.scaleMultiplierRatio}`, () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
        const mockDrawingId = 'drawing-id';
        const mockMultiplier = testCase.scaleMultiplierRatio;
        const facade = TestBed.inject(AnnotationsFacade);
        facade.updateAnnotationsScale(mockDrawingId, mockMultiplier);

        if (testCase.expected) {
          expect(dispatchSpy).toHaveBeenCalledExactlyOnceWith(
            annotationsActions.updateAnnotationScale(mockDrawingId, mockMultiplier)
          );
        } else {
          expect(dispatchSpy).not.toHaveBeenCalled();
        }
      });
    });
  });

  describe('isAnnotationScaleUpdated$', () => {
    it('should return the true', () => {
      fakeSelector(annotationsSelectors.getIsAnnotationScaleUpdated, of(true));

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.isAnnotationScaleUpdated$.subscribe((result) => emits.push(result));
      expect(emits[0]).toBeTruthy();
    });
  });

  describe('drawingCompareMatrix$', () => {
    it('should return the current drawing compare matrix', () => {
      fakeSelector(annotationsSelectors.getDrawingCompareMatrix, of({ a: 1, b: 2, c: 4, d: 5, tx: 3, ty: 6 }));

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.drawingCompareMatrix$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual({ a: 1, b: 2, c: 4, d: 5, tx: 3, ty: 6 });
    });
  });

  describe('currentAdderOrElevationValue$', () => {
    it('should return the current adder or elevation value for that estimate', () => {
      fakeSelector(annotationsSelectors.getCurrentAdderOrElevationValue, of(789.12));

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.currentAdderOrElevationValue$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(789.12);
    });
  });

  describe('currentAdderOrElevationValue', () => {
    it('should return the current adder or elevation value for that estimate', () => {
      fakeSelector(annotationsSelectors.getCurrentAdderOrElevationValue, of(789.12));

      const subject = TestBed.inject(AnnotationsFacade);

      expect(subject.currentAdderOrElevationValue()).toEqual(789.12);
    });
  });

  describe('annotationGroupsBeingSaved', () => {
    it('should return the annotation groups being saved signal', () => {
      const annotationGroups = [
        { id: 'group1', estimateId: 'estimate1' } as AnnotationGroup,
        { id: 'group2', estimateId: 'estimate1' } as AnnotationGroup,
      ];
      fakeSelector(annotationsSelectors.getAnnotationGroupsBeingSaved, of(annotationGroups));

      const subject = TestBed.inject(AnnotationsFacade);

      expect(subject.annotationGroupsBeingSaved()).toEqual(annotationGroups);
    });

    it('should return an empty array when no groups are being saved', () => {
      fakeSelector(annotationsSelectors.getAnnotationGroupsBeingSaved, of([]));

      const subject = TestBed.inject(AnnotationsFacade);

      expect(subject.annotationGroupsBeingSaved()).toEqual([]);
    });
  });

  describe('annotationQtyOrLinkChanged$', () => {
    it('should emit if no group was replaced', async () => {
      const savedGroup0 = {
        id: 'testGroupId0',
      } as AnnotationGroup;
      fakeSelectors([
        [
          annotationsSelectors.getAnnotationsSaved,
          of({
            annotationGroupIds: [savedGroup0.id],
            replacedAnnotationGroups: [],
            correlationId: 'cid',
          }),
        ],
        [annotationsSelectors.getAnnotationGroups, of([savedGroup0])],
      ]);

      const subject = TestBed.inject(AnnotationsFacade);

      const result = await firstValueFrom(subject.annotationQtyOrLinkChanged$);

      expect(result.changedAnnotationGroupIds).toEqual([savedGroup0.id]);
    });

    describe('if group was replaced', () => {
      it('should NOT emit if group quantities and takeoff id are equal', fakeAsync(() => {
        const savedGroup0 = {
          id: 'testGroupId0',
        } as AnnotationGroup;
        const replacedGroup0 = { ...savedGroup0 };
        fakeSelectors([
          [
            annotationsSelectors.getAnnotationsSaved,
            of({
              annotationGroupIds: [savedGroup0.id],
              replacedAnnotationGroups: [replacedGroup0],
              correlationId: 'cid',
            }),
          ],
          [annotationsSelectors.getAnnotationGroups, of([savedGroup0])],
        ]);
        (annotationQuantityProcessor.areQuantitiesEqual as jest.Mock).mockReturnValue(true);
        jest.spyOn(console, 'error').mockImplementation();

        const subject = TestBed.inject(AnnotationsFacade);

        expectObservableNotToEmit(subject.annotationQtyOrLinkChanged$);
        expect(console.error).not.toHaveBeenCalled();
      }));

      it('should NOT emit and log error if saved group is not found among all annotation groups', fakeAsync(() => {
        const savedGroup0 = {
          id: 'testGroupId0',
        } as AnnotationGroup;
        const replacedGroup0 = { ...savedGroup0 };
        fakeSelectors([
          [
            annotationsSelectors.getAnnotationsSaved,
            of({
              annotationGroupIds: [savedGroup0.id],
              replacedAnnotationGroups: [replacedGroup0],
              correlationId: 'cid',
            }),
          ],
          [annotationsSelectors.getAnnotationGroups, of([])],
        ]);
        (annotationQuantityProcessor.areQuantitiesEqual as jest.Mock).mockReturnValue(false);

        const subject = TestBed.inject(AnnotationsFacade);

        jest.spyOn(console, 'error').mockImplementation();
        expectObservableNotToEmit(subject.annotationQtyOrLinkChanged$);
        expect(console.error).toHaveBeenCalledWith('Failed to find saved group by id among current annotation groups.');
      }));

      it('should emit if group quantities are equal and but takeoff ids are not', async () => {
        const savedGroup0 = {
          id: 'testGroupId0',
          estimateLineItemId: 'testTakeoffId0',
        } as AnnotationGroup;
        const replacedGroup0 = { ...savedGroup0, estimateLineItemId: null };
        fakeSelectors([
          [
            annotationsSelectors.getAnnotationsSaved,
            of({
              annotationGroupIds: [savedGroup0.id],
              replacedAnnotationGroups: [replacedGroup0],
              correlationId: 'cid',
            }),
          ],
          [annotationsSelectors.getAnnotationGroups, of([savedGroup0])],
        ]);
        (annotationQuantityProcessor.areQuantitiesEqual as jest.Mock).mockReturnValue(true);

        const subject = TestBed.inject(AnnotationsFacade);

        const result = await firstValueFrom(subject.annotationQtyOrLinkChanged$);

        expect(result.changedAnnotationGroupIds).toEqual([savedGroup0.id]);
      });

      it('should emit if group takeoff ids are equal and but quantities are not', async () => {
        const savedGroup0 = {
          id: 'testGroupId0',
          estimateLineItemId: 'testTakeoffId0',
        } as AnnotationGroup;
        const replacedGroup0 = { ...savedGroup0 };
        fakeSelectors([
          [
            annotationsSelectors.getAnnotationsSaved,
            of({
              annotationGroupIds: [savedGroup0.id],
              replacedAnnotationGroups: [replacedGroup0],
              correlationId: 'cid',
            }),
          ],
          [annotationsSelectors.getAnnotationGroups, of([savedGroup0])],
        ]);
        (annotationQuantityProcessor.areQuantitiesEqual as jest.Mock).mockReturnValue(false);

        const subject = TestBed.inject(AnnotationsFacade);

        const result = await firstValueFrom(subject.annotationQtyOrLinkChanged$);

        expect(result.changedAnnotationGroupIds).toEqual([savedGroup0.id]);
      });
    });
  });

  describe('annotationGroupType$', () => {
    it('should return current annotation Type', async () => {
      fakeSelector(annotationsSelectors.getAnnotationGroupType, of('test-type'));

      const subject = TestBed.inject(AnnotationsFacade);

      const result = await firstValueFrom(subject.annotationGroupType$);

      expect(result).toEqual('test-type');
    });
  });

  describe('annotationLength$', () => {
    it('should return undefined when no group is selected', async () => {
      const group = undefined as AnnotationGroup;
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);

      const result = await firstValueFrom(subject.annotationLength$);

      expect(result).toBeUndefined();
    });

    [AnnotationGroupType.dimension, AnnotationGroupType.lengthTakeoff, AnnotationGroupType.pathway].forEach(
      (groupType) =>
        it(`if selected group is ${groupType}, should return counted length with 2 decimals`, async () => {
          const group = {
            annotations: [{ groupType }],
          } as AnnotationGroup;
          fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

          const subject = TestBed.inject(AnnotationsFacade);

          const result = await firstValueFrom(subject.annotationLength$);

          expect(result).toEqual(12.35);
        })
    );

    it(`should return undefined if groupType is not dimensionLine or connectedLine or pathway`, async () => {
      const group = {
        annotations: [{}],
      } as AnnotationGroup;

      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);

      const result = await firstValueFrom(subject.annotationLength$);

      expect(result).toBeUndefined();
    });
  });

  describe('annotationCount', () => {
    it('if selected group is countable, should return its counted count and total count', () => {
      (annotationObjectInfo.isCountable as jest.Mock).mockReturnValue(true);
      const group = {
        annotations: [{ groupType: AnnotationGroupType.lengthTakeoff }],
      } as AnnotationGroup;
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);

      const result = subject.annotationCount();

      expect(result).toEqual({ counted: 3, totalCount: 4 });
    });

    it('if selected group is NOT countable, should return undefined', () => {
      (annotationObjectInfo.isCountable as jest.Mock).mockReturnValue(false);
      const group = {
        annotations: [{ groupType: AnnotationGroupType.note }],
      } as AnnotationGroup;
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);

      const result = subject.annotationCount();

      expect(result).toBeUndefined();
    });

    it('if selected group is null, should return undefined', () => {
      const group = null as AnnotationGroup;
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);

      const result = subject.annotationCount();

      expect(result).toEqual(undefined);
    });
  });

  describe('selectedGroupAdderInfo$', () => {
    it('happy path', async () => {
      const group = {
        annotations: [{ groupType: AnnotationGroupType.lengthTakeoff }],
      } as AnnotationGroup;

      fakeSelectors([
        [annotationsSelectors.getSelectedAnnotationGroup, of(group)],
        [
          annotationsSelectors.getSelectedGroupAdders,
          of([
            { value: 1, count: 2 },
            { value: 5, count: 1 },
          ]),
        ],
      ]);

      const subject = TestBed.inject(AnnotationsFacade);
      const result = await firstValueFrom(subject.selectedGroupAdderInfo$);

      expect(result.adders).toEqual([
        { value: 1, count: 2 },
        { value: 5, count: 1 },
      ]);
      expect(result.countedLengthWithoutAdders).toEqual(5.35);
    });

    it('should return undefined if there are no adders', async () => {
      fakeSelector(annotationsSelectors.getSelectedGroupAdders, of([]));

      const subject = TestBed.inject(AnnotationsFacade);

      const result = await firstValueFrom(subject.selectedGroupAdderInfo$);

      expect(result).toBeUndefined();
    });
  });

  describe('selectedAnnotationSegmentsCount', () => {
    it('should return segments of a selected connected line', () => {
      const group = {
        annotations: [{ groupType: AnnotationGroupType.lengthTakeoff }],
      } as AnnotationGroup;
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);

      const result = subject.selectedAnnotationSegmentsCount();

      expect(result).toEqual({ countedSegments: 1, totalCount: 2 });
    });

    it('should return segments of a selected pathway', () => {
      const group = {
        annotations: [{ groupType: AnnotationGroupType.pathway }],
      } as AnnotationGroup;
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);

      const result = subject.selectedAnnotationSegmentsCount();

      expect(result).toEqual({ countedSegments: 1, totalCount: 2 });
    });

    it(`if selected group is null should return 0`, () => {
      const group = null as AnnotationGroup;
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);

      const result = subject.selectedAnnotationSegmentsCount();

      expect(result).toEqual({ countedSegments: 0, totalCount: 0 });
    });

    it(`if groupType is NOT ${AnnotationGroupType.lengthTakeoff}, should return 0`, () => {
      const group = {
        annotations: [{ groupType: 'not_' + AnnotationGroupType.lengthTakeoff }],
      } as AnnotationGroup;
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);

      const result = subject.selectedAnnotationSegmentsCount();

      expect(result).toEqual({ countedSegments: 0, totalCount: 0 });
    });

    it(`if groupType is NOT ${AnnotationGroupType.pathway}, should return 0`, () => {
      const group = {
        annotations: [{ groupType: 'not_' + AnnotationGroupType.pathway }],
      } as AnnotationGroup;
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);

      const result = subject.selectedAnnotationSegmentsCount();

      expect(result).toEqual({ countedSegments: 0, totalCount: 0 });
    });
  });

  describe('annotationSegmentsCount$', () => {
    it('should return undefined when no group is selected', async () => {
      const group = undefined as AnnotationGroup;
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);

      const result = await firstValueFrom(subject.annotationLength$);

      expect(result).toBeUndefined();
    });
  });

  describe('annotationDetails$', () => {
    it('should return current annotation', async () => {
      const groupDetail = <AnnotationGroup>{
        id: 'id-2',
        annotations: [<Annotation>{ type: 'line', length: 25 }, <Annotation>{ type: 'line', length: 75 }],
      };
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(groupDetail));

      const subject = TestBed.inject(AnnotationsFacade);

      const result = await firstValueFrom(subject.selectedAnnotationGroup$);

      expect(result).toEqual(groupDetail);
    });
  });

  describe('setSelectedAnnotation', () => {
    it('should dispatch a setSelectedAnnotation action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.setSelectedAnnotations(['456']);

      expect(dispatchSpy.mock.lastCall[0]).toEqual(annotationsActions.setSelectedAnnotations(['456'], false));
    });
  });

  describe('clearSelectedAnnotation', () => {
    it('clearSelectedAnnotation should dispatch a clearSelectedAnnotation action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.clearSelectedAnnotations();

      expect(dispatchSpy.mock.lastCall[0]).toEqual(annotationsActions.clearSelectedAnnotations());
    });
  });

  describe('selectedAnnotationWorkspaceDetailScaleChanged', () => {
    it('should dispatch a annotationWorkspaceDetailScaleChanged action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const facade = TestBed.inject(AnnotationsFacade);
      const detailScale = { id: '1', name: '1: 100' };

      facade.selectedAnnotationWorkspaceDetailScaleChanged(<any>detailScale);
      expect(dispatchSpy.mock.lastCall[0]).toEqual(
        annotationsActions.annotationWorkspaceDetailScaleChanged(<any>detailScale)
      );
    });
  });

  describe('scheduleAnnotationGroupUpdate', () => {
    beforeAll(() => {
      jest.useFakeTimers();
    });
    afterAll(() => {
      jest.useRealTimers();
    });

    it('happy', () => {
      const group1 = { id: 'test-group-id1' } as AnnotationGroup;
      const group2 = { id: 'test-group-id2' } as AnnotationGroup;
      fakeSelector(annotationsSelectors.getAnnotationGroups, of([group1, group2]));

      const facade = TestBed.inject(AnnotationsFacade);
      jest.spyOn(facade, 'setPendingAnnotationGroup');
      jest.spyOn(facade, 'commitPendingAnnotationGroupById');

      // @0
      // update 1 (expect commit @1000)
      // => nothing committed yet
      facade.scheduleAnnotationGroupUpdate('test-group-id1', (group) => {
        group.description = 'update1for1';
      });
      expect(group1).toEqual({ id: 'test-group-id1' }); // it should not update reference to state
      expect(group2).toEqual({ id: 'test-group-id2' });
      expect(facade.setPendingAnnotationGroup).toHaveBeenCalledWith({
        id: 'test-group-id1',
        description: 'update1for1',
      });
      expect(facade.commitPendingAnnotationGroupById).not.toHaveBeenCalled();

      (facade.setPendingAnnotationGroup as jest.Mock).mockReset();
      (facade.commitPendingAnnotationGroupById as jest.Mock).mockReset();
      jest.advanceTimersByTime(500);
      // @500
      // update 2 (expect commit @1500)
      // => nothing committed yet
      facade.scheduleAnnotationGroupUpdate('test-group-id2', (group) => {
        group.description = 'update1for2';
      });
      expect(facade.setPendingAnnotationGroup).toHaveBeenCalledWith({
        id: 'test-group-id2',
        description: 'update1for2',
      });
      expect(facade.commitPendingAnnotationGroupById).not.toHaveBeenCalled();

      (facade.setPendingAnnotationGroup as jest.Mock).mockReset();
      (facade.commitPendingAnnotationGroupById as jest.Mock).mockReset();
      jest.advanceTimersByTime(250);
      // @750
      // update 1 again (delay commit by another 1000, expected @1750)
      // => nothing committed yet
      facade.scheduleAnnotationGroupUpdate('test-group-id1', (group) => {
        group.description = 'update2for1';
      });
      expect(facade.setPendingAnnotationGroup).toHaveBeenCalledWith({
        id: 'test-group-id1',
        description: 'update2for1',
      });
      expect(facade.commitPendingAnnotationGroupById).not.toHaveBeenCalled();

      (facade.setPendingAnnotationGroup as jest.Mock).mockReset();
      (facade.commitPendingAnnotationGroupById as jest.Mock).mockReset();
      jest.advanceTimersByTime(750);
      // @1500
      // => expect update 2 to be committed
      expect(facade.commitPendingAnnotationGroupById).toHaveBeenCalledWith('test-group-id2');
      expect(facade.commitPendingAnnotationGroupById).not.toHaveBeenCalledWith('test-group-id1');

      (facade.setPendingAnnotationGroup as jest.Mock).mockReset();
      (facade.commitPendingAnnotationGroupById as jest.Mock).mockReset();
      jest.advanceTimersByTime(250);
      // @1750
      // => expect update 1 to be committed
      expect(facade.commitPendingAnnotationGroupById).toHaveBeenCalledWith('test-group-id1');
    });

    it('should update multiDrawingLink after given update', () => {
      const group1 = { id: 'test-group-id1' } as AnnotationGroup;
      const group2 = { id: 'test-group-id2' } as AnnotationGroup;
      fakeSelector(annotationsSelectors.getAnnotationGroups, of([group1, group2]));

      const facade = TestBed.inject(AnnotationsFacade);
      jest.spyOn(facade, 'setPendingAnnotationGroup');
      jest.spyOn(facade, 'commitPendingAnnotationGroupById');

      jest.spyOn(annotationUpdateHelper, 'afterUpdateGroup_updateMultiDrawingLink').mockImplementation((group) => {
        expect(group.id).toBe('test-group-id1');
        expect(group.description).toBe('updated'); // it's important that multi drawing link update runs after
        group.customDescription = 'multi drawing link updated';
      });

      facade.scheduleAnnotationGroupUpdate('test-group-id1', (group) => {
        group.description = 'updated';
      });

      expect(facade.setPendingAnnotationGroup).toHaveBeenCalledWith({
        id: 'test-group-id1',
        description: 'updated',
        customDescription: 'multi drawing link updated',
      });

      jest.advanceTimersByTime(1000);

      expect(facade.commitPendingAnnotationGroupById).toHaveBeenCalledWith('test-group-id1');
    });

    it('should log error if group does not exist', () => {
      const group1 = { id: 'test-group-id1' } as AnnotationGroup;
      const group2 = { id: 'test-group-id2' } as AnnotationGroup;
      fakeSelector(annotationsSelectors.getAnnotationGroups, of([group1, group2]));

      const facade = TestBed.inject(AnnotationsFacade);
      jest.spyOn(facade, 'setPendingAnnotationGroup');
      jest.spyOn(facade, 'commitPendingAnnotationGroupById');

      facade.scheduleAnnotationGroupUpdate('test-group-id3', (group) => {
        group.description = 'update';
      });

      expect(TestBed.inject(Logger).error).toHaveBeenCalled();
      expect(facade.setPendingAnnotationGroup).not.toHaveBeenCalled();
      expect(facade.commitPendingAnnotationGroupById).not.toHaveBeenCalled();
    });
  });

  describe('scheduleAnnotationGroupsUpdate', () => {
    it('happy', () => {
      const facade = TestBed.inject(AnnotationsFacade);
      jest.spyOn(facade, 'scheduleAnnotationGroupUpdate').mockImplementation();

      const update = () => {};
      facade.scheduleAnnotationGroupsUpdate([{ id: 'group-id-1' }, { id: 'group-id-2' }] as AnnotationGroup[], update);

      expect(facade.scheduleAnnotationGroupUpdate).toHaveBeenCalledTimes(2);
      expect(facade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith('group-id-1', update);
      expect(facade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith('group-id-2', update);
    });
  });

  it('selectedAnnotationLayerId$ should return the layerId of the selected annotation provided by selector from store', () => {
    const expectedLayerId = 'layerId';
    fakeSelector(annotationsSelectors.getSelectedAnnotationLayerId, of(expectedLayerId));

    const subject = TestBed.inject(AnnotationsFacade);
    const emits = [];
    subject.selectedAnnotationLayerId$.subscribe((data) => emits.push(data));
    expect(emits[0]).toEqual(expectedLayerId);
  });

  describe('selectedAnnotationAdderElevationValue', () => {
    it('should return selected annotations adder or elevation value', () => {
      const adderElevation = [12, 11];
      fakeSelector(annotationsSelectors.getSelectedAnnotationsAdderElevation, of(adderElevation));

      const subject = TestBed.inject(AnnotationsFacade);

      const result = subject.selectedAnnotationsAdderElevation();
      expect(result).toEqual(adderElevation);
    });
  });

  describe('setAnnotationsVisibilityByTakeoffId', () => {
    it('should dispatch a setAnnotationsVisibilityByTakeoffId action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const facade = TestBed.inject(AnnotationsFacade);
      const takeOffIdsByDrawingIds: TakeOffIdsByDrawingId[] = [
        {
          drawingId: 'drawingId',
          takeoffIds: ['takeoffId1', 'takeoffId2'],
        },
      ];
      const payload = {
        takeOffIdsByDrawingIds: takeOffIdsByDrawingIds,
        isVisible: false,
      };

      facade.setAnnotationsVisibilityByTakeoffId(takeOffIdsByDrawingIds, false);
      expect(dispatchSpy.mock.lastCall[0]).toEqual(annotationsActions.setAnnotationsVisibilityByTakeoffId(payload));
    });
  });

  describe('setAnnotationsVisibilityByGroupIds', () => {
    it('should dispatch a setAnnotationsVisibilityByGroupIds action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const facade = TestBed.inject(AnnotationsFacade);

      const groupIds: string[] = ['groupId1', 'groupId2'];
      const payload = {
        groupIds: groupIds,
        isVisible: false,
      };

      facade.setAnnotationsVisibilityByGroupIds(groupIds, false);
      expect(dispatchSpy.mock.lastCall[0]).toEqual(annotationsActions.setAnnotationsVisibilityByGroupIds(payload));
    });
  });

  describe('manuallyAlignDrawings', () => {
    it('should dispatch a manuallyAlignDrawings action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.manuallyAlignDrawings([{ key: 'a', value: 456 }]);
      expect(dispatchSpy.mock.lastCall[0]).toEqual(
        annotationsActions.manuallyAlignDrawings([{ key: 'a', value: 456 }])
      );
    });
  });

  describe('automaticallyAlignDrawings', () => {
    it('should dispatch a automaticallyAlignDrawings action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.automaticallyAlignDrawings('a', 'b', 1, 2, '[1,2,3,4,5]', -90);
      expect(dispatchSpy.mock.lastCall[0]).toEqual(
        annotationsActions.automaticallyAlignDrawings('a', 'b', 1, 2, '[1,2,3,4,5]', -90)
      );
    });

    it('should dispatch a automaticallyAlignDrawings action and set the matrix and rotation to default values if not set', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.automaticallyAlignDrawings('a', 'b', 1, 2);
      expect(dispatchSpy.mock.lastCall[0]).toEqual(
        annotationsActions.automaticallyAlignDrawings('a', 'b', 1, 2, null, 0)
      );
    });
  });

  describe('resetDrawingCompareMatrix', () => {
    it('should dispatch a resetDrawingCompareMatrix action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.resetDrawingCompareMatrix();
      expect(dispatchSpy.mock.lastCall[0]).toEqual(annotationsActions.resetDrawingCompareMatrix());
    });
  });

  describe('filterTakeoffIds$', () => {
    it('should return []', (done) => {
      fakeSelector(annotationsSelectors.getFilterTakeoffIds, of([]));

      const subject = TestBed.inject(AnnotationsFacade);

      subject.filterTakeoffIds$.subscribe((filterTakeoffIds) => {
        expect(filterTakeoffIds).toEqual([]);
        done();
      });
    });
  });

  describe('anyFilterTakeoffIds$', () => {
    [true, false].forEach((value) => {
      it(`should return ${value}`, (done) => {
        fakeSelector(annotationsSelectors.getAnyFilterTakeoffIds, of(value));

        const subject = TestBed.inject(AnnotationsFacade);

        subject.anyFilterTakeoffIds$.subscribe((anyFilterTakeoffIds) => {
          expect(anyFilterTakeoffIds).toBe(value);
          done();
        });
      });
    });
  });

  describe('baseFilters$', () => {
    it('should return {}', (done) => {
      fakeSelector(annotationsSelectors.getBaseFilters, of({} as AnnotationFilterState));

      const subject = TestBed.inject(AnnotationsFacade);

      subject.baseFilters$.subscribe((baseFilters) => {
        expect(baseFilters).toEqual({} as AnnotationFilterState);
        done();
      });
    });
  });
  describe('filterableAnnotationGroups$', () => {
    it('should return []', (done) => {
      fakeSelector(annotationsSelectors.getFilterableAnnotationGroups, of([] as AnnotationGroup[]));

      const subject = TestBed.inject(AnnotationsFacade);

      subject.filterableAnnotationGroups$.subscribe((filterableAnnotationGroups) => {
        expect(filterableAnnotationGroups).toEqual([] as AnnotationGroup[]);
        done();
      });
    });

    it('should return filterable annotation groups', (done) => {
      const annotationGroups = [
        { id: '1', drawingId: 'drawingId', annotations: [{ id: '1' }] },
        { id: '2', drawingId: 'drawingId', annotations: [{ id: '2' }] },
      ] as AnnotationGroup[];
      fakeSelector(annotationsSelectors.getFilterableAnnotationGroups, of(annotationGroups));

      const subject = TestBed.inject(AnnotationsFacade);

      subject.filterableAnnotationGroups$.subscribe((filterableAnnotationGroups) => {
        expect(filterableAnnotationGroups).toEqual(annotationGroups);
        done();
      });
    });
  });

  describe('filteredAnnotationGroups$', () => {
    it('should return []', (done) => {
      fakeSelector(annotationsSelectors.getFilteredAnnotationGroups, of([] as AnnotationGroup[]));

      const subject = TestBed.inject(AnnotationsFacade);

      subject.filteredAnnotationGroups$.subscribe((filteredAnnotationGroups) => {
        expect(filteredAnnotationGroups).toEqual([] as AnnotationGroup[]);
        done();
      });
    });
  });

  describe('linkAnnotationGroup', () => {
    it('should dispatch linkAnnotationGroup', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      subject.linkAnnotationGroup('groupId', 'takeoffId');

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.linkAnnotationGroup({ groupId: 'groupId', takeoffId: 'takeoffId' })
      );
    });
  });

  describe('unlinkTakeoffs', () => {
    it('should dispatch an action to unlink takeoff annotations', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      subject.unlinkTakeoffs([{ takeoffId: 'takeoffId', groupId: 'groupId' }]);

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.unlinkTakeoffs({ unlinkTakeoffIds: [{ takeoffId: 'takeoffId', groupId: 'groupId' }] })
      );
    });
  });

  describe('saveLinkedViewAnnotations', () => {
    it('should dispatch an action to save linked view annotations', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      subject.saveLinkedViewAnnotations(<any>[{ id: '123' }, { id: '456' }]);

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.saveLinkedViewAnnotations(<any>[{ id: '123' }, { id: '456' }])
      );
    });
  });

  describe('updateLinkedViewAnnotation', () => {
    it('should dispatch an action to update a linked view annotation', () => {
      const linkedView: AnnotationGroup = {
        id: '12345',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: <any>[{ id: 'test' }],
        order: 1,
      };

      const viewport = {
        a: 1.5,
        b: 0,
        c: 0,
        d: 1.5,
        tx: 259.43,
        ty: -1456.78,
      };

      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      subject.updateLinkedViewAnnotation(linkedView, viewport);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.updateLinkedViewAnnotation(linkedView, viewport));
    });
  });

  describe('deleteLinkedViewAnnotations', () => {
    it('should dispatch an action to delete linked view annotations', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      subject.deleteLinkedViewAnnotations(<any>[{ id: '123' }, { id: '456' }]);

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.deleteLinkedViewAnnotations(<any>[{ id: '123' }, { id: '456' }])
      );
    });
  });

  describe('updateDescriptionsByTakeoffIds', () => {
    it('should dispatch an action to update descriptions on annotations groups by takeoffIds', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      const descriptionsByTakeoffIds: DescriptionByTakeoffIds[] = [
        {
          takeoffIds: ['takeoffId_1', 'takeoffId_2'],
          description: 'description-1',
        },
        {
          takeoffIds: ['takeoffId_3', 'takeoffId_4'],
          description: 'description-2',
        },
      ];

      subject.updateDescriptionsByTakeoffIds(descriptionsByTakeoffIds);

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.updateDescriptionsByTakeoffIds(descriptionsByTakeoffIds)
      );
    });
  });

  describe('toggleAnnotationDetailsPanel', () => {
    it('should dispatch action to toggle annotation details panel', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      subject.toggleAnnotationDetailsPanel();
      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.toggleAnnotationDetailsPanel());
    });
  });

  describe('toggleEstimationFilters', () => {
    it('should dispatch action to toggle annotation estimation filters off', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      subject.toggleEstimatingFilters(false);
      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.toggleEstimatingFilters(false));
    });
  });

  describe('updateCurrentAdderOrElevationValue', () => {
    it('should dispatch action to update current adder or elevation value', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      subject.updateCurrentAdderOrElevationValue(25.56);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.updateCurrentAdderOrElevationValue(25.56));
    });
  });

  describe('handleGroupDeletion', () => {
    it('should dispatch an action to delete an annotation group by id', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      const groupId = 'groupId';
      const group: AnnotationGroup = {
        id: 'groupId',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: [{ id: 'test' } as Annotation],
        order: 1,
      };
      subject.annotationGroups = signal([group]);

      subject.handleGroupDeletion(groupId);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.deleteAnnotationGroupById('groupId'));
    });

    it('should dispatch an action with linked groups that should be handled at app level', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      const groupId = 'groupId';
      const linkedView: AnnotationGroup = {
        id: 'groupId',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: [{ id: 'test', takeoffId: 'takeoffId' } as Annotation],
        order: 1,
      };
      subject.annotationGroups = signal([linkedView]);

      subject.handleGroupDeletion(groupId);

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.linkedAnnotationGroupsDeletionRequiresHandling(linkedView)
      );
    });
  });

  describe('deleteAnnotationGroupsByItemIds', () => {
    it('should dispatch an action to delete the list of annotations group by its id', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      subject.deleteAnnotationGroupsByItemIds(['123456']);

      expect(dispatchSpy.mock.lastCall[0]).toEqual(annotationsActions.deleteAnnotationGroupsByItemIds(['123456']));
    });
  });

  describe('selectionFromExternal$', () => {
    it('should return the selection from external', () => {
      fakeSelector(annotationsSelectors.getSelectionFromExternal, of(true));

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.selectionFromExternal$.subscribe((result) => emits.push(result));
      expect(emits[0]).toBeTruthy();
    });
  });

  describe('setOrderAndSaveAnnotationGroups', () => {
    it('should dispatch an action to set order and save annotation groups', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      const groupIds = ['testGroupId0', 'testGroupId1'];
      const orderDirection = 'front';

      subject.setOrderAndSaveAnnotationGroups(groupIds, orderDirection);

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.setOrderAndSaveAnnotationGroups(groupIds, orderDirection)
      );
    });
  });

  describe('handleGroupPersistence', () => {
    it('should dispatch an action to handle linked groups to create persistence', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToSave: [annotationGroup],
      } as AnnotationGroupPersistenceData;

      subject.handleGroupPersistence(annotationGroupPersistenceData);

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.linkedAnnotationGroupsPersistenceRequiresHandling(annotationGroupPersistenceData)
      );
    });

    it('should dispatch an action to handle linked groups to create persistence', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToSave: [annotationGroup],
      } as AnnotationGroupPersistenceData;

      subject.handleGroupPersistence(annotationGroupPersistenceData);

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.linkedAnnotationGroupsPersistenceRequiresHandling(annotationGroupPersistenceData)
      );
    });

    it('should persist groups to create directly', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToSave: [annotationGroup],
      } as AnnotationGroupPersistenceData;

      jest.spyOn(subject, 'persistGroups').mockImplementation();

      subject.handleGroupPersistence(annotationGroupPersistenceData);

      expect(dispatchSpy).not.toHaveBeenCalled();
      expect(subject.persistGroups).toHaveBeenCalled();
    });
  });

  describe('persistGroups', () => {
    it('should call saveAnnotationGroupsByAction for groups to save', () => {
      const subject = TestBed.inject(AnnotationsFacade);
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToSave: [annotationGroup],
        groupIdsToDelete: [],
        actionType: ActionType.split,
      } as AnnotationGroupPersistenceData;

      jest.spyOn(subject, 'saveAnnotationGroupsByAction').mockImplementation();

      subject.persistGroups(annotationGroupPersistenceData);

      expect(subject.saveAnnotationGroupsByAction).toHaveBeenCalledWith([
        {
          annotationGroup: annotationGroup,
          actionType: annotationGroupPersistenceData.actionType,
          crudOperation: CrudOperation.save,
        },
      ] as AnnotationGroupSaveObject[]);
    });

    it('should call saveAnnotationGroupsByAction for group ids to delete', () => {
      const subject = TestBed.inject(AnnotationsFacade);
      const idsToDelete = ['id'];
      const groupsToDelete = { id: idsToDelete[0], annotations: [] } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToSave: [],
        groupIdsToDelete: idsToDelete,
        actionType: ActionType.split,
      } as AnnotationGroupPersistenceData;

      jest.spyOn(subject, 'saveAnnotationGroupsByAction').mockImplementation();

      subject.persistGroups(annotationGroupPersistenceData);

      expect(subject.saveAnnotationGroupsByAction).toHaveBeenCalledWith([
        {
          annotationGroup: groupsToDelete,
          actionType: annotationGroupPersistenceData.actionType,
          crudOperation: CrudOperation.delete,
        },
      ] as AnnotationGroupSaveObject[]);
    });
  });

  describe('updateFilterTakeoffIds', () => {
    it('should dispatch an action to update the filter takeoff ids', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);
      const takeoffIds = ['takeoff-id-1', 'takeoff-id-2'];

      subject.updateFilterTakeoffIds(takeoffIds);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.updateFilterTakeoffIds(takeoffIds));
    });
  });

  describe('updateAnnotationBaseFilters', () => {
    it('should dispatch an action to update the base filters', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);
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

      subject.updateAnnotationBaseFilters(baseFilters);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.updateAnnotationBaseFilters(baseFilters));
    });
  });

  describe('commitPendingAnnotationGroupsByMultiPageId', () => {
    it('should dispatch commitPendingAnnotationGroupsByMultiPageId', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      subject.commitPendingAnnotationGroupsByMultiPageId('multiPageId');

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.commitPendingAnnotationGroupsByMultiPageId('multiPageId')
      );
    });
  });

  describe('discardPendingAnnotationGroupsByMultiPageId', () => {
    it('should dispatch discardPendingAnnotationGroupsByMultiPageId', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch').mockImplementation();
      const subject = TestBed.inject(AnnotationsFacade);

      subject.discardPendingAnnotationGroupsByMultiPageId('multiPageId');

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.discardPendingAnnotationGroupsByMultiPageId('multiPageId')
      );
    });
  });

  function expectObservableNotToEmit<T>(observable: Observable<T>) {
    observable.subscribe((result) => {
      throw `Expected observable not to emit, but it emitted ${JSON.stringify(result)}`;
    });
    tick(1);
  }
});
