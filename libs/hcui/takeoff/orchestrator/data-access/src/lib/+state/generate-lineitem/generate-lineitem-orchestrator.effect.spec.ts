import { TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as AutomaticFittingsAction from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { AutomaticFittingsFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import * as SharedTakeoffAction from '@hcworkspace/hcui/takeoff/shared/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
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
      featureDevRefactorTakeoff$: of(false),
      selectedEstimateId$: of(''),
      selectedDrawing$: of(<any>{ id: '' }),
      currentAnnotation$: of(<any>{
        id: '',
        annotations: [],
      }),
      selectedNodesExtended$: of([]),
    };

    actions$ = new ReplaySubject(1);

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

    TestBed.configureTestingModule({
      providers: [
        GenerateLineItemOrchestratorEffects,
        { provide: SharedTakeoffFacade, useFactory: () => MockService(SharedTakeoffFacade, sharedTakeoffFacadeStub) },
        {
          provide: AutomaticFittingsFacade,
          useFactory: () => MockService(AutomaticFittingsFacade, automaticFittingsFacadeStub),
        },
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
    it('should check for and create auto fittings if auto fittings are enabled and has a length based annotation drawn on the canvas', () => {
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface)

      stateService.currentAnnotation$ = of(<any>{
        id: "ann_12345",
        annotations: [
          {id:"5678"}
        ]
      });
      stateService.selectedDrawing$ = of(<any>{
        id: "draw_123456",
        name: "test drawing"
      });
      stateService.selectedEstimateId$ = of("est_1234");

      sharedTakeoffFacade.activeTakeoff$ = of(<any>{
        id: "123456",
        catalogNumber: 'catalog-number-1',
        description: 'description',
        itemId: 'item-id',
        itemType: 'item-type',
        manufacturer: 'manufacturer',
        pricing: {
          price: 3.89,
          priceQuantity: 2.5,
          priceTotal: 7.54,
        },
        labor: {
          labor: 3,
          laborUnit: 5.4,
          laborTotal: 22.5,
        },
        measureType: 'length',
      });

      autoFittings.isFittingGenerationEnabled$ = of(true);

      const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));

      const line: Partial<EstimateLineItem> = {
        material: "copper",
        sizeString: "1/4",
        sizes: ["1/4","1/2"]
      };
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line }));

      expect(emits[0]).toEqual(AutomaticFittingsAction.getConnectorPoints(<any>{
        estimateLineItem: jasmine.objectContaining(<any>{
          id: "123456",
          material: "copper",
          sizeString: "1/4",
          sizes: ["1/4","1/2"],
          catalogNumber: 'catalog-number-1',
          itemDescription: 'description',
          annotationGroupId: "ann_12345",
          drawingId: "draw_123456",
          drawingName: "test drawing",
          estimateId: "est_1234"
        })
      }));
    });

    it('should dispatch the createLineItem action if auto fitting are enabled line item is length based but the length was entered manually and not drawn on the canvas', () => {
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface)

      autoFittings.isFittingGenerationEnabled$ = of(true);
      stateService.currentAnnotation$ = of(null);
      stateService.selectedDrawing$ = of(<any>{
        id: "draw_123456",
        name: "test drawing"
      });
      stateService.selectedEstimateId$ = of("est_1234");

      sharedTakeoffFacade.activeTakeoff$ = of(<any>{
        id: "123456",
        catalogNumber: 'catalog-number-1',
        description: 'description',
        itemId: 'item-id',
        itemType: 'item-type',
        manufacturer: 'manufacturer',
        pricing: {
          price: 3.89,
          priceQuantity: 2.5,
          priceTotal: 7.54,
        },
        labor: {
          labor: 3,
          laborUnit: 5.4,
          laborTotal: 22.5,
        },
        measureType: 'length',
      });

      const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));

      const line: Partial<EstimateLineItem> = {
        material: "copper",
        sizeString: "1/4",
        sizes: ["1/4","1/2"]
      };
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line }));

      expect(emits[0]).toEqual(EstimateTakeoffAction.createLineItem(<any>{
        item: jasmine.objectContaining(<any>{
          id: "123456",
          material: "copper",
          sizeString: "1/4",
          sizes: ["1/4","1/2"],
          catalogNumber: 'catalog-number-1',
          itemDescription: 'description',
          annotationGroupId: undefined,
          drawingId: "draw_123456",
          drawingName: "test drawing",
          estimateId: "est_1234"
        })
      }));
    });

    it('should dispatch the createLineItemsAnnotations action if auto fitting are enabled but line item is count based', () => {
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface)

      stateService.currentAnnotation$ = of(<any>{
        id: "ann_12345",
        annotations: [
          {id:"5678"}
        ]
      });
      stateService.selectedDrawing$ = of(<any>{
        id: "draw_123456",
        name: "test drawing"
      });
      stateService.selectedEstimateId$ = of("est_1234");

      sharedTakeoffFacade.activeTakeoff$ = of(<any>{
        id: "123456",
        catalogNumber: 'catalog-number-1',
        description: 'description',
        itemId: 'item-id',
        itemType: 'item-type',
        manufacturer: 'manufacturer',
        pricing: {
          price: 3.89,
          priceQuantity: 2.5,
          priceTotal: 7.54,
        },
        labor: {
          labor: 3,
          laborUnit: 5.4,
          laborTotal: 22.5,
        },
        measureType: 'count',
      });

      autoFittings.isFittingGenerationEnabled$ = of(true);

      const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));

      const line: Partial<EstimateLineItem> = {
        material: "copper",
        sizeString: "1/4",
        sizes: ["1/4","1/2"]
      };
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line }));

      expect(emits[0]).toEqual(TakeoffOrchestratorAction.createLineItemsAnnotations(<any>{
        lineItems: [jasmine.objectContaining(<any>{
          id: "123456",
          material: "copper",
          sizeString: "1/4",
          sizes: ["1/4","1/2"],
          catalogNumber: 'catalog-number-1',
          itemDescription: 'description',
          annotationGroupId: "ann_12345",
          drawingId: "draw_123456",
          drawingName: "test drawing",
          estimateId: "est_1234"
        })],
        annotationGroup: <any>{
          id: "ann_12345",
          annotations: [
            {id:"5678"}
          ]
        }
      }));
    });

    it('should dispatch the createLineItemsAnnotations action if auto fittings are not enabled', () => {
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface)

      stateService.currentAnnotation$ = of(<any>{
        id: "ann_12345",
        annotations: [
          {id:"5678"}
        ]
      });
      stateService.selectedDrawing$ = of(<any>{
        id: "draw_123456",
        name: "test drawing"
      });
      stateService.selectedEstimateId$ = of("est_1234");

      sharedTakeoffFacade.activeTakeoff$ = of(<any>{
        id: "123456",
        catalogNumber: 'catalog-number-1',
        description: 'description',
        itemId: 'item-id',
        itemType: 'item-type',
        manufacturer: 'manufacturer',
        pricing: {
          price: 3.89,
          priceQuantity: 2.5,
          priceTotal: 7.54,
        },
        labor: {
          labor: 3,
          laborUnit: 5.4,
          laborTotal: 22.5,
        },
        measureType: 'length',
      });

      autoFittings.isFittingGenerationEnabled$ = of(false);

      const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));

      const line: Partial<EstimateLineItem> = {
        material: "copper",
        sizeString: "1/4",
        sizes: ["1/4","1/2"]
      };
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line }));

      expect(emits[0]).toEqual(TakeoffOrchestratorAction.createLineItemsAnnotations(<any>{
        lineItems: [jasmine.objectContaining(<any>{
          id: "123456",
          material: "copper",
          sizeString: "1/4",
          sizes: ["1/4","1/2"],
          catalogNumber: 'catalog-number-1',
          itemDescription: 'description',
          annotationGroupId: "ann_12345",
          drawingId: "draw_123456",
          drawingName: "test drawing",
          estimateId: "est_1234"
        })],
        annotationGroup: <any>{
          id: "ann_12345",
          annotations: [
            {id:"5678"}
          ]
        }
      }));
    });

    it('should add wbs data to the line item and child line items if a wbs node was selected', () => {
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface)
      const takeoffWbsBuilderService = TestBed.inject(TakeoffWbsBuilderService)

      const selectedNodes = [{
        id: "ab1817b6-efdc-0301-cd37-5772ee3b75d9",
        nodeName: "wire",
        treeId: "f4c0e94c-5182-4514-9502-9678ddf3199c",
        forestId: "MepWbsCustomerForest_1591863922332721_dev",
        treeName: "Work Breakdown",
        color: "#363545",
        isSelected: true
      }];
      stateService.selectedNodesExtended$ = of(selectedNodes)
      spyOn(takeoffWbsBuilderService, "setWbsPropertiesForLineItem");

      stateService.currentAnnotation$ = of(<any>{
        id: "ann_12345",
        annotations: [
          {id:"5678"}
        ]
      });
      stateService.selectedDrawing$ = of(<any>{
        id: "draw_123456",
        name: "test drawing"
      });
      stateService.selectedEstimateId$ = of("est_1234");

      sharedTakeoffFacade.activeTakeoff$ = of(<any>{
        id: "123456",
        catalogNumber: 'catalog-number-1',
        description: 'description',
        itemId: 'item-id',
        itemType: 'item-type',
        manufacturer: 'manufacturer',
        pricing: {
          price: 3.89,
          priceQuantity: 2.5,
          priceTotal: 7.54,
        },
        labor: {
          labor: 3,
          laborUnit: 5.4,
          laborTotal: 22.5,
        },
        measureType: 'length',
      });

      autoFittings.isFittingGenerationEnabled$ = of(false);

      const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));

      const line: Partial<EstimateLineItem> = {
        material: "copper",
        sizeString: "1/4",
        sizes: ["1/4","1/2"]
      };
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line }));
      expect(takeoffWbsBuilderService.setWbsPropertiesForLineItem).toHaveBeenCalledWith(jasmine.objectContaining(<any>{
        id: "123456",
        material: "copper",
        sizeString: "1/4",
        sizes: ["1/4","1/2"],
        catalogNumber: 'catalog-number-1',
        itemDescription: 'description',
        annotationGroupId: "ann_12345",
        drawingId: "draw_123456",
        drawingName: "test drawing",
        estimateId: "est_1234"
      }),selectedNodes)

      expect(emits[0]).toEqual(TakeoffOrchestratorAction.createLineItemsAnnotations(<any>{
        lineItems: [jasmine.objectContaining(<any>{
          id: "123456",
          material: "copper",
          sizeString: "1/4",
          sizes: ["1/4","1/2"],
          catalogNumber: 'catalog-number-1',
          itemDescription: 'description',
          annotationGroupId: "ann_12345",
          drawingId: "draw_123456",
          drawingName: "test drawing",
          estimateId: "est_1234",
        })],
        annotationGroup: <any>{
          id: "ann_12345",
          annotations: [
            {id:"5678"}
          ]
        }
      }));
    });


    it('should set the annotationGroupId to undefined if no annotations in the group and dispatch a createLineItem action if a non assembly item', () => {
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface)

      stateService.currentAnnotation$ = of(null);
      stateService.selectedDrawing$ = of(<any>{
        id: "draw_123456",
        name: "test drawing"
      });
      stateService.selectedEstimateId$ = of("est_1234");

      sharedTakeoffFacade.activeTakeoff$ = of(<any>{
        id: "123456",
        catalogNumber: 'catalog-number-1',
        description: 'description',
        itemId: 'item-id',
        itemType: 'item-type',
        manufacturer: 'manufacturer',
        pricing: {
          price: 3.89,
          priceQuantity: 2.5,
          priceTotal: 7.54,
        },
        labor: {
          labor: 3,
          laborUnit: 5.4,
          laborTotal: 22.5,
        },
        measureType: 'count',
      });

      const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));

      const line: Partial<EstimateLineItem> = {
        material: "copper",
        sizeString: "1/4",
        sizes: ["1/4","1/2"],
        isAssembly: false
      };
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line }));

      expect(emits[0]).toEqual(EstimateTakeoffAction.createLineItem(<any>{
        item: jasmine.objectContaining(<any>{
          id: "123456",
          material: "copper",
          sizeString: "1/4",
          sizes: ["1/4","1/2"],
          catalogNumber: 'catalog-number-1',
          itemDescription: 'description',
          annotationGroupId: undefined,
          drawingId: "draw_123456",
          drawingName: "test drawing",
          estimateId: "est_1234",
        })
      }));
    });

    it('should set the annotationGroupId to undefined if no annotations in the group and dispatch a createAssembly action if an assembly item', () => {
      const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface)

      stateService.currentAnnotation$ = of(null);
      stateService.selectedDrawing$ = of(<any>{
        id: "draw_123456",
        name: "test drawing"
      });
      stateService.selectedEstimateId$ = of("est_1234");

      sharedTakeoffFacade.activeTakeoff$ = of(<any>{
        id: "123456",
        catalogNumber: 'catalog-number-1',
        description: 'description',
        itemId: 'item-id',
        itemType: 'item-type',
        manufacturer: 'manufacturer',
        pricing: {
          price: 3.89,
          priceQuantity: 2.5,
          priceTotal: 7.54,
        },
        labor: {
          labor: 3,
          laborUnit: 5.4,
          laborTotal: 22.5,
        },
        measureType: 'count',
      });

      const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));

      const line: Partial<EstimateLineItem> = {
        material: "copper",
        sizeString: "1/4",
        sizes: ["1/4","1/2"],
        isAssembly: true
      };
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line }));

      expect(emits[0]).toEqual(EstimateTakeoffAction.createAssembly(<any>{
        assembly: jasmine.objectContaining(<any>{
          id: "123456",
          material: "copper",
          sizeString: "1/4",
          sizes: ["1/4","1/2"],
          catalogNumber: 'catalog-number-1',
          itemDescription: 'description',
          annotationGroupId: undefined,
          drawingId: "draw_123456",
          drawingName: "test drawing",
          estimateId: "est_1234"
        })
      }));
    });
  });

  describe('createLineItemsWithAutoFittings$', () => {
    it('should dispatch the createLineItemsAnnotations action if the RefactorTakeoff feature flag is enabled ', () => {
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface)

      stateService.currentAnnotation$ = of(<any>{
        id: "ann_12345",
        annotations: [
          {id:"5678"}
        ]
      });
      stateService.featureDevRefactorTakeoff$ = of(true);

      const estimateLineItem = <any>{
        id: "123456",
        material: "copper",
        sizeString: "1/4",
        sizes: ["1/4","1/2"],
        catalogNumber: 'catalog-number-1',
        itemDescription: 'description',
        annotationGroupId: "ann_12345",
        drawingId: "draw_123456",
        drawingName: "test drawing",
        estimateId: "est_1234"
      }

      const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
      const emits = [];
      effect.createLineItemsWithAutoFittings$.subscribe((action) => emits.push(action));

      const line: Partial<EstimateLineItem> = {
        material: "copper",
        sizeString: "1/4",
        sizes: ["1/4","1/2"]
      };
      actions$.next(
        AutomaticFittingsAction.generateLineItemFittingsSuccess({
          estimateLineItem: estimateLineItem,
          automaticFittings: [<any>{id: "12345"}],
        })
      );

      expect(emits[0]).toEqual(TakeoffOrchestratorAction.createLineItemsAnnotations(<any>{
        lineItems: [
          <any>{
            id: "123456",
            material: "copper",
            sizeString: "1/4",
            sizes: ["1/4","1/2"],
            catalogNumber: 'catalog-number-1',
            itemDescription: 'description',
            annotationGroupId: "ann_12345",
            drawingId: "draw_123456",
            drawingName: "test drawing",
            estimateId: "est_1234"
          },
          {id: "12345"}
        ],
        annotationGroup: <any>{
          id: "ann_12345",
          annotations: [
            {id:"5678"}
          ]
        }
      }));
    });
  });

  describe('takeoffSuccess$', () => {
    [TakeoffOrchestratorAction.takeoffCreated, EstimateTakeoffAction.createLineItemSuccess, EstimateTakeoffAction.createAssemblySuccess].forEach((successAction) => {
      it('should dispatch the takeoffCommitSuccess when takeoff has been created successfully', () => {
        const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface)
        stateService.featureDevRefactorTakeoff$ = of(true);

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
    [
      TakeoffOrchestratorAction.takeoffError, 
      EstimateTakeoffAction.estimateTakeoffError, 
      EstimateTakeoffAction.setIsLineItemDescriptionUniqueError
    ].forEach((errorAction) => {
      it('should dispatch the takeoffCommitFailure action when an error occurs creating takeoff', () => {
        const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface);
        stateService.featureDevRefactorTakeoff$ = of(true);
        const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
        const emits = [];
        effect.takeoffError$.subscribe((action) => emits.push(action));

        actions$.next(errorAction);

        expect(emits[0]).toEqual(jasmine.objectContaining(SharedTakeoffAction.takeoffCommitFailure()));
      });
    });

    [
      TakeoffOrchestratorAction.takeoffError, 
      EstimateTakeoffAction.estimateTakeoffError, 
      EstimateTakeoffAction.setIsLineItemDescriptionUniqueError
    ].forEach((errorAction) => {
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
