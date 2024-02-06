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
      { measureType: ItemMeasureType.Count, isAssemblyItemTakeoff: true },
      { measureType: ItemMeasureType.Count, isAssemblyItemTakeoff: false },
      { measureType: ItemMeasureType.Length, isAssemblyItemTakeoff: true },
    ].forEach((testData) => {
      it(`should not call updateConnectorsOnAnnotationDrawn() and updateConnectorsOnAnnotationUndo() when automatic fittings feature is enabled, fitting generation is enabled and initFittingsGeneration is called for ${
        testData.isAssemblyItemTakeoff ? `` : `not `
      }assembly item with measureType ${testData.measureType}.`, () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        const updateConnectorsOnAnnotationDrawnSpy = spyOn(
          automaticFittingService as any,
          'updateConnectorsOnAnnotationDrawn'
        );
        const updateConnectorsOnAnnotationUndoSpy = spyOn(
          automaticFittingService as any,
          'updateConnectorsOnAnnotationUndo'
        );

        automaticFittingService.initFittingsGeneration(testData.measureType, testData.isAssemblyItemTakeoff);

        expect(updateConnectorsOnAnnotationDrawnSpy).not.toHaveBeenCalled();
        expect(updateConnectorsOnAnnotationUndoSpy).not.toHaveBeenCalled();
      });
    });

    [{ measureType: ItemMeasureType.Length, isAssemblyItemTakeoff: false }].forEach((testData) => {
      it(`should call updateConnectorsOnAnnotationDrawn() and updateConnectorsOnAnnotationUndo() when automatic fittings feature is enabled, fitting generation is enabled and initFittingsGeneration is called for not assembly item with measureType length`, () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        const updateConnectorsOnAnnotationDrawnSpy = spyOn(
          automaticFittingService as any,
          'updateConnectorsOnAnnotationDrawn'
        );
        const updateConnectorsOnAnnotationUndoSpy = spyOn(
          automaticFittingService as any,
          'updateConnectorsOnAnnotationUndo'
        );

        automaticFittingService.initFittingsGeneration(testData.measureType, testData.isAssemblyItemTakeoff);

        expect(updateConnectorsOnAnnotationDrawnSpy).toHaveBeenCalled();
        expect(updateConnectorsOnAnnotationUndoSpy).toHaveBeenCalled();
      });
    });

    it(`should not call updateConnectorsOnAnnotationDrawn() and updateConnectorsOnAnnotationUndo() when automatic fittings feature is disabled and initFittingsGeneration is called for not assembly item with measureType length.`, () => {
      (stateService.featureAutomaticFittings$ as Subject<boolean>).next(false);
      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
      const updateConnectorsOnAnnotationDrawnSpy = spyOn(
        automaticFittingService as any,
        'updateConnectorsOnAnnotationDrawn'
      );
      const updateConnectorsOnAnnotationUndoSpy = spyOn(
        automaticFittingService as any,
        'updateConnectorsOnAnnotationUndo'
      );

      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);

      expect(updateConnectorsOnAnnotationDrawnSpy).not.toHaveBeenCalled();
      expect(updateConnectorsOnAnnotationUndoSpy).not.toHaveBeenCalled();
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
    it('should call clearSolutionsFromState from state and unsubscribe AF events when automatic fittings feature is enabled, fitting generation is enabled and item is not assembly and measureType is length', () => {
      (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);
      const unsubscribeAutomaticFittingsSpy = spyOn(
        (automaticFittingService as any).unsubscribeAutomaticFittings$,
        'next'
      );
      automaticFittingService.finalizeFittingGeneration();

      expect(stateService.clearSolutionsFromState).toHaveBeenCalled();
      expect(unsubscribeAutomaticFittingsSpy).toHaveBeenCalled();
    });

    it('should not call clearSolutionsFromState from state nor unsubscribe AF events when automatic fittings feature is enabled and fitting generation is not enabled', () => {
      (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(false);
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);
      const unsubscribeAutomaticFittingsSpy = spyOn(
        (automaticFittingService as any).unsubscribeAutomaticFittings$,
        'next'
      );

      automaticFittingService.finalizeFittingGeneration();

      expect(stateService.clearSolutionsFromState).not.toHaveBeenCalled();
      expect(unsubscribeAutomaticFittingsSpy).not.toHaveBeenCalled();
    });
  });

  describe('updateFittingsGeneration with automatic fittings feature on', () => {
    it('should call updateConnectorsOnAnnotationDrawn() and updateConnectorsOnAnnotationUndo() when the automatic fittings generation is enabled from the toggle, item is not assembly and the measure type is length', () => {
      (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(false);
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);
      const updateConnectorsOnAnnotationDrawnSpy = spyOn(
        automaticFittingService as any,
        'updateConnectorsOnAnnotationDrawn'
      );
      const updateConnectorsOnAnnotationUndoSpy = spyOn(
        automaticFittingService as any,
        'updateConnectorsOnAnnotationUndo'
      );
      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);

      expect(updateConnectorsOnAnnotationDrawnSpy).toHaveBeenCalled();
      expect(updateConnectorsOnAnnotationUndoSpy).toHaveBeenCalled();
    });

    it('should call updateConnectorsOnAnnotationDrawn() and updateConnectorsOnAnnotationUndo() when the automatic fittings generation is enabled, item is not assembly and measure type updates to length', () => {
      (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Count, false);
      const updateConnectorsOnAnnotationDrawnSpy = spyOn(
        automaticFittingService as any,
        'updateConnectorsOnAnnotationDrawn'
      );
      const updateConnectorsOnAnnotationUndoSpy = spyOn(
        automaticFittingService as any,
        'updateConnectorsOnAnnotationUndo'
      );

      automaticFittingService.updateFittingsGeneration(ItemMeasureType.Length);

      expect(updateConnectorsOnAnnotationDrawnSpy).toHaveBeenCalled();
      expect(updateConnectorsOnAnnotationUndoSpy).toHaveBeenCalled();
    });

    [
      [ItemMeasureType.Count, ItemMeasureType.Length],
      [ItemMeasureType.Length, ItemMeasureType.Count],
    ].forEach(([actualMeasureType, nextMeasureType]) => {
      it(`should call unsubscribe AF event when the automatic fittings generation is enabled, item is assembly and measure type updates to ${nextMeasureType}`, () => {
        (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
        (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
        automaticFittingService.initFittingsGeneration(actualMeasureType, true);
        const unsubscribeAutomaticFittingsSpy = spyOn(
          (automaticFittingService as any).unsubscribeAutomaticFittings$,
          'next'
        );

        automaticFittingService.updateFittingsGeneration(nextMeasureType);

        expect(unsubscribeAutomaticFittingsSpy).toHaveBeenCalled();
      });
    });

    it('should call unsubscribe AF event when the automatic fittings generation is disabled from the toggle even takeoff item is not assembly and measure type is length', () => {
      (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true); //initially enabled
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);
      const unsubscribeAutomaticFittingsSpy = spyOn(
        (automaticFittingService as any).unsubscribeAutomaticFittings$,
        'next'
      );

      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(false);

      expect(unsubscribeAutomaticFittingsSpy).toHaveBeenCalled();
    });

    it('should unsubscribe AF events when the automatic fittings generation is disabled and measure type is updated to count', () => {
      (stateService.featureAutomaticFittings$ as Subject<boolean>).next(true);
      (stateService.isFittingGenerationEnabled$ as Subject<boolean>).next(true);
      automaticFittingService.initFittingsGeneration(ItemMeasureType.Length, false);
      const unsubscribeAutomaticFittingsSpy = spyOn(
        (automaticFittingService as any).unsubscribeAutomaticFittings$,
        'next'
      );

      automaticFittingService.updateFittingsGeneration(ItemMeasureType.Count);

      expect(unsubscribeAutomaticFittingsSpy).toHaveBeenCalled();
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
      it('should call addConnector with the last circle and line drawn when both are counted elements', () => {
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
      it('should not call addConnector when one of the drawn elements is not counted', () => {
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
      it('should call removeLastConnector on undo of a line segment when undone elements are counted', () => {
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
      it('should not call removeLastConnector when one of the undone elements is not counted', () => {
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
      it('should not call removeLastConnector when one of the undone elements is undefined', () => {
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
