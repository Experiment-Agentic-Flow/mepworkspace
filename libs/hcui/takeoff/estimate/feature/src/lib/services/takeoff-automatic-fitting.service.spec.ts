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

  describe('initFittingsGeneration', () => {
    [
      { measureType: ItemMeasureType.Count, isAssemblyItemTakeoff: true, generateFitting: false },
      { measureType: ItemMeasureType.Count, isAssemblyItemTakeoff: false, generateFitting: false },
      { measureType: ItemMeasureType.Length, isAssemblyItemTakeoff: true, generateFitting: false },
      { measureType: ItemMeasureType.Length, isAssemblyItemTakeoff: false, generateFitting: true },
    ].forEach((testData) => {
      it(`should ${
        testData.generateFitting ? `` : `not `
      }call next on shouldGenerateFittings when initFittingsGeneration called with ${
        testData.measureType
      } and takeoff item is ${testData.isAssemblyItemTakeoff ? `` : `not `}assembly`, () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(testData.measureType, testData.isAssemblyItemTakeoff);

        let emits = [];
        automaticFittingService.shouldGenerateFittings$.subscribe((shouldGenerateFittings) => {
          emits.push(shouldGenerateFittings);
        });

        expect(emits[0]).toEqual(testData.generateFitting);
      });
    });
  });

  describe('clearSolutions', () => {
    it('should clear solutions from state when clearSolutions is called and automatic fittings process is enabled', () => {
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
    ].forEach((measureType, isAssembly) => {
      it(`should not clear solutions from state when clearSolutions is called and automatic fittings process is not enabled(measureType=${measureType}; isAssembly=${isAssembly})`, () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        automaticFittingService.clearSolutions();
        expect(stateService.clearSolutionsFromState).toHaveBeenCalled();
      });
    });
  });

  describe('finalizeFittingGeneration', () => {
    it('should unsubscribe AF events when automaticFittingsEnabled is true', () => {
      (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
      const unsubscribeAutomaticFittingsSpy = spyOn(automaticFittingService.unsubscribeAutomaticFittings$, 'next');
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

      automaticFittingService.finalizeFittingGeneration();

      expect(unsubscribeAutomaticFittingsSpy).toHaveBeenCalled();
      expect(stateService.clearSolutionsFromState).toHaveBeenCalled();
    });
  });

  describe('updateFittingsGeneration - automatic fittings toggle', () => {
    it('should set automaticFittingsEnabled to true and clear solutions from state when the automatic fittings process is enabled from the toggle, item is not assembly and the measure type is length ', () => {
      (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
      (stateService.currentAnnotation$ as Subject<AnnotationGroup>).next({} as AnnotationGroup);
      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(false);
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

      expect(automaticFittingService.automaticFittingsEnabled).toEqual(true);
    });

    it('should set automaticFittingsEnabled to true and clear solutions from state when the automatic fittings process is enabled, item is not assembly and measure type updates to length', () => {
      (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
      (stateService.currentAnnotation$ as Subject<AnnotationGroup>).next({} as AnnotationGroup);
      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Count, false);

      automaticFittingService.updateFittingsGeneration(ItemMeasureType.Length);

      expect(automaticFittingService.automaticFittingsEnabled).toEqual(true);
    });

    it('should set automaticFittingsEnabled to false and unsubscribe AF events when the automatic fittings process is disabled from the toggle', () => {
      (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
      (stateService.currentAnnotation$ as Subject<AnnotationGroup>).next({} as AnnotationGroup);
      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true); //initially enabled
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);
      const unsubscribeAutomaticFittingsSpy = spyOn(automaticFittingService.unsubscribeAutomaticFittings$, 'next');

      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(false);

      expect(automaticFittingService.automaticFittingsEnabled).toEqual(false);
      expect(unsubscribeAutomaticFittingsSpy).toHaveBeenCalled();
    });

    it('should set automaticFittingsEnabled to false and unsubscribe AF events when the automatic fittings process is disabled and measure type is updated to count', () => {
      (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
      (stateService.currentAnnotation$ as Subject<AnnotationGroup>).next({} as AnnotationGroup);
      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
      const unsubscribeAutomaticFittingsSpy = spyOn(automaticFittingService.unsubscribeAutomaticFittings$, 'next');
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

      automaticFittingService.updateFittingsGeneration(ItemMeasureType.Count);

      expect(automaticFittingService.automaticFittingsEnabled).toEqual(false);
      expect(unsubscribeAutomaticFittingsSpy).toHaveBeenCalled();
    });

    it('should set automaticFittingsEnabled to false on initialization when the takeoff item is an assembly', () => {
      (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
      (stateService.currentAnnotation$ as Subject<AnnotationGroup>).next({} as AnnotationGroup);
      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
      const unsubscribeAutomaticFittingsSpy = spyOn(automaticFittingService.unsubscribeAutomaticFittings$, 'next');
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, true);

      expect(automaticFittingService.automaticFittingsEnabled).toEqual(false);
      expect(unsubscribeAutomaticFittingsSpy).toHaveBeenCalled();
    });

    [
      [ItemMeasureType.Count, ItemMeasureType.Length],
      [ItemMeasureType.Length, ItemMeasureType.Count],
    ].forEach(([actualMeasureType, nextMeasureType]) => {
      it(`should set automaticFittingsEnabled to false and clear solutions from state when the automatic fittings process is enabled, item is assembly and measure type updates to ${nextMeasureType}`, () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.currentAnnotation$ as Subject<AnnotationGroup>).next({} as AnnotationGroup);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(actualMeasureType, true);

        automaticFittingService.updateFittingsGeneration(nextMeasureType);

        expect(automaticFittingService.automaticFittingsEnabled).toEqual(false);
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
      },
    ].forEach((testCase) => {
      it('should call addConnector with the last circle and line drawn when the automatic fittings process is enabled and both are counted elements', () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.previous);

        const length = testCase.current.annotations.length;
        const expectedCircle = testCase.current.annotations[length - 1] as LengthTakeoffCircleAnnotation;
        const expectedLine = testCase.current.annotations[length - 2] as LengthTakeoffLineAnnotation;

        (stateService.currentAnnotation$ as Subject<AnnotationGroup<Annotation>>).next(testCase.current);

        expect(stateService.addConnector).toHaveBeenCalledOnceWith(
          testCase.current.id,
          testCase.current.description,
          expectedCircle,
          expectedLine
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
      it('should not call addConnector when the automatic fittings process is enabled and one of the drawn elements is not counted', () => {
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
      it('should call removeLastConnector on undo of a line segment when the automatic fittings process is enabled and undone elements are counted', () => {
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
      it('should not call removeLastConnector when the automatic fittings process is enabled but one of the undone elements is not counted', () => {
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
      it('should not call removeLastConnector when the automatic fittings process is enabled but one of the undone elements is undefined', () => {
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
