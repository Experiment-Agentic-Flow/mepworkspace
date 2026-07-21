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

  describe('updateConnectorsOnAnnotationDrawn', () => {
    beforeEach(() => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);
      (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
      jest.clearAllMocks();
    });

    it('should add connector when a new line and connector are drawn (3 annotations total)', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'group-1',
        description: 'test group',
        drawingId: 'drawing-1',
        annotations: [{ id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'group-1',
        description: 'test group',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.addConnector).toHaveBeenCalledWith(
        currentAnnotation.annotations[2] as LengthTakeoffCircleAnnotation,
        currentAnnotation.annotations[1] as LengthTakeoffLineAnnotation,
        { id: 'group-1', description: 'test group' }
      );
    });

    it('should add connector when multiple segments exist', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'group-2',
        description: 'multi-segment',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'group-2',
        description: 'multi-segment',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
          { id: 'l2', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c3',
            connectionIds: [{ lineId: 'l2' }, { lineId: 'l3' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.addConnector).toHaveBeenCalledWith(
        currentAnnotation.annotations[4] as LengthTakeoffCircleAnnotation,
        currentAnnotation.annotations[3] as LengthTakeoffLineAnnotation,
        { id: 'group-2', description: 'multi-segment' }
      );
    });

    it('should NOT add connector when annotation count is 2 or less', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'group-3',
        description: 'too few',
        drawingId: 'drawing-1',
        annotations: [],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'group-3',
        description: 'too few',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.addConnector).not.toHaveBeenCalled();
    });

    it('should add null line connection when line is not counted', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'group-4',
        description: 'uncounted line',
        drawingId: 'drawing-1',
        annotations: [{ id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'group-4',
        description: 'uncounted line',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: false } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.addConnector).toHaveBeenCalledWith(
        currentAnnotation.annotations[2] as LengthTakeoffCircleAnnotation,
        null,
        { id: 'group-4', description: 'uncounted line' }
      );
    });

    it('should add null connector when connector is not counted', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'group-5',
        description: 'uncounted connector',
        drawingId: 'drawing-1',
        annotations: [{ id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'group-5',
        description: 'uncounted connector',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: false,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.addConnector).toHaveBeenCalledWith(
        null,
        currentAnnotation.annotations[1] as LengthTakeoffLineAnnotation,
        { id: 'group-5', description: 'uncounted connector' }
      );
    });

    it('should NOT process when no annotations were added (same count)', () => {
      const annotation: AnnotationGroup = {
        id: 'group-6',
        description: 'no change',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(annotation);
      currentAnnotationGroupSubject.next(annotation);

      expect(automaticFittingsApi.addConnector).not.toHaveBeenCalled();
    });

    it('should NOT process when annotations were removed (undo scenario)', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'group-7',
        description: 'removed',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'group-7',
        description: 'removed',
        drawingId: 'drawing-1',
        annotations: [{ id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.addConnector).not.toHaveBeenCalled();
    });
  });

  describe('updateConnectorsOnAnnotationUndo', () => {
    beforeEach(() => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);
      (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
      automaticFittingsApi.setNextConnector = jest.fn();
      jest.clearAllMocks();
    });

    it('should remove connector with bend and pass connectorId and lineId when all are counted', () => {
      (automaticFittingsApi.getBendAngle as jest.Mock).mockReturnValue(45);

      const previousAnnotation: AnnotationGroup = {
        id: 'undo-1',
        description: 'undo with bend',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
          { id: 'l2', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c3',
            connectionIds: [{ lineId: 'l2' }, { lineId: 'l3' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'undo-1',
        description: 'undo with bend',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.getBendAngle).toHaveBeenCalledWith(
        previousAnnotation.annotations[1],
        previousAnnotation.annotations[3]
      );
      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalledWith(true, 'c3', 'l2');
      expect(automaticFittingsApi.setNextConnector).toHaveBeenCalledWith(currentAnnotation.annotations[2]);
    });

    it('should remove connector without bend and pass connectorId and lineId', () => {
      (automaticFittingsApi.getBendAngle as jest.Mock).mockReturnValue(0);

      const previousAnnotation: AnnotationGroup = {
        id: 'undo-2',
        description: 'undo no bend',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
          { id: 'l2', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c3',
            connectionIds: [{ lineId: 'l2' }, { lineId: 'l3' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'undo-2',
        description: 'undo no bend',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalledWith(false, 'c3', 'l2');
      expect(automaticFittingsApi.setNextConnector).toHaveBeenCalledWith(currentAnnotation.annotations[2]);
    });

    it('should pass null connectorId when last connector is not counted', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'undo-uncounted-connector',
        description: 'uncounted connector',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: false,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'undo-uncounted-connector',
        description: 'uncounted connector',
        drawingId: 'drawing-1',
        annotations: [{ id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalledWith(false, null, 'l1');
      expect(automaticFittingsApi.setNextConnector).toHaveBeenCalledWith(null);
    });

    it('should pass null lineId when last line is not counted', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'undo-uncounted-line',
        description: 'uncounted line',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: false } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'undo-uncounted-line',
        description: 'uncounted line',
        drawingId: 'drawing-1',
        annotations: [{ id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalledWith(false, 'c2', null);
      expect(automaticFittingsApi.setNextConnector).toHaveBeenCalledWith(null);
    });

    it('should pass both null connectorId and lineId when both are not counted', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'undo-both-uncounted',
        description: 'both uncounted',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: false } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: false,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'undo-both-uncounted',
        description: 'both uncounted',
        drawingId: 'drawing-1',
        annotations: [{ id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalledWith(false, null, null);
      expect(automaticFittingsApi.setNextConnector).toHaveBeenCalledWith(null);
    });

    it('should set next connector to null when currentGroup has 1 or fewer annotations', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'undo-no-next',
        description: 'no next connector',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'undo-no-next',
        description: 'no next connector',
        drawingId: 'drawing-1',
        annotations: [{ id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalledWith(false, 'c2', 'l1');
      expect(automaticFittingsApi.setNextConnector).toHaveBeenCalledWith(null);
    });

    it('should set next connector to null when currentGroup has empty annotations array', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'undo-empty',
        description: 'empty annotations',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'undo-empty',
        description: 'empty annotations',
        drawingId: 'drawing-1',
        annotations: [],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalledWith(false, 'c2', 'l1');
      expect(automaticFittingsApi.setNextConnector).toHaveBeenCalledWith(null);
    });

    it('should set next connector to null when next connector is not counted', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'undo-uncounted-next',
        description: 'uncounted next connector',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: false } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'undo-uncounted-next',
        description: 'uncounted next connector',
        drawingId: 'drawing-1',
        annotations: [{ id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: false } as LengthTakeoffCircleAnnotation],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalledWith(false, 'c2', 'l1');
      expect(automaticFittingsApi.setNextConnector).toHaveBeenCalledWith(null);
    });

    it('should NOT check bend but still remove connector when last line is not counted', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'undo-3',
        description: 'uncounted line',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
          { id: 'l2', counted: false } as LengthTakeoffLineAnnotation,
          {
            id: 'c3',
            connectionIds: [{ lineId: 'l2' }, { lineId: 'l3' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'undo-3',
        description: 'uncounted line',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.getBendAngle).not.toHaveBeenCalled();
      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalledWith(false, 'c3', null);
      expect(automaticFittingsApi.setNextConnector).toHaveBeenCalledWith(currentAnnotation.annotations[2]);
    });

    it('should NOT check for bend when less than 5 annotations exist', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'undo-4',
        description: 'too few annotations',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
          { id: 'l2', counted: true } as LengthTakeoffLineAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'undo-4',
        description: 'too few annotations',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.getBendAngle).not.toHaveBeenCalled();
      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalledWith(false, 'l2', 'c2');
      expect(automaticFittingsApi.setNextConnector).toHaveBeenCalledWith(currentAnnotation.annotations[1]);
    });

    it('should NOT check for bend when connector at index length-3 is not counted', () => {
      (automaticFittingsApi.getBendAngle as jest.Mock).mockReturnValue(30);

      const previousAnnotation: AnnotationGroup = {
        id: 'undo-5',
        description: 'uncounted connector',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: false,
          } as LengthTakeoffCircleAnnotation,
          { id: 'l2', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c3',
            connectionIds: [{ lineId: 'l2' }, { lineId: 'l3' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'undo-5',
        description: 'uncounted connector',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: false,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.getBendAngle).not.toHaveBeenCalled();
      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalledWith(false, 'c3', 'l2');
      expect(automaticFittingsApi.setNextConnector).toHaveBeenCalledWith(null);
    });

    it('should NOT check for bend when second line at index length-4 is not counted', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'undo-6',
        description: 'second line uncounted',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: false } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
          { id: 'l2', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c3',
            connectionIds: [{ lineId: 'l2' }, { lineId: 'l3' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'undo-6',
        description: 'second line uncounted',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: false } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.getBendAngle).not.toHaveBeenCalled();
      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalledWith(false, 'c3', 'l2');
      expect(automaticFittingsApi.setNextConnector).toHaveBeenCalledWith(currentAnnotation.annotations[2]);
    });

    it('should NOT process when no annotations were removed (same count)', () => {
      const annotation: AnnotationGroup = {
        id: 'undo-7',
        description: 'no removal',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(annotation);
      currentAnnotationGroupSubject.next(annotation);

      expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled();
    });

    it('should NOT process when annotations were added (draw scenario)', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'undo-8',
        description: 'added not removed',
        drawingId: 'drawing-1',
        annotations: [{ id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'undo-8',
        description: 'added not removed',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled();
    });

    it('should handle edge case with exactly 5 annotations being reduced', () => {
      (automaticFittingsApi.getBendAngle as jest.Mock).mockReturnValue(90);

      const previousAnnotation: AnnotationGroup = {
        id: 'undo-9',
        description: 'edge case 5',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
          { id: 'l2', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c3',
            connectionIds: [{ lineId: 'l2' }, { lineId: 'l3' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'undo-9',
        description: 'edge case 5',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      expect(automaticFittingsApi.getBendAngle).toHaveBeenCalledWith(
        previousAnnotation.annotations[1],
        previousAnnotation.annotations[3]
      );
      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalledWith(true, 'c3', 'l2');
      expect(automaticFittingsApi.setNextConnector).toHaveBeenCalledWith(currentAnnotation.annotations[2]);
    });
  });

  describe('wasAnnotationAdded edge cases', () => {
    beforeEach(() => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);
      (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
      jest.clearAllMocks();
    });

    [
      {
        description: 'null annotations array',
        previousAnnotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
        ],
        currentAnnotations: null as any,
      },
      {
        description: 'undefined annotations array',
        previousAnnotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
        ],
        currentAnnotations: undefined as any,
      },
      {
        description: 'empty annotations array',
        previousAnnotations: [],
        currentAnnotations: [],
      },
    ].forEach((testCase, index) => {
      it(`should handle currentGroup with ${testCase.description}`, () => {
        const previousAnnotation: AnnotationGroup = {
          id: `group-${index + 1}`,
          description: 'test',
          drawingId: 'drawing-1',
          annotations: testCase.previousAnnotations,
        } as AnnotationGroup;

        const currentAnnotation: AnnotationGroup = {
          id: `group-${index + 1}`,
          description: 'test',
          drawingId: 'drawing-1',
          annotations: testCase.currentAnnotations,
        } as AnnotationGroup;

        currentAnnotationGroupSubject.next(previousAnnotation);
        currentAnnotationGroupSubject.next(currentAnnotation);

        expect(automaticFittingsApi.addConnector).not.toHaveBeenCalled();
      });
    });

    it('should handle previousGroup with null annotations and currentGroup with annotations', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'group-4',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: null as any,
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'group-4',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      // previousGroup with null defaults to -1, currentGroup has 3 annotations
      // wasAnnotationAdded returns true (-1 < 3), so addConnector should be called
      expect(automaticFittingsApi.addConnector).toHaveBeenCalledWith(
        currentAnnotation.annotations[2] as LengthTakeoffCircleAnnotation,
        currentAnnotation.annotations[1] as LengthTakeoffLineAnnotation,
        { id: 'group-4', description: 'test' }
      );
    });

    it('should handle previousGroup with undefined annotations and currentGroup with annotations', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'group-5',
        description: 'test',
        drawingId: 'drawing-1',
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'group-5',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      // previousGroup with undefined defaults to -1, currentGroup has 3 annotations
      // wasAnnotationAdded returns true (-1 < 3), so addConnector should be called
      expect(automaticFittingsApi.addConnector).toHaveBeenCalledWith(
        currentAnnotation.annotations[2] as LengthTakeoffCircleAnnotation,
        currentAnnotation.annotations[1] as LengthTakeoffLineAnnotation,
        { id: 'group-5', description: 'test' }
      );
    });

    it('should handle both previousGroup and currentGroup with null annotations', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'group-6',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: null as any,
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'group-6',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: null as any,
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      // Both default to -1, so wasAnnotationAdded returns false (-1 is not < -1)
      expect(automaticFittingsApi.addConnector).not.toHaveBeenCalled();
    });
  });

  describe('wasAnnotationRemoved edge cases', () => {
    beforeEach(() => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);
      (automaticFittingsApi.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
      jest.clearAllMocks();
    });

    it('should return true when exactly 2 annotations were removed', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'group-1',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
          { id: 'l2', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c3',
            connectionIds: [{ lineId: 'l2' }, { lineId: 'l3' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'group-1',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      // Test wasAnnotationRemoved directly (unit test the method)
      const wasRemovedResult = (automaticFittingService as any).wasAnnotationRemoved(
        previousAnnotation,
        currentAnnotation
      );

      // 5 - 2 == 3 should be true
      expect(wasRemovedResult).toBe(true);
    });

    it('should return false when only 1 annotation was removed', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'group-2',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
          { id: 'l2', counted: true } as LengthTakeoffLineAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'group-2',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      // 4 - 2 != 3, removeLastConnector should not be called
      expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled();
    });

    it('should return false when annotations were added instead of removed', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'group-3',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: [{ id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'group-3',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      // 1 - 2 != 3, removeLastConnector should not be called
      expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled();
    });

    it('should handle previousGroup with null annotations', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'group-4',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: null as any,
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'group-4',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: [{ id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      // 0 - 2 != 1, removeLastConnector should not be called
      expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled();
    });

    it('should handle currentGroup with null annotations', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'group-5',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'group-5',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: null as any,
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      // 3 - 2 == 1 (null defaults to 1), removeLastConnector should be called
      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalled();
    });

    it('should handle currentGroup with undefined annotations', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'group-6',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: [
          { id: 'c1', connectionIds: [{ lineId: 'l1' }], counted: true } as LengthTakeoffCircleAnnotation,
          { id: 'l1', counted: true } as LengthTakeoffLineAnnotation,
          {
            id: 'c2',
            connectionIds: [{ lineId: 'l1' }, { lineId: 'l2' }],
            counted: true,
          } as LengthTakeoffCircleAnnotation,
        ],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'group-6',
        description: 'test',
        drawingId: 'drawing-1',
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      // 3 - 2 == 1 (undefined defaults to 1), removeLastConnector should be called
      expect(automaticFittingsApi.removeLastConnector).toHaveBeenCalled();
    });

    it('should handle both groups with null annotations', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'group-7',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: null as any,
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'group-7',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: null as any,
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      // 0 - 2 != 1, removeLastConnector should not be called
      expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled();
    });

    it('should handle empty annotations arrays', () => {
      const previousAnnotation: AnnotationGroup = {
        id: 'group-8',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: [],
      } as AnnotationGroup;

      const currentAnnotation: AnnotationGroup = {
        id: 'group-8',
        description: 'test',
        drawingId: 'drawing-1',
        annotations: [],
      } as AnnotationGroup;

      currentAnnotationGroupSubject.next(previousAnnotation);
      currentAnnotationGroupSubject.next(currentAnnotation);

      // 0 - 2 != 0, removeLastConnector should not be called
      expect(automaticFittingsApi.removeLastConnector).not.toHaveBeenCalled();
    });
  });
});
