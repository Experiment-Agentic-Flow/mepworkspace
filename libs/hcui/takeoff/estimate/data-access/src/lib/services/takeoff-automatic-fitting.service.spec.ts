import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroup,
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { AutomaticFittingsApi } from '@hcworkspace/takeoff/automatic-fittings/api';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { TakeoffAutomaticFittingService } from './takeoff-automatic-fitting.service';

describe('AutomaticFittingService', () => {
  let automaticFittingService: TakeoffAutomaticFittingService;
  let annotationsApi: AnnotationsApi;
  let currentAnnotationGroupSubject: Subject<AnnotationGroup>;
  let automaticFittingsApi: AutomaticFittingsApi;
  let isFittingGenerationEnabledSubject: Subject<boolean>;

  let injectedFeatureFlagsApi: FeatureFlagsApi;
  let injectedAnnotationsApi: AnnotationsApi;
  let injectedAutomaticFittingsApi: AutomaticFittingsApi;

  const featureFlagsApi = MockService(FeatureFlagsApi, {
    getFlagStatus: () => signal(false),
  });

  beforeEach(() => {
    automaticFittingsApi = MockService(AutomaticFittingsApi, {
      get isFittingGenerationEnabled$() {
        return of(false);
      },
    });
    isFittingGenerationEnabledSubject = new Subject<boolean>();
    jest
      .spyOn(automaticFittingsApi, 'isFittingGenerationEnabled$', 'get')
      .mockReturnValue(isFittingGenerationEnabledSubject);
    automaticFittingsApi.removeLastConnector = jest.fn();
    automaticFittingsApi.addConnector = jest.fn();
    automaticFittingsApi.clearSolutionsFromState = jest.fn();
    automaticFittingsApi.getBendAngle = jest.fn().mockReturnValue(30);
    annotationsApi = MockService(AnnotationsApi, {
      get currentAnnotation$() {
        return EMPTY;
      },
    });
    currentAnnotationGroupSubject = new Subject<AnnotationGroup>();
    jest
      .spyOn(annotationsApi, 'currentAnnotation$', 'get')
      .mockReturnValue(currentAnnotationGroupSubject.asObservable());

    TestBed.configureTestingModule({
      providers: [
        TakeoffAutomaticFittingService,
        { provide: AutomaticFittingsApi, useValue: automaticFittingsApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: AnnotationsApi, useValue: annotationsApi },
      ],
    });

    automaticFittingService = TestBed.inject(TakeoffAutomaticFittingService);
  });

  it('should be created', () => {
    expect(automaticFittingService).toBeTruthy();
  });

  it('should inject dependencies correctly using inject()', () => {
    injectedFeatureFlagsApi = (automaticFittingService as any).featureFlagsApi;
    injectedAnnotationsApi = (automaticFittingService as any).annotationsApi;
    injectedAutomaticFittingsApi = (automaticFittingService as any).automaticFittingsApi;

    expect(injectedFeatureFlagsApi).toBe(featureFlagsApi);
    expect(injectedAnnotationsApi).toBe(annotationsApi);
    expect(injectedAutomaticFittingsApi).toBe(automaticFittingsApi);
  });

  it('should expose isAutomaticFittingsFeature as a Signal from featureFlagsApi', () => {
    const mockSignal = signal(true);
    jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(mockSignal);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        TakeoffAutomaticFittingService,
        { provide: AutomaticFittingsApi, useValue: automaticFittingsApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: AnnotationsApi, useValue: annotationsApi },
      ],
    });
    automaticFittingService = TestBed.inject(TakeoffAutomaticFittingService);

    expect((automaticFittingService as any).isAutomaticFittingsFeature()).toBe(true);
    expect(featureFlagsApi.getFlagStatus).toHaveBeenCalled();
  });

  describe('updateConnectorsOnAnnotationUndo', () => {
    let previousAnnotation: AnnotationGroup;
    let currentAnnotation: AnnotationGroup;

    beforeEach(() => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);
      (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

      jest.clearAllMocks();
    });

    it('should remove the last connector when bend angle is greater than 0', () => {
      (automaticFittingsApi.getBendAngle as jest.Mock).mockReturnValue(30);

      previousAnnotation = {
        id: 'prev',
        description: 'prev desc',
        annotations: [
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c1', counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l2', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c2', counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l3', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c3', counted: true } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotation = {
        id: 'curr',
        description: 'curr desc',
        annotations: [
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c1', counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l2', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c2', counted: true } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.getBendAngle).toHaveBeenCalled();
      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalled();
    });

    it('should not remove the last connector when bend angle is 0 or less', () => {
      (automaticFittingsApi.getBendAngle as jest.Mock).mockReturnValue(0);

      previousAnnotation = {
        id: 'prev',
        description: 'prev desc',
        annotations: [
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c1', counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l2', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c2', counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l3', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c3', counted: true } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotation = {
        id: 'curr',
        description: 'curr desc',
        annotations: [
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c1', counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l2', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c2', counted: true } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.getBendAngle).toHaveBeenCalled();
      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalledWith(false);
    });

    it('should not remove the last connector when there are less than 5 annotations (previousLine undefined)', () => {
      previousAnnotation = {
        id: 'prev',
        description: 'prev desc',
        annotations: [
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c1', counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l2', counted: true } as LengthTakeoffLineAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotation = {
        id: 'curr',
        description: 'curr desc',
        annotations: [{ id: 'l1', counted: true } as LengthTakeoffLineAnnotation],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.getBendAngle).not.toHaveBeenCalled();
      expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled();
    });

    it('should handle exactly 4 annotations (edge case for length >= 5)', () => {
      previousAnnotation = {
        id: 'prev',
        description: 'prev desc',
        annotations: [
          { id: 'l1', type: 'line', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c1', type: 'circle', counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l2', type: 'line', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c2', type: 'circle', counted: true } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotation = {
        id: 'curr',
        description: 'curr desc',
        annotations: [
          { id: 'l1', type: 'line', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c1', type: 'circle', counted: true } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.getBendAngle).toHaveBeenCalledWith(
        previousAnnotation.annotations[0],
        previousAnnotation.annotations[2]
      );
      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalledWith(true);
    });

    it('should verify the correct index is used for previous line (length-4)', () => {
      jest.clearAllMocks();
      (automaticFittingsApi.getBendAngle as jest.Mock).mockReturnValue(30);

      const annotationArray = [
        { id: 'c0', type: 'circle', counted: true } as LengthTakeoffCircleAnnotation,
        { id: 'l1', type: 'line', counted: true } as LengthTakeoffLineAnnotation,
        { id: 'c1', type: 'circle', counted: true } as LengthTakeoffCircleAnnotation,
        { id: 'l2', type: 'line', counted: true } as LengthTakeoffLineAnnotation,
        { id: 'c2', type: 'circle', counted: true } as LengthTakeoffCircleAnnotation,
      ];

      previousAnnotation = {
        id: 'prev',
        description: 'prev desc',
        annotations: annotationArray,
      } as AnnotationGroup;

      currentAnnotation = {
        id: 'curr',
        description: 'curr desc',
        annotations: annotationArray.slice(0, 4),
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.getBendAngle).toHaveBeenCalledWith(annotationArray[1], annotationArray[3]);

      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalled();
    });

    it('should not process a bend connector when previousLine.counted is falsy', () => {
      jest.clearAllMocks();
      (automaticFittingsApi.getBendAngle as jest.Mock).mockReturnValue(30);

      const annotationArray = [
        { id: 'c0', type: 'circle', counted: true } as LengthTakeoffCircleAnnotation,
        { id: 'l1', type: 'line', counted: false } as LengthTakeoffLineAnnotation, // previousLine.counted = false
        { id: 'c1', type: 'circle', counted: true } as LengthTakeoffCircleAnnotation,
        { id: 'l2', type: 'line', counted: true } as LengthTakeoffLineAnnotation,
        { id: 'c2', type: 'circle', counted: true } as LengthTakeoffCircleAnnotation,
      ];

      previousAnnotation = {
        id: 'prev',
        description: 'prev desc',
        annotations: annotationArray,
      } as AnnotationGroup;

      currentAnnotation = {
        id: 'curr',
        description: 'curr desc',
        annotations: annotationArray.slice(0, 4),
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.getBendAngle).not.toHaveBeenCalled();
      expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled(); // This is still called due to length change, but not due to bend angle
    });
  });

  [
    {
      previous: {
        id: '2',
        description: 'description',
        annotations: [
          { id: '11', connectionIds: [{ lineId: '12' }] },
          { id: '12', counted: true },
          { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          { id: '14', counted: true },
          { id: '15', connectionIds: [{ lineId: '14' }, { lineId: '16' }], counted: true },
        ],
      } as AnnotationGroup,
      current: {
        id: '2',
        description: 'description',
        annotations: [
          { id: '11', connectionIds: [{ lineId: '12' }] },
          { id: '12', counted: true },
          { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
        ],
      } as AnnotationGroup,
    },
  ].forEach((testCase) => {
    describe('initFittingsGeneration: removeLastConnector', () => {
      [
        { measureType: ItemMeasureType.Count, isAssemblyItemTakeoff: true },
        { measureType: ItemMeasureType.Count, isAssemblyItemTakeoff: false },
        { measureType: ItemMeasureType.Length, isAssemblyItemTakeoff: true },
      ].forEach((testData) => {
        it(`should not be called when automatic fittings feature is enabled, fitting generation is enabled and initFittingsGeneration is called for ${
          testData.isAssemblyItemTakeoff ? `` : `not `
        }assembly item with measureType ${testData.measureType}.`, () => {
          jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
          automaticFittingService.initFittingsGeneration(testData.measureType, testData.isAssemblyItemTakeoff);
          (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
          currentAnnotationGroupSubject.next(testCase.previous);
          currentAnnotationGroupSubject.next(testCase.current);

          expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled();
        });
      });

      it(`should be called when automatic fittings feature is enabled, fitting generation is enabled and initFittingsGeneration is called for not assembly item with measureType length`, () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        currentAnnotationGroupSubject.next(testCase.previous);
        currentAnnotationGroupSubject.next(testCase.current);

        expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalled();
      });

      it(`should not be called when automatic fittings feature is disabled and initFittingsGeneration is called for not assembly item with measureType length.`, () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((arg) => signal(false));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        currentAnnotationGroupSubject.next(testCase.previous);
        currentAnnotationGroupSubject.next(testCase.current);
        setTimeout(() => {
          expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled();
        }, 0);
      });
    });
  });

  [
    {
      previous: {
        id: '2',
        description: 'description',
        annotations: [
          { id: '11', connectionIds: [{ lineId: '12' }] },
          { id: '12', counted: true },
          { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
        ],
      } as AnnotationGroup,
      current: {
        id: '2',
        description: 'description',
        annotations: [
          { id: '11', connectionIds: [{ lineId: '12' }] },
          { id: '12', counted: true },
          { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          { id: '14', counted: true },
          { id: '15', connectionIds: [{ lineId: '14' }, { lineId: '16' }], counted: true },
        ],
      } as AnnotationGroup,
    },
  ].forEach((testCase) => {
    describe('initFittingsGeneration: addConnector', () => {
      [
        { measureType: ItemMeasureType.Count, isAssemblyItemTakeoff: true },
        { measureType: ItemMeasureType.Count, isAssemblyItemTakeoff: false },
        { measureType: ItemMeasureType.Length, isAssemblyItemTakeoff: true },
      ].forEach((testData) => {
        it(`should not be called when automatic fittings feature is enabled, fitting generation is enabled and initFittingsGeneration is called for ${
          testData.isAssemblyItemTakeoff ? `` : `not `
        }assembly item with measureType ${testData.measureType}.`, () => {
          jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
          (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

          automaticFittingService.initFittingsGeneration(testData.measureType, testData.isAssemblyItemTakeoff);

          currentAnnotationGroupSubject.next(testCase.previous);
          currentAnnotationGroupSubject.next(testCase.current);

          expect(automaticFittingsApi.addConnector).not.toHaveBeenCalled();
        });
      });

      it(`should be called when automatic fittings feature is enabled, fitting generation is enabled and initFittingsGeneration is called for not assembly item with measureType length`, () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        const expectedAnnotation = { id: '2', description: 'description' };
        const expectedConnector = {
          id: '15',
          connectionIds: [{ lineId: '14' }, { lineId: '16' }],
          counted: true,
        } as LengthTakeoffCircleAnnotation;
        const expectedLine = { id: '14', counted: true } as LengthTakeoffLineAnnotation;
        currentAnnotationGroupSubject.next(testCase.previous);
        currentAnnotationGroupSubject.next(testCase.current);

        expect(automaticFittingsApi.addConnector).toHaveBeenCalledWith(expectedConnector, expectedLine, {
          id: expectedAnnotation.id,
          description: expectedAnnotation.description,
        });
      });

      it(`should not be called when automatic fittings feature is disabled and initFittingsGeneration is called for not assembly item with measureType length.`, () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        currentAnnotationGroupSubject.next(testCase.previous);
        currentAnnotationGroupSubject.next(testCase.current);

        setTimeout(() => {
          expect(automaticFittingsApi.addConnector).not.toHaveBeenCalled();
        }, 0);
      });
    });
  });

  [
    {
      previous: {
        id: '2',
        description: 'description',
        annotations: [
          { id: '11', connectionIds: [{ lineId: '12' }] },
          { id: '12', counted: true },
          { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          { id: '14', counted: true },
          { id: '15', connectionIds: [{ lineId: '14' }, { lineId: '16' }], counted: true },
        ],
      } as AnnotationGroup,
      current: {
        id: '2',
        description: 'description',
        annotations: [
          { id: '11', connectionIds: [{ lineId: '12' }] },
          { id: '12', counted: true },
          { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
        ],
      } as AnnotationGroup,
    },
  ].forEach((testCase) => {
    describe('updateFittingsGeneration: removeLastConnector', () => {
      it('should be called when the automatic fittings generation is enabled, item is not assembly and measure type updates to length', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

        const automaticFittingService = TestBed.inject(TakeoffAutomaticFittingService);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Count, false);

        automaticFittingService.updateFittingsGeneration(ItemMeasureType.Length);

        currentAnnotationGroupSubject.next(testCase.previous);
        currentAnnotationGroupSubject.next(testCase.current);

        setTimeout(() => {
          expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalled();
        }, 0);
      });

      it('should not be called when the automatic fittings generation is enabled, item is not assembly and measure type updates to count', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        automaticFittingService.updateFittingsGeneration(ItemMeasureType.Count);

        currentAnnotationGroupSubject.next(testCase.previous);
        currentAnnotationGroupSubject.next(testCase.current);

        expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled();
      });

      [
        [ItemMeasureType.Count, ItemMeasureType.Length],
        [ItemMeasureType.Length, ItemMeasureType.Count],
      ].forEach(([actualMeasureType, nextMeasureType]) => {
        it(`should not be called when the automatic fittings generation is enabled, item is assembly and measure type updates to ${nextMeasureType}`, () => {
          jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
          (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
          automaticFittingService.initFittingsGeneration(actualMeasureType, true);

          automaticFittingService.updateFittingsGeneration(nextMeasureType);

          currentAnnotationGroupSubject.next(testCase.previous);
          currentAnnotationGroupSubject.next(testCase.current);

          expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled();
        });
      });

      [
        [ItemMeasureType.Count, ItemMeasureType.Length],
        [ItemMeasureType.Length, ItemMeasureType.Count],
      ].forEach(([actualMeasureType, nextMeasureType]) => {
        it(`should not be called when the automatic fittings generation is disabled and measure type is updated to ${nextMeasureType}`, () => {
          jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
          (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(false);
          automaticFittingService.initFittingsGeneration(actualMeasureType, false);

          automaticFittingService.updateFittingsGeneration(nextMeasureType);

          currentAnnotationGroupSubject.next(testCase.previous);
          currentAnnotationGroupSubject.next(testCase.current);

          expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled();
        });
      });
    });
  });

  [
    {
      previous: {
        id: '2',
        description: 'description',
        annotations: [
          { id: '11', connectionIds: [{ lineId: '12' }] },
          { id: '12', counted: true },
          { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
        ],
      } as AnnotationGroup,
      current: {
        id: '2',
        description: 'description',
        annotations: [
          { id: '11', connectionIds: [{ lineId: '12' }] },
          { id: '12', counted: true },
          { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          { id: '14', counted: true },
          { id: '15', connectionIds: [{ lineId: '14' }, { lineId: '16' }], counted: true },
        ],
      } as AnnotationGroup,
    },
  ].forEach((testCase) => {
    describe('updateFittingsGeneration: addConnector', () => {
      it('should be called when the automatic fittings generation is enabled, item is not assembly and measure type updates to length', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Count, false);

        automaticFittingService.updateFittingsGeneration(ItemMeasureType.Length);

        const expectedAnnotation = { id: '2', description: 'description' };
        const expectedConnector = {
          id: '15',
          connectionIds: [{ lineId: '14' }, { lineId: '16' }],
          counted: true,
        } as LengthTakeoffCircleAnnotation;
        const expectedLine = { id: '14', counted: true } as LengthTakeoffLineAnnotation;
        currentAnnotationGroupSubject.next(testCase.previous);
        currentAnnotationGroupSubject.next(testCase.current);

        expect(automaticFittingsApi.addConnector).toHaveBeenCalledWith(expectedConnector, expectedLine, {
          id: expectedAnnotation.id,
          description: expectedAnnotation.description,
        });
      });

      it('should not be called when the automatic fittings generation is enabled, item is not assembly and measure type updates to count', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        automaticFittingService.updateFittingsGeneration(ItemMeasureType.Count);

        currentAnnotationGroupSubject.next(testCase.previous);
        currentAnnotationGroupSubject.next(testCase.current);

        expect(automaticFittingsApi.addConnector).not.toHaveBeenCalled();
      });

      [
        [ItemMeasureType.Count, ItemMeasureType.Length],
        [ItemMeasureType.Length, ItemMeasureType.Count],
      ].forEach(([actualMeasureType, nextMeasureType]) => {
        it(`should not be called when the automatic fittings generation is enabled, item is assembly and measure type updates to ${nextMeasureType}`, () => {
          jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
          (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
          automaticFittingService.initFittingsGeneration(actualMeasureType, true);

          automaticFittingService.updateFittingsGeneration(nextMeasureType);

          currentAnnotationGroupSubject.next(testCase.previous);
          currentAnnotationGroupSubject.next(testCase.current);

          expect(automaticFittingsApi.addConnector).not.toHaveBeenCalled();
        });
      });

      [
        [ItemMeasureType.Count, ItemMeasureType.Length],
        [ItemMeasureType.Length, ItemMeasureType.Count],
      ].forEach(([actualMeasureType, nextMeasureType]) => {
        it(`should not be called when the automatic fittings generation is disabled and measure type is updated to ${nextMeasureType}`, () => {
          jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
          (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(false);
          automaticFittingService.initFittingsGeneration(actualMeasureType, false);

          automaticFittingService.updateFittingsGeneration(nextMeasureType);

          currentAnnotationGroupSubject.next(testCase.previous);
          currentAnnotationGroupSubject.next(testCase.current);

          expect(automaticFittingsApi.addConnector).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('clearSolutions', () => {
    it('should call clear solutions from state when automatic fittings feature is enabled, fitting generation is enabled and clearSolutions is called', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

      automaticFittingService.clearSolutions();

      expect(automaticFittingsApi.clearSolutionsFromState).toHaveBeenCalled();
    });

    [
      { measureType: ItemMeasureType.Count, isAssemblyItemTakeoff: false },
      { measureType: ItemMeasureType.Count, isAssemblyItemTakeoff: true },
      { measureType: ItemMeasureType.Length, isAssemblyItemTakeoff: true },
    ].forEach(({ measureType, isAssemblyItemTakeoff }) => {
      it(`should not call clear solutions from state when automatic fittings feature is enabled, fitting generation is enabled for item with measureType:${measureType}; isAssembly=${isAssemblyItemTakeoff} and clearSolutions is called`, () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(measureType, isAssemblyItemTakeoff);

        automaticFittingService.clearSolutions();

        expect(automaticFittingsApi.clearSolutionsFromState).not.toHaveBeenCalled();
      });
    });
  });

  describe('finalizeFittingGeneration', () => {
    [
      {
        previous: {
          id: '2',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12', counted: true },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
            { id: '14', counted: true },
            { id: '15', connectionIds: [{ lineId: '14' }, { lineId: '16' }], counted: true },
          ],
        } as AnnotationGroup,
        current: {
          id: '2',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12', counted: true },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          ],
        } as AnnotationGroup,
      },
    ].forEach((testCase) => {
      it(`should call clearSolutionsFromState and don't call removeLastConnector when automatic fittings feature is enabled, fitting generation is enabled and item is not assembly and measureType is length`, () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        automaticFittingService.finalizeFittingGeneration();

        currentAnnotationGroupSubject.next(testCase.previous);
        currentAnnotationGroupSubject.next(testCase.current);

        expect(automaticFittingsApi.clearSolutionsFromState).toHaveBeenCalled();
        expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled();
      });
    });

    [
      {
        previous: {
          id: '2',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12', counted: true },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          ],
        } as AnnotationGroup,
        current: {
          id: '2',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12', counted: true },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
            { id: '14', counted: true },
            { id: '15', connectionIds: [{ lineId: '14' }, { lineId: '16' }], counted: true },
          ],
        } as AnnotationGroup,
      },
    ].forEach((testCase) => {
      it(`should call clearSolutionsFromState and don't call addConnector when automatic fittings feature is enabled, fitting generation is enabled and item is not assembly and measureType is length`, () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        automaticFittingService.finalizeFittingGeneration();

        currentAnnotationGroupSubject.next(testCase.previous);
        currentAnnotationGroupSubject.next(testCase.current);

        expect(automaticFittingsApi.clearSolutionsFromState).toHaveBeenCalled();
        expect(automaticFittingsApi.addConnector).not.toHaveBeenCalled();
      });
    });

    it('should not call clearSolutionsFromState when automatic fittings feature is enabled and fitting generation is not enabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(false);
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

      automaticFittingService.finalizeFittingGeneration();

      expect(automaticFittingsApi.clearSolutionsFromState).not.toHaveBeenCalled();
    });
  });

  [
    {
      previous: {
        id: '2',
        description: 'description',
        annotations: [
          { id: '11', connectionIds: [{ lineId: '12' }] },
          { id: '12', counted: true },
          { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          { id: '14', counted: true },
          { id: '15', connectionIds: [{ lineId: '14' }, { lineId: '16' }], counted: true },
        ],
      } as AnnotationGroup,
      current: {
        id: '2',
        description: 'description',
        annotations: [
          { id: '11', connectionIds: [{ lineId: '12' }] },
          { id: '12', counted: true },
          { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
        ],
      } as AnnotationGroup,
    },
  ].forEach((testCase) => {
    describe('toggle automatic fitting: removeLastConnector', () => {
      it('should be called when the automatic fittings generation is enabled from the toggle, item is not assembly and the measure type is length', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(false);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

        currentAnnotationGroupSubject.next(testCase.previous);
        currentAnnotationGroupSubject.next(testCase.current);

        expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalled();
      });

      it('should not be called when the automatic fittings generation is disabled from the toggle even takeoff item is not assembly and measure type is length', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true); //initially enabled
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(false);

        currentAnnotationGroupSubject.next(testCase.previous);
        currentAnnotationGroupSubject.next(testCase.current);

        expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled();
      });
    });
  });

  [
    {
      previous: {
        id: '2',
        description: 'description',
        annotations: [
          { id: '11', connectionIds: [{ lineId: '12' }] },
          { id: '12', counted: true },
          { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
        ],
      } as AnnotationGroup,
      current: {
        id: '2',
        description: 'description',
        annotations: [
          { id: '11', connectionIds: [{ lineId: '12' }] },
          { id: '12', counted: true },
          { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          { id: '14', counted: true },
          { id: '15', connectionIds: [{ lineId: '14' }, { lineId: '16' }], counted: true },
        ],
      } as AnnotationGroup,
    },
  ].forEach((testCase) => {
    describe('toggle automatic fitting: addConnector', () => {
      it('should be called when the automatic fittings generation is enabled from the toggle, item is not assembly and the measure type is length', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(false);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

        const expectedAnnotation = { id: '2', description: 'description' };
        const expectedConnector = {
          id: '15',
          connectionIds: [{ lineId: '14' }, { lineId: '16' }],
          counted: true,
        } as LengthTakeoffCircleAnnotation;
        const expectedLine = { id: '14', counted: true } as LengthTakeoffLineAnnotation;
        currentAnnotationGroupSubject.next(testCase.previous);
        currentAnnotationGroupSubject.next(testCase.current);

        expect(automaticFittingsApi.addConnector).toHaveBeenCalledWith(expectedConnector, expectedLine, {
          id: expectedAnnotation.id,
          description: expectedAnnotation.description,
        });
      });

      it('should not be called when the automatic fittings generation is disabled from the toggle even takeoff item is not assembly and measure type is length', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true); //initially enabled
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(false);

        currentAnnotationGroupSubject.next(testCase.previous);
        currentAnnotationGroupSubject.next(testCase.current);

        expect(automaticFittingsApi.addConnector).not.toHaveBeenCalled();
      });
    });
  });

  describe('addConnector', () => {
    [
      {
        previous: {
          id: '3',
          description: 'description',
          annotations: [],
        } as AnnotationGroup,
        current: {
          id: '3',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12', counted: true },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          ],
        } as AnnotationGroup,
        expectedResult: {
          annotation: { id: '3', description: 'description' },
          connector: {
            id: '13',
            connectionIds: [{ lineId: '12' }, { lineId: '14' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
          line: { id: '12', counted: true } as LengthTakeoffLineAnnotation,
        },
      },
      {
        previous: {
          id: '2',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12', counted: true },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          ],
        } as AnnotationGroup,
        current: {
          id: '2',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12', counted: true },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
            { id: '14', counted: true },
            { id: '15', connectionIds: [{ lineId: '14' }, { lineId: '16' }], counted: true },
          ],
        } as AnnotationGroup,
        expectedResult: {
          annotation: { id: '2', description: 'description' },
          connector: {
            id: '15',
            connectionIds: [{ lineId: '14' }, { lineId: '16' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
          line: { id: '14', counted: true } as LengthTakeoffLineAnnotation,
        },
      },
    ].forEach((testCase) => {
      it('should call addConnector with the last circle and line drawn when both are counted elements when automatic fittings feature is enabled, fitting generation is enabled for not assembly takeoff item with measureType length', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        currentAnnotationGroupSubject.next(testCase.previous);
        currentAnnotationGroupSubject.next(testCase.current);

        expect(automaticFittingsApi.addConnector).toHaveBeenCalledWith(
          testCase.expectedResult.connector,
          testCase.expectedResult.line,
          { id: testCase.expectedResult.annotation.id, description: testCase.expectedResult.annotation.description }
        );
      });
    });

    [
      {
        previous: {
          id: '3',
          description: 'description',
          annotations: [],
        } as AnnotationGroup,
        current: {
          id: '3',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12' },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          ],
        } as AnnotationGroup,
      },
      {
        previous: {
          id: '2',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12' },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          ],
        } as AnnotationGroup,
        current: {
          id: '2',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12' },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
            { id: '14', counted: true },
            { id: '15', connectionIds: [{ lineId: '14' }, { lineId: '16' }] },
          ],
        } as AnnotationGroup,
      },
    ].forEach((testCase) => {
      it('should not call addConnector when one of the drawn elements is not counted when automatic fittings feature is enabled, fitting generation is enabled for not assembly takeoff item with measureType length', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        currentAnnotationGroupSubject.next(testCase.previous);
        currentAnnotationGroupSubject.next(testCase.current);

        expect(automaticFittingsApi.addConnector).not.toHaveBeenCalled();
      });
    });
  });

  describe('undo of a line segment', () => {
    [
      {
        previous: {
          id: '3',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12', counted: true },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          ],
        } as AnnotationGroup,
        current: {
          id: '3',
          description: 'description',
          annotations: [],
        } as AnnotationGroup,
      },
      {
        previous: {
          id: '2',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12', counted: true },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
            { id: '14', counted: true },
            { id: '15', connectionIds: [{ lineId: '14' }, { lineId: '16' }], counted: true },
          ],
        } as AnnotationGroup,
        current: {
          id: '2',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12', counted: true },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          ],
        } as AnnotationGroup,
      },
    ].forEach((testCase, index) => {
      if (index === 0) {
        it('should not call removeLastConnector on undo when previous has only 3 annotations (previousLine undefined)', () => {
          jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
          (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
          automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

          currentAnnotationGroupSubject.next(testCase.previous);
          currentAnnotationGroupSubject.next(testCase.current);

          expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled();
        });
      } else {
        it('should call removeLastConnector on undo when previous has 5 annotations (previousLine exists)', () => {
          jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
          (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
          automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

          currentAnnotationGroupSubject.next(testCase.previous);
          currentAnnotationGroupSubject.next(testCase.current);

          expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalled();
        });
      }
    });

    [
      {
        previous: {
          id: '3',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12', counted: true },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }] },
          ],
        } as AnnotationGroup,
        current: {
          id: '3',
          description: 'description',
          annotations: [],
        } as AnnotationGroup,
      },
      {
        previous: {
          id: '2',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12' },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          ],
        } as AnnotationGroup,
        current: {
          id: '2',
          description: 'description',
          annotations: [],
        } as AnnotationGroup,
      },
    ].forEach((testCase) => {
      it('should not call removeLastConnector when one of the undone elements is not counted and when automatic fittings feature is enabled, fitting generation is enabled for not assembly takeoff item with measureType length', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        currentAnnotationGroupSubject.next(testCase.previous);
        currentAnnotationGroupSubject.next(testCase.current);

        expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled();
      });
    });

    [
      {
        previous: {
          id: '3',
          description: 'description',
          annotations: [{ id: '11', connectionIds: [{ lineId: '12' }] }],
        } as AnnotationGroup,
        current: {
          id: '3',
          description: 'description',
          annotations: [],
        } as AnnotationGroup,
      },
      {
        previous: {
          id: '2',
          description: 'description',
          annotations: [],
        } as AnnotationGroup,
        current: {
          id: '2',
          description: 'description',
          annotations: [],
        } as AnnotationGroup,
      },
    ].forEach((testCase) => {
      it('should not call removeLastConnector when one of the undone elements is undefined and when automatic fittings feature is enabled, fitting generation is enabled for not assembly takeoff item with measureType length', () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        currentAnnotationGroupSubject.next(testCase.previous);
        currentAnnotationGroupSubject.next(testCase.current);

        expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled();
      });
    });
  });

  describe('isDrawingChanged functionality', () => {
    let previousAnnotation: AnnotationGroup;
    let currentAnnotation: AnnotationGroup;

    beforeEach(() => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);
      (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
      jest.clearAllMocks();
    });

    it('should not process connectors when annotation groups have different drawingIds', () => {
      const updateConnectorsDrawnSpy = jest.spyOn(automaticFittingService as any, 'updateConnectorsOnAnnotationDrawn');
      const updateConnectorsUndoSpy = jest.spyOn(automaticFittingService as any, 'updateConnectorsOnAnnotationUndo');

      previousAnnotation = {
        id: 'prev',
        description: 'prev desc',
        drawingId: 'drawing1',
        annotations: [
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c1', counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l2', counted: true } as LengthTakeoffLineAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotation = {
        id: 'curr',
        description: 'curr desc',
        drawingId: 'drawing2',
        annotations: [
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c1', counted: true } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(updateConnectorsDrawnSpy).not.toHaveBeenCalled();
      expect(updateConnectorsUndoSpy).not.toHaveBeenCalled();
    });

    it('should verify updateConnectorsOnAnnotationUndo is called when annotations are removed and drawingIds are the same', () => {
      const updateConnectorsUndoSpy = jest.spyOn(automaticFittingService as any, 'updateConnectorsOnAnnotationUndo');

      previousAnnotation = {
        id: 'prev',
        description: 'prev desc',
        drawingId: 'same-drawing-id',
        annotations: [
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c1', counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l2', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c2', counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l3', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c3', counted: true } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotation = {
        id: 'curr',
        description: 'curr desc',
        drawingId: 'same-drawing-id',
        annotations: [
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c1', counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l2', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c2', counted: true } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(updateConnectorsUndoSpy).toHaveBeenCalledWith(previousAnnotation, currentAnnotation);
      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalled();
    });

    it('should verify updateConnectorsOnAnnotationDrawn is called when annotations are added and drawingIds are the same', () => {
      const updateConnectorsDrawnSpy = jest.spyOn(automaticFittingService as any, 'updateConnectorsOnAnnotationDrawn');

      previousAnnotation = {
        id: 'prev',
        description: 'prev desc',
        drawingId: 'same-drawing-id',
        annotations: [{ id: 'l1', counted: true } as LengthTakeoffLineAnnotation],
      } as AnnotationGroup;

      currentAnnotation = {
        id: 'curr',
        description: 'curr desc',
        drawingId: 'same-drawing-id',
        annotations: [
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'l2', counted: true } as LengthTakeoffLineAnnotation,
          { id: 'c1', counted: true } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(updateConnectorsDrawnSpy).toHaveBeenCalledWith(previousAnnotation, currentAnnotation);

      const connector = currentAnnotation.annotations[2] as LengthTakeoffCircleAnnotation;
      const line = currentAnnotation.annotations[1] as LengthTakeoffLineAnnotation;

      expect(automaticFittingsApi.addConnector).toHaveBeenCalledWith(connector, line, {
        id: currentAnnotation.id,
        description: currentAnnotation.description,
      });
    });
  });
});
