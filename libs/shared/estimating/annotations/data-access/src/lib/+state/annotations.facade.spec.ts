import { signal } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import {
  ActionType,
  Annotation,
  AnnotationFilterState,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  CrudOperation,
  DescriptionByTakeoffIds,
  MeasurementReportRequest,
  TakeOffIdsByDrawingId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MemoizedSelector, Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import { take } from 'rxjs/operators';
import * as annotationsActions from './annotations.actions';
import { AnnotationsFacade } from './annotations.facade';
import { AnnotationsSelectors } from './annotations.selectors';
import { AnnotationGroupPersistenceData } from '@hcworkspace/shared/estimating/annotations/api';

describe('AnnotationsFacade', () => {
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationsSelectors: AnnotationsSelectors;
  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let estimatesApi: EstimatesApi;

  beforeEach(() => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor);
    spyOnAllFunctions(annotationQuantityProcessor);
    (annotationQuantityProcessor.getGroupQuantities as jasmine.Spy).and.returnValue({
      countedLength: 12.3456789,
      totalSegments: 2,
      countedSegments: 1,
      totalLength: 23.45678,
      countedCount: 3,
      totalCount: 4,
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedSubJob$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessor },
        { provide: EstimatesApi, useValue: estimatesApi },
        AnnotationsFacade,
        provideMockStore(),
      ],
    });

    // Use an actual instance of AnnotationsSelectors in order to verify in the `fakeSelectors` method that the
    // selectors are being called and mock the returned values of those.
    annotationsSelectors = TestBed.inject(AnnotationsSelectors);
  });

  function fakeSelector<T>(selector: MemoizedSelector<any, T>, fakeResult: Observable<T>) {
    fakeSelectors([[selector, fakeResult]]);
  }

  function fakeSelectors(selectorAndResultsPair: SelectorAndResultsPair<any>[]) {
    const mockStore = TestBed.inject(Store);
    (mockStore.select as jasmine.Spy).and.callFake((_selector) => {
      const item = selectorAndResultsPair.find((x) => x[0] === _selector);
      if (item) {
        return item[1];
      }
      return EMPTY;
    });
    (mockStore.selectSignal as jasmine.Spy).and.callFake((_selector) => {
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
    spyOn(mockStore, 'select');
    spyOn(mockStore, 'selectSignal');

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
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.setCurrentAnnotationGroup(null);

      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.setCurrentAnnotationGroup(null));
    });
  });

  describe('resetCurrentAnnotationGroup', () => {
    it('should dispatch an action to reset the current annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.resetCurrentAnnotationGroup();

      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.resetCurrentAnnotationGroup());
    });
  });

  describe('updateAnnotationGroup', () => {
    it('should dispatch an action to update an annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.updateAnnotationGroup(<any>{ id: '12345' });

      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.updateAnnotationGroup(<any>{ id: '12345' }));
    });
  });

  describe('loadAnnotationsForDrawing', () => {
    it('should dispatch an action to load the annotations for a drawing', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      subject.loadAnnotationsForDrawing(null);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.loadDrawingAnnotations(null));
    });
  });

  describe('deleteAnnotationGroupByEstimateLineItemId', () => {
    it('should dispatch an action to delete the annotations for an estimate line item', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.deleteAnnotationGroupByEstimateLineItemId('123456');

      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(
        annotationsActions.deleteAnnotationGroupByEstimateLineItemId('123456')
      );
    });
  });

  describe('deleteAnnotationGroupById', () => {
    it('should dispatch an action to delete the annotations group by its id', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.deleteAnnotationGroupById('123456');

      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.deleteAnnotationGroupById('123456'));
    });
  });

  describe('saveNonTakeoffAnnotations', () => {
    it('should dispatch an action to save a non-takeoff annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      const expected = <any>{ id: 'test' };

      subject.saveNonTakeoffAnnotations(expected);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.saveNonTakeoffAnnotations(expected));
    });
  });

  describe('saveAnnotationGroups', () => {
    it('should dispatch an action to save a split annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      const expected = <any>{ id: 'test' };

      subject.saveAnnotationGroups(expected);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.saveAnnotationGroups(expected));
    });
  });

  describe('setPendingAnnotationGroup', () => {
    it('should dispatch an action to set a pending annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      const expected = <AnnotationGroup>{ id: 'test' };

      subject.setPendingAnnotationGroup(expected);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.setPendingAnnotationGroup(expected));
    });
  });

  describe('commitPendingAnnotationGroup', () => {
    it('should dispatch commitPendingAnnotationGroup with patched group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      const pendingAnnotationGroup = {
        id: 'group-id',
        description: 'original description',
        customDescription: 'original custom description',
      } as AnnotationGroup;
      subject.pendingAnnotationGroupsById$ = of({ 'group-id': pendingAnnotationGroup });

      subject.commitPendingAnnotationGroup('group-id', (group) => {
        group.customDescription = 'patched custom description';
      });

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.commitPendingAnnotationGroup({
          id: 'group-id',
          description: 'original description',
          customDescription: 'patched custom description',
        } as AnnotationGroup)
      );
    });

    it('should not dispatch if pending group to be patched does not exist', () => {
      // just error handling, should not happen

      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      spyOn(console, 'error').and.callThrough();

      subject.pendingAnnotationGroupsById$ = of({
        // no pending groups
      });

      subject.commitPendingAnnotationGroup('group-id', (group) => {
        group.customDescription = 'patched custom description';
      });

      expect(dispatchSpy).not.toHaveBeenCalled();
    });
  });

  describe('discardPendingAnnotationGroup', () => {
    it('should dispatch an action to discard a pending annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      const expected = 'test-string';

      subject.discardPendingAnnotationGroup(expected);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.discardPendingAnnotationGroup(expected));
    });
  });

  describe('splitSaveAnnotationGroups', () => {
    it('should dispatch an action to save a split annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      const expected = <any>{ id: 'test' };

      subject.splitSaveAnnotationGroups(expected);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.splitSaveAnnotationGroups(expected));
    });
  });

  describe('mergeSaveAnnotationGroups', () => {
    it('should dispatch an action to save a split annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      const expected = <any>{ id: 'test' };

      subject.mergeSaveAnnotationGroups(expected);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.mergeSaveAnnotationGroups(expected));
    });
  });

  describe('saveAnnotationGroupsByAction', () => {
    it('should not dispatch an action if annotation group is empty', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      const annotationGroups = [] as AnnotationGroupSaveObject[];

      subject.saveAnnotationGroupsByAction(annotationGroups);

      expect(dispatchSpy).not.toHaveBeenCalled();
    });
    it('should dispatch an action to save a split annotation group if action type is split', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      const annotationGroups = [
        { annotationGroup: { id: 'test' } as AnnotationGroup, actionType: ActionType.split },
      ] as AnnotationGroupSaveObject[];

      subject.saveAnnotationGroupsByAction(annotationGroups);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.splitSaveAnnotationGroups(annotationGroups));
    });

    it('should dispatch an action to save a merge annotation group if action type is merge', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      const annotationGroups = [
        { annotationGroup: { id: 'test' } as AnnotationGroup, actionType: ActionType.merge },
      ] as AnnotationGroupSaveObject[];

      subject.saveAnnotationGroupsByAction(annotationGroups);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.mergeSaveAnnotationGroups(annotationGroups));
    });

    it('should dispatch an action to delete linked views if action type is delete linkedViewDelete', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      const annotationGroups = [
        { annotationGroup: { id: 'test' } as AnnotationGroup, actionType: ActionType.linkedViewDelete },
      ] as AnnotationGroupSaveObject[];

      subject.saveAnnotationGroupsByAction(annotationGroups);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.deleteLinkedViewAnnotations(annotationGroups));
    });

    [{ actionType: ActionType.addPoint }, { actionType: ActionType.linkedViewUpdate }].forEach((testCase) => {
      it(`should dispatch an action to save annotation group if action type is ${testCase.actionType}`, () => {
        const storeStub = TestBed.inject(Store);
        const dispatchSpy = spyOn(storeStub, 'dispatch');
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
    it('updateAnnotationsScale should dispatch a updateAnnotationScale action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const mockDrawingId = 'drawing-id';
      const mockMultiplier = 0.5;
      const facade = TestBed.inject(AnnotationsFacade);
      facade.updateAnnotationsScale(mockDrawingId, mockMultiplier);
      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.updateAnnotationScale(mockDrawingId, mockMultiplier));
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

  describe('annotationQtyOrLinkChanged$', () => {
    it('should emit if no group was replaced', (done) => {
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

      subject.annotationQtyOrLinkChanged$.subscribe((result) => {
        expect(result.changedAnnotationGroupIds).toEqual([savedGroup0.id]);
        done();
      });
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
        (annotationQuantityProcessor.areQuantitiesEqual as jasmine.Spy).and.returnValue(true);

        const subject = TestBed.inject(AnnotationsFacade);

        spyOn(console, 'error').and.callThrough();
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
        (annotationQuantityProcessor.areQuantitiesEqual as jasmine.Spy).and.returnValue(false);

        const subject = TestBed.inject(AnnotationsFacade);

        spyOn(console, 'error').and.callThrough();
        expectObservableNotToEmit(subject.annotationQtyOrLinkChanged$);
        expect(console.error).toHaveBeenCalledWith('Failed to find saved group by id among current annotation groups.');
      }));

      it('should emit if group quantities are equal and but takeoff ids are not', (done) => {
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
        (annotationQuantityProcessor.areQuantitiesEqual as jasmine.Spy).and.returnValue(true);

        const subject = TestBed.inject(AnnotationsFacade);

        subject.annotationQtyOrLinkChanged$.subscribe((result) => {
          expect(result.changedAnnotationGroupIds).toEqual([savedGroup0.id]);
          done();
        });
      });

      it('should emit if group takeoff ids are equal and but quantities are not', (done) => {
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
        (annotationQuantityProcessor.areQuantitiesEqual as jasmine.Spy).and.returnValue(false);

        const subject = TestBed.inject(AnnotationsFacade);

        subject.annotationQtyOrLinkChanged$.subscribe((result) => {
          expect(result.changedAnnotationGroupIds).toEqual([savedGroup0.id]);
          done();
        });
      });
    });
  });

  describe('currentAnnotationLinkedQty$', () => {
    it('should return undefined if currentAnnotation is null', (done) => {
      const group = null as AnnotationGroup;
      fakeSelector(annotationsSelectors.getCurrentAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.currentAnnotationLinkedQty$.subscribe((result) => {
        expect(result).toBeUndefined();
        done();
      });
    });

    it('should return undefined if currentAnnotation is not linked', (done) => {
      const group = {
        estimateLineItemId: null,
        annotations: [],
      } as AnnotationGroup;
      fakeSelector(annotationsSelectors.getCurrentAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.currentAnnotationLinkedQty$.subscribe((result) => {
        expect(result).toBeUndefined();
        done();
      });
    });

    it('should return undefined if currentAnnotation has no annotations', (done) => {
      const group = {
        estimateLineItemId: 'test-takeoff-id',
        annotations: null,
      } as AnnotationGroup;
      fakeSelector(annotationsSelectors.getCurrentAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.currentAnnotationLinkedQty$.subscribe((result) => {
        expect(result).toBeUndefined();
        done();
      });
    });

    it('should return counted length and counted count', (done) => {
      const group = {
        estimateLineItemId: 'test-takeoff-id',
        annotations: [],
      } as AnnotationGroup;
      fakeSelector(annotationsSelectors.getCurrentAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.currentAnnotationLinkedQty$.subscribe((result) => {
        expect(result).toEqual(jasmine.objectContaining({ countedLength: 12.3456789, countedCount: 3 }));
        done();
      });
    });
  });

  describe('annotationGroupType$', () => {
    it('should return current annotation Type', () => {
      fakeSelector(annotationsSelectors.getAnnotationGroupType, of('test-type'));

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.annotationGroupType$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual('test-type');
    });
  });

  describe('annotationLength$', () => {
    it('should return undefined when no group is selected', (done) => {
      const group = undefined as AnnotationGroup;
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.annotationLength$.subscribe((result) => {
        expect(result).toBeUndefined();
        done();
      });
    });

    [AnnotationGroupType.dimension, AnnotationGroupType.lengthTakeoff].forEach((groupType) =>
      it(`if selected group is ${groupType}, should return counted length with 2 decimals`, (done) => {
        const group = {
          annotations: [{ groupType }],
        } as AnnotationGroup;
        fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

        const subject = TestBed.inject(AnnotationsFacade);
        subject.annotationLength$.subscribe((result) => {
          expect(result).toEqual(12.35);
          done();
        });
      })
    );

    it(`should return undefined if groupType is not dimensionLine or connectedLine`, (done) => {
      const group = {
        annotations: [{}],
      } as AnnotationGroup;

      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.annotationLength$.subscribe((result) => {
        expect(result).toBeUndefined();
        done();
      });
    });
  });

  describe('annotationCount$', () => {
    it('if selected group is countable, should return its counted count and total count', (done) => {
      (annotationObjectInfo.isCountable as jasmine.Spy).and.returnValue(true);
      const group = {
        annotations: [],
      } as AnnotationGroup;
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.annotationCount$.subscribe((result) => {
        expect(result).toEqual({ counted: 3, totalCount: 4 });
        done();
      });
    });

    it('if selected group is NOT countable, should return undefined', (done) => {
      (annotationObjectInfo.isCountable as jasmine.Spy).and.returnValue(false);
      const group = {
        annotations: [],
      } as AnnotationGroup;
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.annotationCount$.subscribe((result) => {
        expect(result).toBeUndefined();
        done();
      });
    });

    it('if selected group is null, should return undefined', (done) => {
      const group = null as AnnotationGroup;
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.annotationCount$.subscribe((result) => {
        expect(result).toEqual(undefined);
        done();
      });
    });
  });

  describe('selectedGroupAdderInfo$', () => {
    it('happy', (done) => {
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
      subject.selectedGroupAdderInfo$.pipe(take(1)).subscribe((result) => {
        expect(result.adders).toEqual([
          { value: 1, count: 2 },
          { value: 5, count: 1 },
        ]);
        expect(result.countedLengthWithoutAdders).toEqual(5.35);
        done();
      });
    });

    it('should return undefined if there are no adders', (done) => {
      fakeSelector(annotationsSelectors.getSelectedGroupAdders, of([]));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.selectedGroupAdderInfo$.pipe(take(1)).subscribe((result) => {
        expect(result).toBeUndefined();
        done();
      });
    });
  });

  describe('selectedAnnotationSegmentsCount$', () => {
    it('should return segments of a selected connected line', (done) => {
      const group = {
        annotations: [{ groupType: AnnotationGroupType.lengthTakeoff }],
      } as AnnotationGroup;
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.selectedAnnotationSegmentsCount$.subscribe((result) => {
        expect(result).toEqual({ countedSegments: 1, totalCount: 2 });
        done();
      });
    });

    it(`if selected group is null or groupType is NOT ${AnnotationGroupType.lengthTakeoff}, should return 0`, (done) => {
      const group = null as AnnotationGroup;
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.selectedAnnotationSegmentsCount$.subscribe((result) => {
        expect(result).toEqual({ countedSegments: 0, totalCount: 0 });
        done();
      });
    });

    it(`if groupType is NOT ${AnnotationGroupType.lengthTakeoff}, should return 0`, (done) => {
      const group = {
        annotations: [{ groupType: 'not_' + AnnotationGroupType.lengthTakeoff }],
      } as AnnotationGroup;
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.selectedAnnotationSegmentsCount$.subscribe((result) => {
        expect(result).toEqual({ countedSegments: 0, totalCount: 0 });
        done();
      });
    });
  });

  describe('annotationSegmentsCount$', () => {
    it('should return undefined when no group is selected', (done) => {
      const group = undefined as AnnotationGroup;
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.annotationLength$.subscribe((result) => {
        expect(result).toBeUndefined();
        done();
      });
    });
  });

  describe('annotationDetails$', () => {
    it('should return current annotation', () => {
      const groupDetail = <AnnotationGroup>{
        id: 'id-2',
        annotations: [<Annotation>{ type: 'line', length: 25 }, <Annotation>{ type: 'line', length: 75 }],
      };
      fakeSelector(annotationsSelectors.getSelectedAnnotationGroup, of(groupDetail));

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.selectedAnnotationGroup$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(groupDetail);
    });
  });

  describe('setSelectedAnnotation', () => {
    it('should dispatch a setSelectedAnnotation action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.setSelectedAnnotations(['456']);

      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.setSelectedAnnotations(['456'], false));
    });
  });

  describe('clearSelectedAnnotation', () => {
    it('clearSelectedAnnotation should dispatch a clearSelectedAnnotation action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.clearSelectedAnnotations();

      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.clearSelectedAnnotations());
    });
  });

  describe('selectedAnnotationStyleChanged', () => {
    it('should dispatch a annotationJobStyleChanged action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.selectedAnnotationJobStyleChanged('id-1');
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.annotationJobStyleChanged('id-1'));
    });
  });

  describe('includeInCount', () => {
    it('includeInCount should dispatch a includeInCount action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      facade.includeInCount(true);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.includeInCount(true));
    });
  });

  describe('includeInLength', () => {
    it('includeInLength should dispatch a includeInLength action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      facade.includeInLength(true);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.includeInLength(true));
    });
  });

  describe('selectedAnnotationWorkspaceLabelChanged', () => {
    it('should dispatch a annotationWorkspaceLabelChanged action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      const label = 'workspace test';

      facade.selectedAnnotationWorkspaceLabelChanged(label);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.annotationWorkspaceLabelChanged(label));
    });
  });

  describe('selectedAnnotationWorkspaceDetailScaleChanged', () => {
    it('should dispatch a annotationWorkspaceDetailScaleChanged action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      const detailScale = { id: '1', name: '1: 100' };

      facade.selectedAnnotationWorkspaceDetailScaleChanged(<any>detailScale);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(
        annotationsActions.annotationWorkspaceDetailScaleChanged(<any>detailScale)
      );
    });
  });

  describe('selectedAnnotationNoteTextChanged', () => {
    it('should dispatch a annotationNoteTextChanged action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      const text = 'test';

      facade.selectedAnnotationNoteTextChanged(text);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.annotationNoteTextChanged(text));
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

  describe('selectedAnnotationLayerChanged', () => {
    it('should dispatch a annotationLayerChanged action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.selectedAnnotationLayerChanged('id-1');
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.annotationLayerChanged('id-1'));
    });
  });

  describe('selectedAnnotationAdderElevationChanged', () => {
    it('should dispatch a annotationAdderElevationValueChanged action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      const value = 12;

      facade.selectedAnnotationAdderElevationChanged(value, 'adder');
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(
        annotationsActions.annotationAdderElevationValueChanged(value, 'adder')
      );
    });
  });

  describe('selectedAnnotationAdderElevationValue$', () => {
    it('should return selected annotations adder or elevation value', () => {
      const adderElevation = [12, 11];
      fakeSelector(annotationsSelectors.getSelectedAnnotationsAdderElevation, of(adderElevation));

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.selectedAnnotationsAdderElevation$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(adderElevation);
    });
  });

  describe('setAnnotationsVisibilityByTakeoffId', () => {
    it('should dispatch a setAnnotationsVisibilityByTakeoffId action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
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
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.setAnnotationsVisibilityByTakeoffId(payload));
    });
  });

  describe('setAnnotationsVisibilityByGroupIds', () => {
    it('should dispatch a setAnnotationsVisibilityByGroupIds action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);

      const groupIds: string[] = ['groupId1', 'groupId2'];
      const payload = {
        groupIds: groupIds,
        isVisible: false,
      };

      facade.setAnnotationsVisibilityByGroupIds(groupIds, false);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.setAnnotationsVisibilityByGroupIds(payload));
    });
  });

  describe('manuallyAlignDrawings', () => {
    it('should dispatch a manuallyAlignDrawings action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.manuallyAlignDrawings([{ key: 'a', value: 456 }]);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(
        annotationsActions.manuallyAlignDrawings([{ key: 'a', value: 456 }])
      );
    });
  });

  describe('automaticallyAlignDrawings', () => {
    it('should dispatch a automaticallyAlignDrawings action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.automaticallyAlignDrawings('a', 'b', 1, 2, '[1,2,3,4,5]', -90);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(
        annotationsActions.automaticallyAlignDrawings('a', 'b', 1, 2, '[1,2,3,4,5]', -90)
      );
    });

    it('should dispatch a automaticallyAlignDrawings action and set the matrix and rotation to default values if not set', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.automaticallyAlignDrawings('a', 'b', 1, 2);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(
        annotationsActions.automaticallyAlignDrawings('a', 'b', 1, 2, null, 0)
      );
    });
  });

  describe('resetDrawingCompareMatrix', () => {
    it('should dispatch a resetDrawingCompareMatrix action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.resetDrawingCompareMatrix();
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.resetDrawingCompareMatrix());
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
      const dispatchSpy = spyOn(storeStub, 'dispatch');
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
      const dispatchSpy = spyOn(storeStub, 'dispatch');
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
      const dispatchSpy = spyOn(storeStub, 'dispatch');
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
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.updateLinkedViewAnnotation(linkedView, viewport);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.updateLinkedViewAnnotation(linkedView, viewport));
    });
  });

  describe('deleteLinkedViewAnnotations', () => {
    it('should dispatch an action to delete linked view annotations', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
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
      const dispatchSpy = spyOn(storeStub, 'dispatch');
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

  describe('updateAnnotationProperties', () => {
    it('should dispatch updateAnnotationProperties', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.updateAnnotationProperties({ groupId: 'test-group-id', baseFill: 'pink' });

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.updateAnnotationProperties({ groupId: 'test-group-id', baseFill: 'pink' })
      );
    });
  });

  describe('pinAnnotationDetailsPanel', () => {
    it('should dispatch action to pin the annotation details panel', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.pinAnnotationDetailsPanel(true);
      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.pinAnnotationDetailsPanel(true));
    });
  });

  describe('toggleAnnotationDetailsPanel', () => {
    it('should dispatch action to toggle annotation details panel', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.toggleAnnotationDetailsPanel(true);
      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.toggleAnnotationDetailsPanel(true));
    });
  });

  describe('toggleEstimationFilters', () => {
    it('should dispatch action to toggle annotation estimation filters off', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.toggleEstimatingFilters(false);
      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.toggleEstimatingFilters(false));
    });
  });

  describe('getMeasurementReportData', () => {
    it('should dispatch action to get measurement report data', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      const measurementReportRequestObject: MeasurementReportRequest = {
        estimateId: '1234',
        drawings: {
          ['drawingId1']: { name: 'Drawing1', unitOfMeasure: 'Feet' },
          ['drawingId2']: { name: 'Drawing2', unitOfMeasure: 'Metric' },
        },
        layers: { ['layerId1']: 'Layer1', ['layerId2']: 'Layer2' },
      };
      const estimateName = 'estimateName';

      subject.getMeasurementReportData(measurementReportRequestObject, estimateName);

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.getMeasurementReportData(measurementReportRequestObject, estimateName)
      );
    });
  });

  describe('updateCurrentAdderOrElevationValue', () => {
    it('should dispatch action to update current adder or elevation value', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.updateCurrentAdderOrElevationValue(25.56);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.updateCurrentAdderOrElevationValue(25.56));
    });
  });

  describe('deleteAnnotationGroupsByItemIds', () => {
    it('should dispatch an action to delete the list of annotations group by its id', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.deleteAnnotationGroupsByItemIds(['123456']);

      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.deleteAnnotationGroupsByItemIds(['123456']));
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
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      const groupIds = ['testGroupId0', 'testGroupId1'];
      const orderDirection = 'front';

      subject.setOrderAndSaveAnnotationGroups(groupIds, orderDirection);

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.setOrderAndSaveAnnotationGroups(groupIds, orderDirection)
      );
    });
  });

  describe('promptDeleteLinkedGroup', () => {
    it('should dispatch an action to prompt delete linked group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.promptDeleteLinkedGroup('groupId');

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.promptDeleteLinkedGroupId('groupId'));
    });
  });

  describe('deleteLinkedGroupCancelled', () => {
    it('should dispatch an action to cancel delete linked group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.cancelDeleteLinkedGroup();

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.deleteLinkedGroupCancelled());
    });
  });

  describe('handleGroupPersistence', () => {
    it('should dispatch an action to handle linked groups to create persistence', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToCreate: [annotationGroup],
        groupsToUpdate: [],
      } as AnnotationGroupPersistenceData;

      subject.handleGroupPersistence(annotationGroupPersistenceData);

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.linkedAnnotationGroupsPersistenceRequiresHandling(annotationGroupPersistenceData)
      );
    });

    it('should dispatch an action to handle linked groups to create persistence', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToCreate: [],
        groupsToUpdate: [annotationGroup],
      } as AnnotationGroupPersistenceData;

      subject.handleGroupPersistence(annotationGroupPersistenceData);

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.linkedAnnotationGroupsPersistenceRequiresHandling(annotationGroupPersistenceData)
      );
    });

    it('should persist groups to create directly', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToCreate: [annotationGroup],
        groupsToUpdate: [],
      } as AnnotationGroupPersistenceData;

      spyOn(subject, 'persistGroups');

      subject.handleGroupPersistence(annotationGroupPersistenceData);

      expect(dispatchSpy).not.toHaveBeenCalled();
      expect(subject.persistGroups).toHaveBeenCalled();
    });
  });

  describe('persistGroups', () => {
    it('should call saveAnnotationGroupsByAction for groups to create', () => {
      const subject = TestBed.inject(AnnotationsFacade);
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToCreate: [annotationGroup],
        groupsToUpdate: [],
        groupIdsToDelete: [],
        actionType: ActionType.split,
      } as AnnotationGroupPersistenceData;

      spyOn(subject, 'saveAnnotationGroupsByAction');

      subject.persistGroups(annotationGroupPersistenceData);

      expect(subject.saveAnnotationGroupsByAction).toHaveBeenCalledWith([
        {
          annotationGroup: annotationGroup,
          actionType: annotationGroupPersistenceData.actionType,
          crudOperation: CrudOperation.save,
        },
      ] as AnnotationGroupSaveObject[]);
    });

    it('should call saveAnnotationGroupsByAction for groups to update', () => {
      const subject = TestBed.inject(AnnotationsFacade);
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;
      const annotationGroupPersistenceData = {
        groupsToCreate: [],
        groupsToUpdate: [annotationGroup],
        groupIdsToDelete: [],
        actionType: ActionType.split,
      } as AnnotationGroupPersistenceData;

      spyOn(subject, 'saveAnnotationGroupsByAction');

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
        groupsToCreate: [],
        groupsToUpdate: [],
        groupIdsToDelete: idsToDelete,
        actionType: ActionType.split,
      } as AnnotationGroupPersistenceData;

      spyOn(subject, 'saveAnnotationGroupsByAction');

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

  describe('deletedLinkedGroupConfirmed', () => {
    it('should dispatch an action to delete the linked group', async () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      const annotationGroups = [{ id: 'group1' }, { id: 'group2' }] as AnnotationGroup[];
      const annotationGroupIdToDelete = 'group1';
      const annotationGroupToDelete = { id: 'group1' } as AnnotationGroup;

      subject.annotationGroups$ = of(annotationGroups);
      subject.promptDeleteLinkedGroupId$ = of(annotationGroupIdToDelete);

      await subject.confirmDeleteLinkedGroup();

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.deleteLinkedGroupConfirmed(annotationGroupToDelete));
    });
  });

  describe('updateFilterTakeoffIds', () => {
    it('should dispatch an action to update the filter takeoff ids', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      const takeoffIds = ['takeoff-id-1', 'takeoff-id-2'];

      subject.updateFilterTakeoffIds(takeoffIds);

      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.updateFilterTakeoffIds(takeoffIds));
    });
  });

  describe('updateAnnotationBaseFilters', () => {
    it('should dispatch an action to update the base filters', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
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

  function expectObservableNotToEmit<T>(observable: Observable<T>) {
    observable.subscribe((result) => {
      throw `Expected observable not to emit, but it emitted ${JSON.stringify(result)}`;
    });
    tick(1);
  }
});
