import { TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  Annotation,
  AnnotationGroup,
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Subject } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { TakeoffAutomaticFittingService } from './takeoff-automatic-fitting.service';

describe('AutomaticFittingService', () => {
  let automaticFittingService: TakeoffAutomaticFittingService;
  let stateService: StateService;

  beforeEach(() => {
    stateService = jasmine.createSpyObj('StateService', [
      'clearSolutionsFromState',
      'addConnector',
      'removeLastConnector',
    ]);

    stateService.featureAutomaticFittings$ = new Subject<boolean>();
    stateService.isFittingGenerationEnabled$ = new Subject<boolean>();
    stateService.currentAnnotation$ = new Subject<AnnotationGroup>();

    TestBed.configureTestingModule({
      providers: [TakeoffAutomaticFittingService, { provide: StateService, useValue: stateService }],
    });

    automaticFittingService = TestBed.inject(TakeoffAutomaticFittingService);
  });

  it('should be created', () => {
    expect(automaticFittingService).toBeTruthy();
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
      } as AnnotationGroup<Annotation>,
      current: {
        id: '2',
        description: 'description',
        annotations: [
          { id: '11', connectionIds: [{ lineId: '12' }] },
          { id: '12', counted: true },
          { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
        ],
      } as AnnotationGroup<Annotation>,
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
          (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
          (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

          automaticFittingService.initFittingsGeneration(testData.measureType, testData.isAssemblyItemTakeoff);

          (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
          (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

          expect(stateService.removeLastConnector).not.toHaveBeenCalled();
        });
      });

      it(`should be called when automatic fittings feature is enabled, fitting generation is enabled and initFittingsGeneration is called for not assembly item with measureType length`, () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.removeLastConnector).toHaveBeenCalled();
      });

      it(`should not be called when automatic fittings feature is disabled and initFittingsGeneration is called for not assembly item with measureType length.`, () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(false);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.removeLastConnector).not.toHaveBeenCalled();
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
      } as AnnotationGroup<Annotation>,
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
      } as AnnotationGroup<Annotation>,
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
          (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
          (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

          automaticFittingService.initFittingsGeneration(testData.measureType, testData.isAssemblyItemTakeoff);

          (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
          (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

          expect(stateService.addConnector).not.toHaveBeenCalled();
        });
      });

      it(`should be called when automatic fittings feature is enabled, fitting generation is enabled and initFittingsGeneration is called for not assembly item with measureType length`, () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        const expectedAnnotation = { id: '2', description: 'description' };
        const expectedConnector = {
          id: '15',
          connectionIds: [{ lineId: '14' }, { lineId: '16' }],
          counted: true,
        } as LengthTakeoffCircleAnnotation;
        const expectedLine = { id: '14', counted: true } as LengthTakeoffLineAnnotation;
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.addConnector).toHaveBeenCalledWith(
          expectedAnnotation.id,
          expectedAnnotation.description,
          expectedConnector,
          expectedLine
        );
      });

      it(`should not be called when automatic fittings feature is disabled and initFittingsGeneration is called for not assembly item with measureType length.`, () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(false);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.addConnector).not.toHaveBeenCalled();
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
      } as AnnotationGroup<Annotation>,
      current: {
        id: '2',
        description: 'description',
        annotations: [
          { id: '11', connectionIds: [{ lineId: '12' }] },
          { id: '12', counted: true },
          { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
        ],
      } as AnnotationGroup<Annotation>,
    },
  ].forEach((testCase) => {
    describe('updateFittingsGeneration: removeLastConnector', () => {
      it('should be called when the automatic fittings generation is enabled, item is not assembly and measure type updates to length', () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Count, false);

        automaticFittingService.updateFittingsGeneration(ItemMeasureType.Length);

        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.removeLastConnector).toHaveBeenCalled();
      });

      it('should not be called when the automatic fittings generation is enabled, item is not assembly and measure type updates to count', () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        automaticFittingService.updateFittingsGeneration(ItemMeasureType.Count);

        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.removeLastConnector).not.toHaveBeenCalled();
      });

      [
        [ItemMeasureType.Count, ItemMeasureType.Length],
        [ItemMeasureType.Length, ItemMeasureType.Count],
      ].forEach(([actualMeasureType, nextMeasureType]) => {
        it(`should not be called when the automatic fittings generation is enabled, item is assembly and measure type updates to ${nextMeasureType}`, () => {
          (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
          (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
          automaticFittingService.initFittingsGeneration(actualMeasureType, true);

          automaticFittingService.updateFittingsGeneration(nextMeasureType);

          (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
          (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

          expect(stateService.removeLastConnector).not.toHaveBeenCalled();
        });
      });

      [
        [ItemMeasureType.Count, ItemMeasureType.Length],
        [ItemMeasureType.Length, ItemMeasureType.Count],
      ].forEach(([actualMeasureType, nextMeasureType]) => {
        it(`should not be called when the automatic fittings generation is disabled and measure type is updated to ${nextMeasureType}`, () => {
          (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
          (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(false);
          automaticFittingService.initFittingsGeneration(actualMeasureType, false);

          automaticFittingService.updateFittingsGeneration(nextMeasureType);

          (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
          (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

          expect(stateService.removeLastConnector).not.toHaveBeenCalled();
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
      } as AnnotationGroup<Annotation>,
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
      } as AnnotationGroup<Annotation>,
    },
  ].forEach((testCase) => {
    describe('updateFittingsGeneration: addConnector', () => {
      it('should be called when the automatic fittings generation is enabled, item is not assembly and measure type updates to length', () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Count, false);

        automaticFittingService.updateFittingsGeneration(ItemMeasureType.Length);

        const expectedAnnotation = { id: '2', description: 'description' };
        const expectedConnector = {
          id: '15',
          connectionIds: [{ lineId: '14' }, { lineId: '16' }],
          counted: true,
        } as LengthTakeoffCircleAnnotation;
        const expectedLine = { id: '14', counted: true } as LengthTakeoffLineAnnotation;
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.addConnector).toHaveBeenCalledWith(
          expectedAnnotation.id,
          expectedAnnotation.description,
          expectedConnector,
          expectedLine
        );
      });

      it('should not be called when the automatic fittings generation is enabled, item is not assembly and measure type updates to count', () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        automaticFittingService.updateFittingsGeneration(ItemMeasureType.Count);

        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.addConnector).not.toHaveBeenCalled();
      });

      [
        [ItemMeasureType.Count, ItemMeasureType.Length],
        [ItemMeasureType.Length, ItemMeasureType.Count],
      ].forEach(([actualMeasureType, nextMeasureType]) => {
        it(`should not be called when the automatic fittings generation is enabled, item is assembly and measure type updates to ${nextMeasureType}`, () => {
          (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
          (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
          automaticFittingService.initFittingsGeneration(actualMeasureType, true);

          automaticFittingService.updateFittingsGeneration(nextMeasureType);

          (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
          (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

          expect(stateService.addConnector).not.toHaveBeenCalled();
        });
      });

      [
        [ItemMeasureType.Count, ItemMeasureType.Length],
        [ItemMeasureType.Length, ItemMeasureType.Count],
      ].forEach(([actualMeasureType, nextMeasureType]) => {
        it(`should not be called when the automatic fittings generation is disabled and measure type is updated to ${nextMeasureType}`, () => {
          (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
          (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(false);
          automaticFittingService.initFittingsGeneration(actualMeasureType, false);

          automaticFittingService.updateFittingsGeneration(nextMeasureType);

          (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
          (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

          expect(stateService.addConnector).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('clearSolutions', () => {
    it('should call clear solutions from state when automatic fittings feature is enabled, fitting generation is enabled and clearSolutions is called', () => {
      (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

      automaticFittingService.clearSolutions();

      expect(stateService.clearSolutionsFromState).toHaveBeenCalled();
    });

    [
      { measureType: ItemMeasureType.Count, isAssemblyItemTakeoff: false },
      { measureType: ItemMeasureType.Count, isAssemblyItemTakeoff: true },
      { measureType: ItemMeasureType.Length, isAssemblyItemTakeoff: true },
    ].forEach(({ measureType, isAssemblyItemTakeoff }) => {
      it(`should not call clear solutions from state when automatic fittings feature is enabled, fitting generation is enabled for item with measureType:${measureType}; isAssembly=${isAssemblyItemTakeoff} and clearSolutions is called`, () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(measureType, isAssemblyItemTakeoff);

        automaticFittingService.clearSolutions();

        expect(stateService.clearSolutionsFromState).not.toHaveBeenCalled();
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
        } as AnnotationGroup<Annotation>,
        current: {
          id: '2',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12', counted: true },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          ],
        } as AnnotationGroup<Annotation>,
      },
    ].forEach((testCase) => {
      it(`should call clearSolutionsFromState and don't call removeLastConnector when automatic fittings feature is enabled, fitting generation is enabled and item is not assembly and measureType is length`, () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        automaticFittingService.finalizeFittingGeneration();

        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.clearSolutionsFromState).toHaveBeenCalled();
        expect(stateService.removeLastConnector).not.toHaveBeenCalled();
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
        } as AnnotationGroup<Annotation>,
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
        } as AnnotationGroup<Annotation>,
      },
    ].forEach((testCase) => {
      it(`should call clearSolutionsFromState and don't call addConnector when automatic fittings feature is enabled, fitting generation is enabled and item is not assembly and measureType is length`, () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        automaticFittingService.finalizeFittingGeneration();

        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.clearSolutionsFromState).toHaveBeenCalled();
        expect(stateService.addConnector).not.toHaveBeenCalled();
      });
    });

    it('should not call clearSolutionsFromState when automatic fittings feature is enabled and fitting generation is not enabled', () => {
      (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(false);
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

      automaticFittingService.finalizeFittingGeneration();

      expect(stateService.clearSolutionsFromState).not.toHaveBeenCalled();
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
      } as AnnotationGroup<Annotation>,
      current: {
        id: '2',
        description: 'description',
        annotations: [
          { id: '11', connectionIds: [{ lineId: '12' }] },
          { id: '12', counted: true },
          { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
        ],
      } as AnnotationGroup<Annotation>,
    },
  ].forEach((testCase) => {
    describe('toggle automatic fitting: removeLastConnector', () => {
      it('should be called when the automatic fittings generation is enabled from the toggle, item is not assembly and the measure type is length', () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(false);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.removeLastConnector).toHaveBeenCalled();
      });

      it('should not be called when the automatic fittings generation is disabled from the toggle even takeoff item is not assembly and measure type is length', () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true); //initially enabled
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(false);

        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.removeLastConnector).not.toHaveBeenCalled();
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
      } as AnnotationGroup<Annotation>,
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
      } as AnnotationGroup<Annotation>,
    },
  ].forEach((testCase) => {
    describe('toggle automatic fitting: addConnector', () => {
      it('should be called when the automatic fittings generation is enabled from the toggle, item is not assembly and the measure type is length', () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(false);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

        const expectedAnnotation = { id: '2', description: 'description' };
        const expectedConnector = {
          id: '15',
          connectionIds: [{ lineId: '14' }, { lineId: '16' }],
          counted: true,
        } as LengthTakeoffCircleAnnotation;
        const expectedLine = { id: '14', counted: true } as LengthTakeoffLineAnnotation;
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.addConnector).toHaveBeenCalledWith(
          expectedAnnotation.id,
          expectedAnnotation.description,
          expectedConnector,
          expectedLine
        );
      });

      it('should not be called when the automatic fittings generation is disabled from the toggle even takeoff item is not assembly and measure type is length', () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true); //initially enabled
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(false);

        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.addConnector).not.toHaveBeenCalled();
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
        } as AnnotationGroup<Annotation>,
        current: {
          id: '3',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12', counted: true },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          ],
        } as AnnotationGroup<Annotation>,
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
        } as AnnotationGroup<Annotation>,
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
        } as AnnotationGroup<Annotation>,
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
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.addConnector).toHaveBeenCalledWith(
          testCase.expectedResult.annotation.id,
          testCase.expectedResult.annotation.description,
          testCase.expectedResult.connector,
          testCase.expectedResult.line
        );
      });
    });

    [
      {
        previous: {
          id: '3',
          description: 'description',
          annotations: [],
        } as AnnotationGroup<Annotation>,
        current: {
          id: '3',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12' },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          ],
        } as AnnotationGroup<Annotation>,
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
        } as AnnotationGroup<Annotation>,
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
        } as AnnotationGroup<Annotation>,
      },
    ].forEach((testCase) => {
      it('should not call addConnector when one of the drawn elements is not counted when automatic fittings feature is enabled, fitting generation is enabled for not assembly takeoff item with measureType length', () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.addConnector).not.toHaveBeenCalled();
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
        } as AnnotationGroup<Annotation>,
        current: {
          id: '3',
          description: 'description',
          annotations: [],
        } as AnnotationGroup<Annotation>,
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
        } as AnnotationGroup<Annotation>,
        current: {
          id: '2',
          description: 'description',
          annotations: [
            { id: '11', connectionIds: [{ lineId: '12' }] },
            { id: '12', counted: true },
            { id: '13', connectionIds: [{ lineId: '12' }, { lineId: '14' }], counted: true },
          ],
        } as AnnotationGroup<Annotation>,
      },
    ].forEach((testCase) => {
      it('should call removeLastConnector on undo of a line segment when undone elements are counted and when automatic fittings feature is enabled, fitting generation is enabled for not assembly takeoff item with measureType length', () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.removeLastConnector).toHaveBeenCalled();
      });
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
        } as AnnotationGroup<Annotation>,
        current: {
          id: '3',
          description: 'description',
          annotations: [],
        } as AnnotationGroup<Annotation>,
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
        } as AnnotationGroup<Annotation>,
        current: {
          id: '2',
          description: 'description',
          annotations: [],
        } as AnnotationGroup<Annotation>,
      },
    ].forEach((testCase) => {
      it('should not call removeLastConnector when one of the undone elements is not counted and when automatic fittings feature is enabled, fitting generation is enabled for not assembly takeoff item with measureType length', () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.removeLastConnector).not.toHaveBeenCalled();
      });
    });

    [
      {
        previous: {
          id: '3',
          description: 'description',
          annotations: [{ id: '11', connectionIds: [{ lineId: '12' }] }],
        } as AnnotationGroup<Annotation>,
        current: {
          id: '3',
          description: 'description',
          annotations: [],
        } as AnnotationGroup<Annotation>,
      },
      {
        previous: {
          id: '2',
          description: 'description',
          annotations: [],
        } as AnnotationGroup<Annotation>,
        current: {
          id: '2',
          description: 'description',
          annotations: [],
        } as AnnotationGroup<Annotation>,
      },
    ].forEach((testCase) => {
      it('should not call removeLastConnector when one of the undone elements is undefined and when automatic fittings feature is enabled, fitting generation is enabled for not assembly takeoff item with measureType length', () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.removeLastConnector).not.toHaveBeenCalled();
      });
    });
  });
});
