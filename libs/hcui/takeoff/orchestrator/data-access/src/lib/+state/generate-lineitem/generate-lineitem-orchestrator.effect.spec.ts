import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AutomaticFittingsFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { CoreTakeoffAction, CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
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
import { BehaviorSubject, ReplaySubject, of } from 'rxjs';
import { GenerateLineItemOrchestratorEffects } from './generate-lineitem-orchestrator.effect';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('GenerateLineItemOrchestratorEffects', () => {
  let actions$: ReplaySubject<Action>;
  let hcuiWbsApi: HcuiWbsApi;

  beforeEach(() => {
    const takeoffWbsBuilderServiceStub = MockService(TakeoffWbsBuilderService, {
      setWbsPropertiesForLineItem: () => {},
    });

    const stateServiceStub: TakeoffOrchestratorDataAccessStateServiceInterface = {
      selectedEstimateId$: of(''),
      selectedDrawing$: of(<any>{ id: '' }),
      annotationGroups$: of([]),
      currentAnnotation$: of(<any>{
        id: '',
        annotations: [],
      }),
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

    let coreTakeoffFacadeStub = {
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

    let libraryTakeoffFacadeStub = {
      installationType$: of(''),
    } as any;

    let automaticFittingsFacadeStub = {
      isFittingGenerationEnabled$: of(false),
      fittingsSolutions$: of([]),
    } as any;

    hcuiWbsApi = MockService(HcuiWbsApi, {
      suggestedTags: signal<WbsNodeExtended[]>([]),
    });

    TestBed.configureTestingModule({
      providers: [
        GenerateLineItemOrchestratorEffects,
        { provide: CoreTakeoffFacade, useFactory: () => MockService(CoreTakeoffFacade, coreTakeoffFacadeStub) },
        {
          provide: AutomaticFittingsFacade,
          useFactory: () => MockService(AutomaticFittingsFacade, automaticFittingsFacadeStub),
        },
        { provide: TakeoffWbsBuilderService, useFactory: () => takeoffWbsBuilderServiceStub },
        { provide: TakeoffOrchestratorDataAccessStateServiceInterface, useFactory: () => stateServiceStub },
        { provide: HcuiWbsApi, useValue: hcuiWbsApi },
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
    it('should dispatch the createLineItem action if auto fitting are enabled line item is length based but the length was entered manually and not drawn on the canvas', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface);

      autoFittings.isFittingGenerationEnabled$ = of(true);
      stateService.currentAnnotation$ = of(null);
      stateService.selectedDrawing$ = of(<any>{
        id: 'draw_123456',
        name: 'test drawing',
      });
      stateService.selectedEstimateId$ = of('est_1234');

      coreTakeoffFacade.activeTakeoff$ = of(<any>{
        id: '123456',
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
        material: 'copper',
        sizeString: '1/4',
        sizes: ['1/4', '1/2'],
        componentProperties: {
          installationType: 'installation-type',
        },
      };
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line }));

      expect(emits[0]).toEqual(
        EstimateTakeoffAction.createLineItem(<any>{
          item: expect.objectContaining(<any>{
            id: '123456',
            material: 'copper',
            sizeString: '1/4',
            sizes: ['1/4', '1/2'],
            catalogNumber: 'catalog-number-1',
            componentProperties: {
              installationType: 'installation-type',
            },
            itemDescription: 'description',
            annotationGroupId: undefined,
            drawingId: 'draw_123456',
            estimateId: 'est_1234',
          }),
        })
      );
    });

    it('should dispatch the createComponentLineItemsAnnotations action if auto fitting are enabled but line item is count based', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface);

      const annotationGroups: AnnotationGroup[] = <any>[
        {
          id: 'ann_12345',
          estimateLineItemId: '123',
          annotations: [{ id: '5678' }],
          sourceName: 'recepticle',
        },
      ];
      
      stateService.selectedDrawing$ = of(<any>{
        id: 'draw_123456',
        name: 'test drawing',
      });
      stateService.selectedEstimateId$ = of('est_1234');

      coreTakeoffFacade.activeTakeoff$ = of(<any>{
        id: '123456',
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
        material: 'copper',
        sizeString: '1/4',
        sizes: ['1/4', '1/2'],
        componentProperties: {
          installationType: 'installation-type',
        },
      };
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line, annotationGroups }));

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createComponentLineItemsAnnotations(<any>{
          lineItems: [
            expect.objectContaining(<any>{
              id: '123456',
              material: 'copper',
              sizeString: '1/4',
              sizes: ['1/4', '1/2'],
              catalogNumber: 'catalog-number-1',
              componentProperties: {
                installationType: 'installation-type',
              },
              itemDescription: 'description',
              annotationGroupId: 'ann_12345',
              drawingId: 'draw_123456',
              estimateId: 'est_1234',
              annotationProperties: {
                annotationSourceName: 'recepticle',
              },
            }),
          ],
          annotationGroups: [
            <any>{
              id: 'ann_12345',
              annotations: [{ id: '5678' }],
              description: 'description',
              sourceName: 'recepticle',
              estimateLineItemId: '123',
            },
          ],
        })
      );
    });

    it('should dispatch the createAssemblyLineItemAnnotation action if the item is an assembly, auto fittings are enabled and the line item is length based', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface);

       const annotationGroups: AnnotationGroup[] = <any>[
        {
          id: 'ann_12345',
          estimateLineItemId: '123',
          annotations: [{ id: '5678' }],
          sourceName: 'recepticle',
        },
      ];

      stateService.selectedDrawing$ = of(<any>{
        id: 'draw_123456',
        name: 'test drawing',
      });
      stateService.selectedEstimateId$ = of('est_1234');

      coreTakeoffFacade.activeTakeoff$ = of(<any>{
        id: '123456',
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
        material: 'copper',
        isAssembly: true,
        sizeString: '1/4',
        sizes: ['1/4', '1/2'],
        componentProperties: {
          installationType: 'installation-type',
        },
      };
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line, annotationGroups }));

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createAssemblyLineItemAnnotation(<any>{
          lineItem: expect.objectContaining(<any>{
            id: '123456',
            material: 'copper',
            sizeString: '1/4',
            sizes: ['1/4', '1/2'],
            catalogNumber: 'catalog-number-1',
            componentProperties: {
              installationType: 'installation-type',
            },
            itemDescription: 'description',
            annotationGroupId: 'ann_12345',
            drawingId: 'draw_123456',
            estimateId: 'est_1234',
            annotationProperties: {
              annotationSourceName: 'recepticle',
            },
          }),

          annotationGroup: <any>{
            id: 'ann_12345',
            annotations: [{ id: '5678' }],
            description: 'description',
            sourceName: 'recepticle',
            estimateLineItemId: '123',
          },
        })
      );
    });

    it('should dispatch the createComponentLineItemsAnnotations action if auto fittings are not enabled', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface);

      const annotationGroups: AnnotationGroup[] = <any>[
        {
          id: 'ann_12345',
          estimateLineItemId: '123',
          annotations: [{ id: '5678' }],
        },
      ];

      stateService.selectedDrawing$ = of(<any>{
        id: 'draw_123456',
        name: 'test drawing',
      });
      stateService.selectedEstimateId$ = of('est_1234');

      coreTakeoffFacade.activeTakeoff$ = of(<any>{
        id: '123456',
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
        material: 'copper',
        sizeString: '1/4',
        sizes: ['1/4', '1/2'],
        componentProperties: {
          installationType: 'installation-type',
        },
      };
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line, annotationGroups }));

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createComponentLineItemsAnnotations(<any>{
          lineItems: [
            expect.objectContaining(<any>{
              id: '123456',
              material: 'copper',
              sizeString: '1/4',
              sizes: ['1/4', '1/2'],
              catalogNumber: 'catalog-number-1',
              componentProperties: {
                installationType: 'installation-type',
              },
              itemDescription: 'description',
              annotationGroupId: 'ann_12345',
              drawingId: 'draw_123456',
              estimateId: 'est_1234',
            }),
          ],
          annotationGroups: [
            <any>{
              id: 'ann_12345',
              annotations: [{ id: '5678' }],
              description: 'description',
              estimateLineItemId: '123',
            },
          ],
        })
      );
    });

    it('should dispatch the createAssemblyLineItemAnnotation action the item is an assembly, auto fittings are not enabled', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface);

      const annotationGroups: AnnotationGroup[] = <any>[
        {
          id: 'ann_12345',
          estimateLineItemId: '123',
          annotations: [{ id: '5678' }],
        },
      ];

      stateService.selectedDrawing$ = of(<any>{
        id: 'draw_123456',
        name: 'test drawing',
      });
      stateService.selectedEstimateId$ = of('est_1234');

      coreTakeoffFacade.activeTakeoff$ = of(<any>{
        id: '123456',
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
        material: 'copper',
        isAssembly: true,
        sizeString: '1/4',
        sizes: ['1/4', '1/2'],
        componentProperties: {
          installationType: 'installation-type',
        },
      };
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line, annotationGroups }));

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createAssemblyLineItemAnnotation(<any>{
          lineItem: expect.objectContaining(<any>{
            id: '123456',
            material: 'copper',
            sizeString: '1/4',
            sizes: ['1/4', '1/2'],
            catalogNumber: 'catalog-number-1',
            componentProperties: {
              installationType: 'installation-type',
            },
            itemDescription: 'description',
            annotationGroupId: 'ann_12345',
            drawingId: 'draw_123456',
            estimateId: 'est_1234',
          }),
          annotationGroup: <any>{
            id: 'ann_12345',
            annotations: [{ id: '5678' }],
            description: 'description',
            estimateLineItemId: '123',
          },
        })
      );
    });

    it('should set the estimateLineItem on the annotation group and annotations and dispatch the createLineItemsAnnotations action', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface);

      const annotationGroups: AnnotationGroup[] = <any>[
        {
          id: 'ann_12345',
          annotations: [{ id: '5678', takeoffId: undefined }],
        },
      ];
      
      stateService.selectedDrawing$ = of(<any>{
        id: 'draw_123456',
        name: 'test drawing',
      });
      stateService.selectedEstimateId$ = of('est_1234');

      coreTakeoffFacade.activeTakeoff$ = of(<any>{
        id: '123456',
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
        material: 'copper',
        sizeString: '1/4',
        sizes: ['1/4', '1/2'],
      };
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line, annotationGroups }));

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createComponentLineItemsAnnotations(<any>{
          lineItems: [
            expect.objectContaining(<any>{
              id: '123456',
              material: 'copper',
              sizeString: '1/4',
              sizes: ['1/4', '1/2'],
              catalogNumber: 'catalog-number-1',
              itemDescription: 'description',
              annotationGroupId: 'ann_12345',
              drawingId: 'draw_123456',
              estimateId: 'est_1234',
            }),
          ],
          annotationGroups: [<any>{
            id: 'ann_12345',
            annotations: [{ id: '5678', takeoffId: '123456' }],
            description: 'description',
            estimateLineItemId: '123456',
          }],
        })
      );
    });

    it('should add wbs data to the line item and child line items if a wbs node was selected', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface);
      const takeoffWbsBuilderService = TestBed.inject(TakeoffWbsBuilderService);

      const selectedNodes = [
        {
          id: 'ab1817b6-efdc-0301-cd37-5772ee3b75d9',
          nodeName: 'wire',
          treeId: 'f4c0e94c-5182-4514-9502-9678ddf3199c',
          forestId: 'MepWbsCustomerForest_1591863922332721_dev',
          treeName: 'Work Breakdown',
          color: '#363545',
          isSelected: true,
        },
      ];
      hcuiWbsApi.suggestedTags = signal<WbsNodeExtended[]>(selectedNodes);
      jest.spyOn(takeoffWbsBuilderService, 'setWbsPropertiesForLineItem');

      const annotationGroups: AnnotationGroup[] = <any>[
        {
          id: 'ann_12345',
          estimateLineItemId: '123',
          annotations: [{ id: '5678' }],
        },
      ];

      stateService.selectedDrawing$ = of(<any>{
        id: 'draw_123456',
        name: 'test drawing',
      });
      stateService.selectedEstimateId$ = of('est_1234');

      coreTakeoffFacade.activeTakeoff$ = of(<any>{
        id: '123456',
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
        material: 'copper',
        sizeString: '1/4',
        sizes: ['1/4', '1/2'],
        componentProperties: {
          installationType: 'installation-type',
        },
      };
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line, annotationGroups }));
      expect(takeoffWbsBuilderService.setWbsPropertiesForLineItem).toHaveBeenCalledWith(
        expect.objectContaining(<any>{
          id: '123456',
          material: 'copper',
          sizeString: '1/4',
          sizes: ['1/4', '1/2'],
          catalogNumber: 'catalog-number-1',
          componentProperties: {
            installationType: 'installation-type',
          },
          itemDescription: 'description',
          annotationGroupId: 'ann_12345',
          drawingId: 'draw_123456',
          estimateId: 'est_1234',
        }),
        selectedNodes
      );

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createComponentLineItemsAnnotations(<any>{
          lineItems: [
            expect.objectContaining(<any>{
              id: '123456',
              material: 'copper',
              sizeString: '1/4',
              sizes: ['1/4', '1/2'],
              catalogNumber: 'catalog-number-1',
              componentProperties: {
                installationType: 'installation-type',
              },
              itemDescription: 'description',
              annotationGroupId: 'ann_12345',
              drawingId: 'draw_123456',
              estimateId: 'est_1234',
            }),
          ],
          annotationGroups: [
            <any>{
              id: 'ann_12345',
              estimateLineItemId: '123',
              annotations: [{ id: '5678' }],
              description: 'description',
            },
          ],
        })
      );
    });

    it('should only emit once when the action emits regardless of how many times the observables emit', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface);

      const activeTakeoffBehaviorSubject = new BehaviorSubject(undefined);
      coreTakeoffFacade.activeTakeoff$ = activeTakeoffBehaviorSubject.asObservable();

      const currentAnnotationBehaviorSubject = new BehaviorSubject(undefined);
      stateService.currentAnnotation$ = currentAnnotationBehaviorSubject.asObservable();

      const selectedDrawingBehaviorSubject = new BehaviorSubject(undefined);
      stateService.selectedDrawing$ = selectedDrawingBehaviorSubject.asObservable();

      const selectedEstimateIdBehaviorSubject = new BehaviorSubject(undefined);
      stateService.selectedEstimateId$ = selectedEstimateIdBehaviorSubject.asObservable();

      const isFittingGenerationEnabledBehaviorSubject = new BehaviorSubject(undefined);
      autoFittings.isFittingGenerationEnabled$ = isFittingGenerationEnabledBehaviorSubject.asObservable();

      const featureDevAutomaticFittingsPreviewBehaviorSubject = new BehaviorSubject(undefined);

      const fittingsSolutionsBehaviorSubject = new BehaviorSubject(undefined);
      autoFittings.fittingsSolutions$ = fittingsSolutionsBehaviorSubject.asObservable();

      const activeTakeoff = <any>{
        id: '123456',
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
      };

      const annotationGroups: AnnotationGroup[] = <any>[
        {
          id: 'ann_12345',
          estimateLineItemId: '123',
          annotations: [{ id: '5678' }],
        },
      ];

      const selectedDrawing = <any>{
        id: 'draw_123456',
        name: 'test drawing',
      };

      const selectedEstimateId = 'est_1234';

      activeTakeoffBehaviorSubject.next(activeTakeoff);
      selectedDrawingBehaviorSubject.next(selectedDrawing);
      selectedEstimateIdBehaviorSubject.next(selectedEstimateId);
      isFittingGenerationEnabledBehaviorSubject.next(false);
      featureDevAutomaticFittingsPreviewBehaviorSubject.next(false);
      fittingsSolutionsBehaviorSubject.next([]);

      const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));

      const line: Partial<EstimateLineItem> = {
        material: 'copper',
        sizeString: '1/4',
        sizes: ['1/4', '1/2'],
        componentProperties: {
          installationType: 'installation-type',
        },
      };
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line, annotationGroups }));

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createComponentLineItemsAnnotations(<any>{
          lineItems: [
            expect.objectContaining(<any>{
              id: '123456',
              material: 'copper',
              sizeString: '1/4',
              sizes: ['1/4', '1/2'],
              catalogNumber: 'catalog-number-1',
              componentProperties: {
                installationType: 'installation-type',
              },
              itemDescription: 'description',
              annotationGroupId: 'ann_12345',
              drawingId: 'draw_123456',
              estimateId: 'est_1234',
            }),
          ],
          annotationGroups: [
            <any>{
              id: 'ann_12345',
              annotations: [{ id: '5678' }],
              description: 'description',
              estimateLineItemId: '123',
            },
          ],
        })
      );

      expect(emits.length).toEqual(1);

      activeTakeoffBehaviorSubject.next(activeTakeoff);
      selectedDrawingBehaviorSubject.next(selectedDrawing);
      isFittingGenerationEnabledBehaviorSubject.next(false);
      featureDevAutomaticFittingsPreviewBehaviorSubject.next(false);
      fittingsSolutionsBehaviorSubject.next([]);

      expect(emits.length).toEqual(1);
    });

    it('should set the annotationGroupId to undefined if no annotations in the group and dispatch a createLineItem action if a non assembly item', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface);

      stateService.selectedDrawing$ = of(<any>{
        id: 'draw_123456',
        name: 'test drawing',
      });
      stateService.selectedEstimateId$ = of('est_1234');

      coreTakeoffFacade.activeTakeoff$ = of(<any>{
        id: '123456',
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
        material: 'copper',
        sizeString: '1/4',
        sizes: ['1/4', '1/2'],
        isAssembly: false,
        componentProperties: {
          installationType: 'installation-type',
        },
      };
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line }));

      expect(emits[0]).toEqual(
        EstimateTakeoffAction.createLineItem(<any>{
          item: expect.objectContaining(<any>{
            id: '123456',
            material: 'copper',
            sizeString: '1/4',
            sizes: ['1/4', '1/2'],
            catalogNumber: 'catalog-number-1',
            componentProperties: {
              installationType: 'installation-type',
            },
            itemDescription: 'description',
            annotationGroupId: undefined,
            drawingId: 'draw_123456',
            estimateId: 'est_1234',
          }),
        })
      );
    });

    it('should set the annotationGroupId to undefined if no annotations in the group and dispatch a createAssembly action if an assembly item', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface);

      stateService.currentAnnotation$ = of(null);
      stateService.selectedDrawing$ = of(<any>{
        id: 'draw_123456',
        name: 'test drawing',
      });
      stateService.selectedEstimateId$ = of('est_1234');

      coreTakeoffFacade.activeTakeoff$ = of(<any>{
        id: '123456',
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
        material: 'copper',
        sizeString: '1/4',
        sizes: ['1/4', '1/2'],
        isAssembly: true,
        componentProperties: {
          installationType: 'installation-type',
        },
      };
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line }));

      expect(emits[0]).toEqual(
        EstimateTakeoffAction.createAssembly(<any>{
          assembly: expect.objectContaining(<any>{
            id: '123456',
            material: 'copper',
            sizeString: '1/4',
            sizes: ['1/4', '1/2'],
            catalogNumber: 'catalog-number-1',
            componentProperties: {
              installationType: 'installation-type',
            },
            itemDescription: 'description',
            annotationGroupId: undefined,
            drawingId: 'draw_123456',
            estimateId: 'est_1234',
          }),
        })
      );
    });

    it('should dispatch createComponentLineItemsAnnotations when AF toggle is enabled, AF preview is enabled and has a length based annotation drawn on the canvas', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const autoFittings = TestBed.inject(AutomaticFittingsFacade);
      const drawingId = 'draw_123';
      const estimateId = 'est_456';
      const annotationGroupId = 'ann_789';
      const lineItemPipeId = 'pipe_444';
      const sourceName = 'recepticle';

      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface);
      stateService.selectedEstimateId$ = of(estimateId);

      const drawnAnnotations = [
        { id: '111', takeoffId: lineItemPipeId, type: 'line' }, //pipe
        { id: '222', takeoffId: lineItemPipeId, type: 'circle' }, //bend
        { id: '333', takeoffId: lineItemPipeId, type: 'line' }, //pipe
        { id: '444', takeoffId: lineItemPipeId, type: 'circle' }, //bend
      ];

      const annotationGroups: AnnotationGroup[] = <any>[
        {
          id: annotationGroupId,
          annotations: drawnAnnotations,
          sourceName: sourceName,
        },
      ];

      stateService.selectedDrawing$ = of(<any>{
        id: drawingId,
        name: 'test drawing',
      });

      const pipeDescription = 'pipe Item description';
      coreTakeoffFacade.activeTakeoff$ = of(<any>{
        id: lineItemPipeId,
        catalogNumber: 'catalog-number-1',
        description: pipeDescription,
        itemId: 'item-id',
        itemType: 'item-type',
        manufacturer: 'manufacturer',
        pricing: {
          price: 4.7,
          priceQuantity: 2.8,
          priceTotal: 7.77,
        },
        labor: {
          labor: 3,
          laborUnit: 5.5,
          laborTotal: 22.7,
        },
        measureType: 'length',
      });

      autoFittings.isFittingGenerationEnabled$ = of(true);

      const fittingSolution1: Partial<EstimateLineItem> = {
        id: '45x',
        annotationId: drawnAnnotations[1].id,
        annotationGroupId: annotationGroupId,
        drawingId: drawingId, 
        isAutomaticFitting: true,
        itemDescription: 'Bend 45 degree',
        catalog: Catalog.Custom,
      };
      const fittingSolution2: Partial<EstimateLineItem> = {
        id: '90x',
        annotationId: drawnAnnotations[3].id,
        annotationGroupId: annotationGroupId,
        drawingId: drawingId, 
        isAutomaticFitting: true,
        itemDescription: 'Bend 90 degree',
        catalog: Catalog.Custom,
      };

      autoFittings.fittingsSolutions$ = of([fittingSolution1, fittingSolution2]);

      const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
      const emits = [];
      effect.generateEstimateLineItem$.subscribe((action) => emits.push(action));

      const line: Partial<EstimateLineItem> = {
        material: 'copper',
        sizeString: '1/4',
        sizes: ['1/4', '1/2'],
        componentProperties: {
          installationType: 'installation-type',
        },
      };
      actions$.next(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line, annotationGroups }));

      let fitting1ExpectedDescription = fittingSolution1.itemDescription.concat(` | ${pipeDescription} | 1/4`);
      let fitting2ExpectedDescription = fittingSolution2.itemDescription.concat(` | ${pipeDescription} | 1/4`);

      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.createComponentLineItemsAnnotations(<any>{
          lineItems: [
            <any>{
              id: lineItemPipeId,
              material: 'copper',
              sizeString: '1/4',
              sizes: ['1/4', '1/2'],
              catalogNumber: 'catalog-number-1',
              itemDescription: pipeDescription,
              annotationGroupId: annotationGroupId,
              drawingId: drawingId,
              estimateId: estimateId,
              catalog: undefined,
              componentProperties: {
                installationType: 'installation-type',
              },
              discountMultiplier: 1,
              isAssembly: undefined,
              itemId: 'item-id',
              itemType: 'item-type',
              labor: 3,
              laborQuantity: undefined,
              laborTotal: 22.7,
              manufacturer: 'manufacturer',
              measureType: 'length',
              netPrice: 4.7,
              origin: 'Manual',
              priceQuantity: 2.8,
              priceTotal: 7.77,
              quantity: undefined,
              unitPrice: 4.7,
              children: null,
              annotationProperties: {
                annotationSourceName: 'recepticle',
              },
              laborValues: undefined,
            },
            <any>{
              isAutomaticFitting: fittingSolution1.isAutomaticFitting,
              catalog: fittingSolution1.catalog,
              id: fittingSolution1.id,
              annotationId: drawnAnnotations[1].id,
              itemDescription: fitting1ExpectedDescription,
              annotationGroupId: annotationGroupId,
              drawingId: drawingId, 
              estimateId: estimateId,
              wbsMetadata: undefined,
              workBreakdown1: undefined,
              workBreakdown2: undefined,
              workBreakdown3: undefined,
              workBreakdown4: undefined,
            },
            <any>{
              isAutomaticFitting: fittingSolution2.isAutomaticFitting,
              catalog: fittingSolution2.catalog,
              id: fittingSolution2.id,
              annotationId: drawnAnnotations[3].id,
              itemDescription: fitting2ExpectedDescription,
              annotationGroupId: annotationGroupId,
              drawingId: drawingId, 
              estimateId: estimateId,
              wbsMetadata: undefined,
              workBreakdown1: undefined,
              workBreakdown2: undefined,
              workBreakdown3: undefined,
              workBreakdown4: undefined,
            },
          ],
          annotationGroups: [
            <any>{
              id: annotationGroupId,
              sourceName: 'recepticle',
              annotations: [
                { id: '111', takeoffId: lineItemPipeId, type: 'line' }, //pipe
                { id: '222', takeoffId: fittingSolution1.id, type: 'circle' }, //bend 45
                { id: '333', takeoffId: lineItemPipeId, type: 'line' }, //pipe
                { id: '444', takeoffId: fittingSolution2.id, type: 'circle' }, //bend 90
              ],
              description: pipeDescription,
            },
          ],
        })
      );
    });

    describe('takeoffSuccess$', () => {
      [
        TakeoffOrchestratorAction.takeoffCreated,
        EstimateTakeoffAction.createLineItemSuccess,
        EstimateTakeoffAction.createAssemblySuccess,
      ].forEach((successAction) => {
        it('should dispatch the takeoffCommitSuccess when takeoff has been created successfully', () => {
          const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface);

          const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
          const emits = [];
          effect.takeoffSuccess$.subscribe((action) => emits.push(action));

          actions$.next(successAction);

          expect(emits[0]).toEqual(expect.objectContaining(CoreTakeoffAction.takeoffCommitSuccess()));
        });
      });
    });

    describe('takeoffError$', () => {
      [
        TakeoffOrchestratorAction.takeoffError,
        EstimateTakeoffAction.estimateTakeoffError,
        EstimateTakeoffAction.setIsLineItemDescriptionUniqueError,
      ].forEach((errorAction) => {
        it('should dispatch the takeoffCommitFailure action when an error occurs creating takeoff', () => {
          const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface);
          const effect = TestBed.inject(GenerateLineItemOrchestratorEffects);
          const emits = [];
          effect.takeoffError$.subscribe((action) => emits.push(action));

          actions$.next(errorAction);

          expect(emits[0]).toEqual(expect.objectContaining(CoreTakeoffAction.takeoffCommitFailure()));
        });
      });
    });
  });
});
