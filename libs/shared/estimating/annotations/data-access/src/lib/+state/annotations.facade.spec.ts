import { TestBed } from '@angular/core/testing';
import {
  ActionType,
  Annotation,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  DescriptionByTakeoffIds,
  MultiPageRunProperties,
  TakeOffIdsByDrawingId,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationQuantityProcessor,
  AnnotationsConstants,
} from '@hcworkspace/shared/estimating/annotations/util';
import { CanvasCommand } from '@hcworkspace/shared/canvas-framework/model';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import * as annotationsActions from './annotations.actions';
import { AnnotationsFacade } from './annotations.facade';
import { annotationsQuery } from './annotations.selectors';
const { GROUP_TYPE } = AnnotationsConstants;

describe('AnnotationsFacade', () => {
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationQuantityProcessor: AnnotationQuantityProcessor;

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
      adderCounts: [],
      countedCount: 3,
      totalCount: 4,
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessor },
        AnnotationsFacade,
        provideMockStore(),
      ],
    });
  });

  function fakeSelector(selector, fakeResult: Observable<any>) {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake((_selector) => {
      if (_selector === selector) {
        return fakeResult;
      }
      return EMPTY;
    });
  }

  it('should be created', () => {
    const subject = TestBed.inject(AnnotationsFacade);
    expect(subject).toBeTruthy();
  });

  describe('createAnnotationGroup', () => {
    it('should dispatch an action to create the annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      subject.createAnnotationGroup(null);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.createAnnotationGroup(null));
    });

    it('should dispatch an action to create the annotation group with group id', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      subject.createAnnotationGroup(<any>{});
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('updateCurrentAnnotationGroup', () => {
    it('should dispatch an action to update the current annotation group', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.updateCurrentAnnotationGroup(null);

      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.updateCurrentAnnotationGroup(null));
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

  describe('cancelTakeoff', () => {
    it('should dispatch an action to cancel the takeoff', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      subject.cancelTakeoff();
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.cancelTakeoff());
    });
  });

  describe('cancelRun', () => {
    it('should dispatch an action to cancel the takeoff', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      subject.cancelRun();
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.cancelRun());
    });
  });

  describe('resetCurrentTakeoff', () => {
    it('should dispatch an action to reset the takeoff', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      subject.resetCurrentTakeoff();
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.resetCurrentTakeoff());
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

  it('should dispatch saveAnnotationsSuccess on persistAnnotation', () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = spyOn(storeStub, 'dispatch');
    const subject = TestBed.inject(AnnotationsFacade);
    subject.persistAnnotation(<AnnotationGroup>{});
    expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.saveAnnotationGroupSuccess(<AnnotationGroup>{}));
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

    [
      { actionType: ActionType.addPoint },
      { actionType: ActionType.linkedViewDelete },
      { actionType: ActionType.linkedViewUpdate },
    ].forEach((testCase) => {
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

  describe('setActiveCanvasCommand', () => {
    it('setActiveCanvasCommand should dispatch a setActiveCanvasCommand action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      const command: CanvasCommand = <any>{ id: '1', name: 'test Command' };
      facade.setActiveCanvasCommand(command);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.setActiveCanvasCommand(command));
    });
  });

  describe('clearActiveCanvasCommand', () => {
    it('clearActiveCanvasCommand should dispath a clearActiveCanvasCommand action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      facade.clearActiveCanvasCommand();
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.clearActiveCanvasCommand());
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
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === annotationsQuery.getIsAnnotationScaleUpdated) {
          return of(true);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.isAnnotationScaleUpdated$.subscribe((result) => emits.push(result));
      expect(emits[0]).toBeTruthy();
    });
  });

  describe('drawingCompareMatrix$', () => {
    it('should return the current drawing compare matrix', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === annotationsQuery.getDrawingCompareMatrix) {
          return of({ a: 1, b: 2, c: 4, d: 5, tx: 3, ty: 6 });
        }
        return EMPTY;
      });

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.drawingCompareMatrix$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual({ a: 1, b: 2, c: 4, d: 5, tx: 3, ty: 6 });
    });
  });

  describe('currentLineItemQuantity$', () => {
    it('should return undefined if currentAnnotation is null', (done) => {
      const group = null as AnnotationGroup;
      fakeSelector(annotationsQuery.getCurrentAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.currentLineItemQuantity$.subscribe((result) => {
        expect(result).toBeUndefined();
        done();
      });
    });

    it('should return undefined if currentAnnotation is not linked', (done) => {
      const group = {
        estimateLineItemId: null,
        annotations: [],
      } as AnnotationGroup;
      fakeSelector(annotationsQuery.getCurrentAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.currentLineItemQuantity$.subscribe((result) => {
        expect(result).toBeUndefined();
        done();
      });
    });

    it('should return undefined if currentAnnotation has no annotations', (done) => {
      const group = {
        estimateLineItemId: 'test-takeoff-id',
        annotations: null,
      } as AnnotationGroup;
      fakeSelector(annotationsQuery.getCurrentAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.currentLineItemQuantity$.subscribe((result) => {
        expect(result).toBeUndefined();
        done();
      });
    });

    it('should return counted length if currentAnnotation is linked length', (done) => {
      const group = {
        estimateLineItemId: 'test-takeoff-id',
        annotations: [],
        measureType: 'length',
      } as AnnotationGroup;
      fakeSelector(annotationsQuery.getCurrentAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.currentLineItemQuantity$.subscribe((result) => {
        expect(result).toBe(12.3456789);
        done();
      });
    });

    it('should return counted count if currentAnnotation is linked count', (done) => {
      const group = {
        estimateLineItemId: 'test-takeoff-id',
        annotations: [],
        measureType: 'count',
      } as AnnotationGroup;
      fakeSelector(annotationsQuery.getCurrentAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.currentLineItemQuantity$.subscribe((result) => {
        expect(result).toBe(3);
        done();
      });
    });
  });

  describe('currentAnnotationQuantities$', () => {
    it('should return undefined if currentAnnotation is null', (done) => {
      const group = null as AnnotationGroup;
      fakeSelector(annotationsQuery.getCurrentAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.currentAnnotationQuantities$.subscribe((result) => {
        expect(result).toBeUndefined();
        done();
      });
    });

    it('should return undefined if currentAnnotation is not linked', (done) => {
      const group = {
        estimateLineItemId: null,
        annotations: [],
      } as AnnotationGroup;
      fakeSelector(annotationsQuery.getCurrentAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.currentAnnotationQuantities$.subscribe((result) => {
        expect(result).toBeUndefined();
        done();
      });
    });

    it('should return undefined if currentAnnotation has no annotations', (done) => {
      const group = {
        estimateLineItemId: 'test-takeoff-id',
        annotations: null,
      } as AnnotationGroup;
      fakeSelector(annotationsQuery.getCurrentAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.currentAnnotationQuantities$.subscribe((result) => {
        expect(result).toBeUndefined();
        done();
      });
    });

    it('should return counted length and counted count', (done) => {
      const group = {
        estimateLineItemId: 'test-takeoff-id',
        annotations: [],
      } as AnnotationGroup;
      fakeSelector(annotationsQuery.getCurrentAnnotationGroup, of(group));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.currentAnnotationQuantities$.subscribe((result) => {
        expect(result).toEqual({ countedLength: 12.3456789, countedCount: 3 });
        done();
      });
    });
  });

  describe('annotationGroupType$', () => {
    it('should return current annotation Type', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === annotationsQuery.getAnnotationGroupType) {
          return of('test-type');
        }
        return EMPTY;
      });

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.annotationGroupType$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual('test-type');
    });
  });

  describe('annotationLength$', () => {
    it('should return undefined when no group is selected', (done) => {
      const group = undefined as AnnotationGroup;
      fakeSelector(annotationsQuery.getSelectedAnnotationGroupWithProperties, of({ group: group, properties: null }));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.annotationLength$.subscribe((result) => {
        expect(result).toBeUndefined();
        done();
      });
    });

    [].forEach((groupType) =>
      it(`should return counted length with 2 decimals if group type is ${groupType}`, (done) => {
        const group = {
          annotations: [{ groupType }],
        } as AnnotationGroup;
        fakeSelector(annotationsQuery.getSelectedAnnotationGroupWithProperties, of({ group: group, properties: null }));

        const subject = TestBed.inject(AnnotationsFacade);
        subject.annotationLength$.subscribe((result) => {
          expect(result).toBe(3);
          done();
        });
      })
    );

    describe('multipage-run', () => {
      [25, 5, null].forEach((length) =>
        it(`should return counted length with ${length}`, (done) => {
          (annotationObjectInfo.isMultiPageRun as jasmine.Spy).and.returnValue(true);
          const group = {
            annotations: [{}],
            multiPageId: 'some-id',
          } as AnnotationGroup;

          const mockProperties = {
            totalLength: length,
          } as MultiPageRunProperties;
          fakeSelector(
            annotationsQuery.getSelectedAnnotationGroupWithProperties,
            of({ group: group, properties: mockProperties })
          );

          const subject = TestBed.inject(AnnotationsFacade);
          subject.annotationLength$.subscribe((result) => {
            expect(result).toBe(length);
            done();
          });
        })
      );

      it(`should return counted length as null when no result is available`, (done) => {
        (annotationObjectInfo.isMultiPageRun as jasmine.Spy).and.returnValue(true);
        const group = {
          annotations: [{}],
          multiPageId: 'some-id',
        } as AnnotationGroup;

        fakeSelector(annotationsQuery.getSelectedAnnotationGroupWithProperties, of({ group: group, properties: null }));

        const subject = TestBed.inject(AnnotationsFacade);
        subject.annotationLength$.subscribe((result) => {
          expect(result).toBe(undefined);
          done();
        });
      });
    });
  });

  describe('annotationLength$', () => {
    [GROUP_TYPE.dimensionLine, GROUP_TYPE.connectedLine].forEach((groupType) =>
      it(`if selected group is ${groupType}, should return counted length with 2 decimals`, (done) => {
        const group = {
          annotations: [{ groupType }],
        } as AnnotationGroup;
        fakeSelector(annotationsQuery.getSelectedAnnotationGroupWithProperties, of({ group: group, properties: null }));

        const subject = TestBed.inject(AnnotationsFacade);
        subject.annotationLength$.subscribe((result) => {
          expect(result).toEqual(12.35);
          done();
        });
      })
    );

    it('if selected group is null, should return undefined', (done) => {
      const group = null as AnnotationGroup;
      fakeSelector(annotationsQuery.getSelectedAnnotationGroupWithProperties, of({ group: group, properties: null }));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.annotationLength$.subscribe((result) => {
        expect(result).toEqual(undefined);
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
      fakeSelector(annotationsQuery.getSelectedAnnotationGroupWithProperties, of({ group: group, properties: null }));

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
      fakeSelector(annotationsQuery.getSelectedAnnotationGroupWithProperties, of({ group: group, properties: null }));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.annotationCount$.subscribe((result) => {
        expect(result).toEqual(undefined);
        done();
      });
    });

    it('if selected group is null, should return undefined', (done) => {
      const group = null as AnnotationGroup;
      fakeSelector(annotationsQuery.getSelectedAnnotationGroupWithProperties, of({ group: group, properties: null }));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.annotationCount$.subscribe((result) => {
        expect(result).toEqual(undefined);
        done();
      });
    });

    describe('multipage-run', () => {
      it('should return its counted count and total count', (done) => {
        (annotationObjectInfo.isMultiPageRun as jasmine.Spy).and.returnValue(true);
        const group = {
          annotations: [],
        } as AnnotationGroup;
        const mockProperties = {
          countDetail: { counted: 10, totalCount: 20 },
        } as MultiPageRunProperties;
        fakeSelector(
          annotationsQuery.getSelectedAnnotationGroupWithProperties,
          of({ group: group, properties: mockProperties })
        );

        const subject = TestBed.inject(AnnotationsFacade);
        subject.annotationCount$.subscribe((result) => {
          expect(result).toEqual({ counted: 10, totalCount: 20 });
          done();
        });
      });

      it('should return its counted count and total count as undefined when no result available', (done) => {
        (annotationObjectInfo.isMultiPageRun as jasmine.Spy).and.returnValue(true);
        const group = {
          annotations: [],
        } as AnnotationGroup;

        fakeSelector(annotationsQuery.getSelectedAnnotationGroupWithProperties, of({ group: group, properties: null }));

        const subject = TestBed.inject(AnnotationsFacade);
        subject.annotationCount$.subscribe((result) => {
          expect(result).toEqual(undefined);
          done();
        });
      });
    });
  });

  describe('selectedAnnotationSegmentsCount$', () => {
    it('should return segments of a selected connected line', (done) => {
      const group = {
        annotations: [{ groupType: GROUP_TYPE.connectedLine }],
      } as AnnotationGroup;
      fakeSelector(annotationsQuery.getSelectedAnnotationGroupWithProperties, of({ group: group, properties: null }));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.selectedAnnotationSegmentsCount$.subscribe((result) => {
        expect(result).toEqual({ countedSegments: 1, totalCount: 2 });
        done();
      });
    });

    it('if selected group is null, should return 0', (done) => {
      const group = null as AnnotationGroup;
      fakeSelector(annotationsQuery.getSelectedAnnotationGroupWithProperties, of({ group: group, properties: null }));

      const subject = TestBed.inject(AnnotationsFacade);
      subject.selectedAnnotationSegmentsCount$.subscribe((result) => {
        expect(result).toEqual({ countedSegments: 0, totalCount: 0 });
        done();
      });
    });

    describe('multipage-run', () => {
      it('should return its segment count and total count', (done) => {
        (annotationObjectInfo.isMultiPageRun as jasmine.Spy).and.returnValue(true);
        const group = {
          annotations: [],
        } as AnnotationGroup;
        const mockProperties = {
          segmentDetail: { counted: 15, totalCount: 20 },
        } as MultiPageRunProperties;
        fakeSelector(
          annotationsQuery.getSelectedAnnotationGroupWithProperties,
          of({ group: group, properties: mockProperties })
        );

        const subject = TestBed.inject(AnnotationsFacade);
        subject.selectedAnnotationSegmentsCount$.subscribe((result) => {
          expect(result).toEqual({ countedSegments: 15, totalCount: 20 });
          done();
        });
      });

      it('should return its segment count and total count as undefined when no result available', (done) => {
        (annotationObjectInfo.isMultiPageRun as jasmine.Spy).and.returnValue(true);
        const group = {
          annotations: [],
        } as AnnotationGroup;

        fakeSelector(annotationsQuery.getSelectedAnnotationGroupWithProperties, of({ group: group, properties: null }));

        const subject = TestBed.inject(AnnotationsFacade);
        subject.selectedAnnotationSegmentsCount$.subscribe((result) => {
          expect(result).toEqual({ countedSegments: undefined, totalCount: undefined });
          done();
        });
      });
    });
  });

  describe('annotationSegmentsCount$', () => {
    it('should return undefined when no group is selected', (done) => {
      const group = undefined as AnnotationGroup;
      fakeSelector(annotationsQuery.getSelectedAnnotationGroupWithProperties, of({ group: group, properties: null }));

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
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === annotationsQuery.getSelectedAnnotationGroup) {
          return of(groupDetail);
        }
        return EMPTY;
      });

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

      facade.setSelectedAnnotationGroup('123');
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.setSelectedAnnotation('123'));
    });
  });

  describe('clearSelectedAnnotation', () => {
    it('clearSelectedAnnotation should dispatch a clearSelectedAnnotation action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      facade.clearSelectedAnnotationGroup();
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.clearSelectedAnnotation());
    });
  });

  describe('selectedAnnotationStyleChanged', () => {
    it('should dispatch a annotationStyleChanged action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.selectedAnnotationStyleChanged('id-1');
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.annotationStyleChanged('id-1'));
    });
  });

  describe('setSelectedAnnotationIds', () => {
    it('should dispatch a setSelectedAnnotationIds action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);

      facade.setSelectedAnnotationIds(['123']);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.setSelectedAnnotationIds(['123']));
    });
  });

  describe('clearSelectedAnnotationIds', () => {
    it('clearSelectedAnnotationIds should dispatch a clearSelectedAnnotationIds action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      facade.clearSelectedAnnotationIds();
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.clearSelectedAnnotationIds());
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

  describe('selectedAnnotationPointTextChanged', () => {
    it('should dispatch a selectedAnnotationPointTextChanged action', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch').and.callThrough();
      const facade = TestBed.inject(AnnotationsFacade);
      const text = 'test';

      facade.selectedAnnotationPointTextChanged(text);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(annotationsActions.annotationPointTextChanged(text));
    });
  });

  it('selectedAnnotationLayerId$ should return the layerId of the selected annotation provided by selector from store', () => {
    const expectedLayerId = 'layerId';
    const storeStub = TestBed.inject(Store);
    spyOn(storeStub, 'select').and.callFake((selector) => {
      if (selector === annotationsQuery.getSelectedAnnotationLayerId) {
        return of(expectedLayerId);
      }
      return EMPTY;
    });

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

  describe('selectedConnectedLineCircleAnnotation$', () => {
    it('should return selected connected line and circle annotations', () => {
      const groupDetail = <AnnotationGroup>{
        id: 'id-1',
        annotations: [<Annotation>{ type: 'circle' }, <Annotation>{ type: 'circle' }],
      };
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === annotationsQuery.getSelectedConnectedLineCircleAnnotation) {
          return of(groupDetail);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.selectedConnectedLineCircleAnnotation$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(groupDetail);
    });
  });

  describe('selectedAnnotationAdderElevationValue$', () => {
    it('should return selected annotations adder or elevation value', () => {
      const groupDetail = <AnnotationGroup>{
        id: 'id-1',
        annotations: [<Annotation>{ type: 'circle', adder: 12 }, <Annotation>{ type: 'circle', elevation: 11 }],
      };
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake((selector) => {
        if (selector === annotationsQuery.getSelectedAnnotationsAdderElevation) {
          return of(groupDetail);
        }
        return EMPTY;
      });

      const subject = TestBed.inject(AnnotationsFacade);

      const emits = [];
      subject.selectedAnnotationsAdderElevation$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(groupDetail);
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

  describe('cloneAndUnlinkAnnotations', () => {
    it('should dispatch an action to clone and unlink annotations', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.cloneAndUnlinkAnnotations('originalDrawingId', 'revisedDrawingId');

      expect(dispatchSpy).toHaveBeenCalledWith(
        annotationsActions.cloneAndUnlinkAnnotations('originalDrawingId', 'revisedDrawingId')
      );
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
        measureType: null,
        annotations: <any>[{ id: 'test' }],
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

  describe('selectedAnnotationColorChanged', () => {
    it('should dispatch action to update color on selected annotations', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);
      const annotationProperty = 'baseFill';
      const color = 'test-color';

      subject.selectedAnnotationColorChanged(annotationProperty, color);
      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.annotationColorChanged(annotationProperty, color));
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

  describe('toggleRenameCurrentDrawingForm', () => {
    it('should dispatch action to toggle rename current drawing form', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(AnnotationsFacade);

      subject.toggleRenameCurrentDrawingForm(true);
      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.toggleRenameCurrentDrawingForm(true));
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

      const estimateId = "1234";
      const estimateName = "estimateName";
      const drawingsIds = ['1','2'];

      subject.getMeasurementReportData(estimateId, estimateName,drawingsIds);
      expect(dispatchSpy).toHaveBeenCalledWith(annotationsActions.getMeasurementReportData(estimateId, estimateName,drawingsIds));
    });
  });
});
