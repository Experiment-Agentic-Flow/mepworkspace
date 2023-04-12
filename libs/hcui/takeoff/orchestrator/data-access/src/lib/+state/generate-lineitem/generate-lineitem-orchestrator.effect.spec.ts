import { TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as AutomaticFittingsAction from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { AutomaticFittingsFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import * as SharedTakeoffAction from '@hcworkspace/hcui/takeoff/shared/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import * as EstimateTakeoffAction from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import {
  TakeoffOrchestratorAction,
  TakeoffOrchestratorDataAccessStateServiceInterface,
  TakeoffWbsBuilderService,
} from '@hcworkspace/takeoff/orchestrator/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { of, ReplaySubject } from 'rxjs';
import { GenerateLineItemOrchestratorEffects } from './generate-lineitem-orchestrator.effect';

describe('GenerateLineItemOrchestratorEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    const takeoffWbsBuilderServiceStub = MockService(TakeoffWbsBuilderService, {
      setWbsPropertiesForLineItem: () => {},
    });
    
    const stateServiceStub: TakeoffOrchestratorDataAccessStateServiceInterface = {
      featureDevRefactorTakeoff$: of(true),
    };

    actions$ = new ReplaySubject(1);

    let estimatesFacadeStub = {
      selectedEstimateId$: of(''),
    } as any;

    let drawingsFacadeStub = {
      selectedDrawing$: of({ id: '' }),
    } as any;

    let annotationsFacadeStub = {
      currentAnnotation$: of({
        id: '',
        annotations: [],
      }),
    } as any;

    let takeoffLabor = <any>{
      labor: 0,
      laborQuantity: 0,
      laborTotal: 0,
    };

    let takeoffPricing = <any>{
      priceTotal: 0,
      priceQuantity: 0,
      price: 0,
    };

    let sharedTakeoffFacadeStub = {
      activeTakeoff$: of({
        catalog: '',
        catalogNumber: '',
        description: '',
        itemId: '',
        itemType: '',
        manufacturer: '',
        measureType: ItemMeasureType.Count,
        count: 0,
        labor: takeoffLabor,
        pricing: takeoffPricing,
      }),
    } as any;

    let automaticFittingsFacadeStub = {
      isFittingGenerationEnabled$: of(false),
    } as any;

    let wbsFacadeStub = {
      selectedNodesExtended$: of([]),
    } as any;

    TestBed.configureTestingModule({
      providers: [
        GenerateLineItemOrchestratorEffects,
        { provide: EstimatesFacade, useFactory: () => MockService(EstimatesFacade, estimatesFacadeStub) },
        { provide: DrawingsFacade, useFactory: () => MockService(DrawingsFacade, drawingsFacadeStub) },
        { provide: AnnotationsFacade, useFactory: () => MockService(AnnotationsFacade, annotationsFacadeStub) },
        { provide: SharedTakeoffFacade, useFactory: () => MockService(SharedTakeoffFacade, sharedTakeoffFacadeStub) },
        {
          provide: AutomaticFittingsFacade,
          useFactory: () => MockService(AutomaticFittingsFacade, automaticFittingsFacadeStub),
        },
        { provide: WbsFacade, useFactory: () => MockService(WbsFacade, wbsFacadeStub) },
        { provide: TakeoffWbsBuilderService, useFactory: () => takeoffWbsBuilderServiceStub },
        { provide: TakeoffOrchestratorDataAccessStateServiceInterface, useFactory: () => stateServiceStub },
        provideMockActions(() => actions$),
        provideMockStore({}),
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(GenerateLineItemOrchestratorEffects);
    expect(subject).toBeTruthy();
  });

  describe('generateEstimateLineItem$', () => {
    it('should dispatch the lineItemGenerated action', () => {
      const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));

      actions$.next(TakeoffOrchestratorAction.generateLineItem);

      expect(emits[0]).toEqual(jasmine.objectContaining(TakeoffOrchestratorAction.lineItemGenerated({} as any)));
    });
  });

  describe('generateAutoFittingLineItems$', () => {
    it('should dispatch the getConnectorPoints action', () => {
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      autoFittings.isFittingGenerationEnabled$ = of(true);

      const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
      const emits = [];
      effect.generateAutoFittingLineItems$.subscribe((action) => emits.push(action));

      actions$.next(TakeoffOrchestratorAction.lineItemGenerated);

      expect(emits[0]).toEqual(jasmine.objectContaining(AutomaticFittingsAction.getConnectorPoints({} as any)));
    });
  });

  describe('createLineItemWithoutAnnotations$', () => {
    it('should dispatch the createLineItem action', () => {
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      autoFittings.isFittingGenerationEnabled$ = of(false);

      const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
      const emits = [];
      effect.createLineItemWithoutAnnotations$.subscribe((action) => emits.push(action));

      actions$.next(
        TakeoffOrchestratorAction.lineItemGenerated({ estimateLineItem: { annotationGroupId: '' } as EstimateLineItem })
      );

      expect(emits[0]).toEqual(jasmine.objectContaining(EstimateTakeoffAction.createLineItem({} as any)));
    });
  });

  describe('createLineItemWithAnnotations$', () => {
    it('should dispatch the saveTakeoff action', () => {
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      autoFittings.isFittingGenerationEnabled$ = of(false);

      const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
      const emits = [];
      effect.createLineItemWithAnnotations$.subscribe((action) => emits.push(action));

      actions$.next(
        TakeoffOrchestratorAction.lineItemGenerated({
          estimateLineItem: { annotationGroupId: '123' } as EstimateLineItem,
        })
      );

      expect(emits[0]).toEqual(jasmine.objectContaining(TakeoffOrchestratorAction.saveTakeoff({} as any)));
    });
  });

  describe('createLineItemsWithAutoFittings$', () => {
    it('should dispatch the saveTakeoff action', () => {
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      autoFittings.isFittingGenerationEnabled$ = of(true);
      const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
      const emits = [];
      effect.createLineItemsWithAutoFittings$.subscribe((action) => emits.push(action));

      actions$.next(
        AutomaticFittingsAction.generateLineItemFittingsSuccess({
          estimateLineItem: {} as EstimateLineItem,
          automaticFittings: [],
        })
      );

      expect(emits[0]).toEqual(jasmine.objectContaining(TakeoffOrchestratorAction.saveTakeoff({} as any)));
    });
  });

  describe('takeoffSuccess$', () => {
    [TakeoffOrchestratorAction.takeoffCreated, EstimateTakeoffAction.createLineItemSuccess].forEach((successAction) => {
      it('should dispatch the takeoffCommitSuccess when takeoff has been created successfully', () => {
        const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
        const emits = [];
        effect.takeoffSuccess$.subscribe((action) => emits.push(action));

        actions$.next(successAction);

        expect(emits[0]).toEqual(jasmine.objectContaining(SharedTakeoffAction.takeoffCommitSuccess()));
      });
    });

    [TakeoffOrchestratorAction.takeoffCreated, EstimateTakeoffAction.createLineItemSuccess].forEach((successAction) => {
      it('should NOT dispatch the takeoffCommitSuccess action when the refactor flag is disabled', () => {
        const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface);
        stateService.featureDevRefactorTakeoff$ = of(false);
        const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
        const emits = [];
        effect.takeoffSuccess$.subscribe((action) => emits.push(action));

        actions$.next(successAction);

        expect(emits.length).toEqual(0);
      });
    });
  });

  describe('takeoffError$', () => {
    [TakeoffOrchestratorAction.takeoffError, EstimateTakeoffAction.estimateTakeoffError].forEach((errorAction) => {
      it('should dispatch the takeoffCommitFailure action when an error occurs creating takeoff', () => {
        const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
        const emits = [];
        effect.takeoffError$.subscribe((action) => emits.push(action));

        actions$.next(errorAction);

        expect(emits[0]).toEqual(jasmine.objectContaining(SharedTakeoffAction.takeoffCommitFailure()));
      });
    });

    [TakeoffOrchestratorAction.takeoffError, EstimateTakeoffAction.estimateTakeoffError].forEach((errorAction) => {
      it('should NOT dispatch the takeoffCommitFailure action when the refactor flag is disabled', () => {
        const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface);
        stateService.featureDevRefactorTakeoff$ = of(false);
        const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
        const emits = [];
        effect.takeoffError$.subscribe((action) => emits.push(action));

        actions$.next(errorAction);

        expect(emits.length).toEqual(0);
      });
    });
  });
});
