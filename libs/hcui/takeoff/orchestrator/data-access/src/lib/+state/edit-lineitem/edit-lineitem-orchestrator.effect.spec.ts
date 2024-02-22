import { TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffAction, CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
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
import { EditLineItemOrchestratorEffects } from './edit-lineitem-orchestrator.effect';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';

describe('EditLineItemOrchestratorEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    const takeoffWbsBuilderServiceStub = MockService(TakeoffWbsBuilderService, {
      setWbsPropertiesForLineItem: () => {},
    });

    const stateServiceStub: TakeoffOrchestratorDataAccessStateServiceInterface = {
      selectedEstimateId$: of(''),
      selectedDrawing$: of(<any>{ id: '' }),
      featureAutomaticFittings$: of(true),
      annotationGroups$: of([]),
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

    TestBed.configureTestingModule({
      providers: [
        EditLineItemOrchestratorEffects,
        { provide: CoreTakeoffFacade, useFactory: () => MockService(CoreTakeoffFacade, coreTakeoffFacadeStub) },
        { provide: LibraryTakeoffFacade, useFactory: () => MockService(LibraryTakeoffFacade, libraryTakeoffFacadeStub) },
        { provide: TakeoffWbsBuilderService, useFactory: () => takeoffWbsBuilderServiceStub },
        { provide: TakeoffOrchestratorDataAccessStateServiceInterface, useFactory: () => stateServiceStub },
        provideMockActions(() => actions$),
        provideMockStore({}),
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(EditLineItemOrchestratorEffects);
    expect(subject).toBeTruthy();
  });

  describe('editEstimateLineItem$', () => {
    it('should dispatch an editAssembly action if an assembly item', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const libraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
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

      libraryTakeoffFacade.installationType$ = of('installation-type');

      const effect = TestBed.inject(EditLineItemOrchestratorEffects);
      const emits = [];
      effect.editEstimateLineItem$.subscribe((action) => emits.push(action));

      const line: Partial<EstimateLineItem> = {
        material: 'copper',
        sizeString: '1/4',
        sizes: ['1/4', '1/2'],
        isAssembly: true,
      };
      actions$.next(TakeoffOrchestratorAction.editLineItem({ estimateLineItem: line }));

      expect(emits[0]).toEqual(
        EstimateTakeoffAction.editAssembly(<any>{
          assembly: jasmine.objectContaining(<any>{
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

    it('should only emit once when the action emits regardless of how many times the observables emit', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const libraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
      const stateService = TestBed.inject(TakeoffOrchestratorDataAccessStateServiceInterface);

      const activeTakeoffBehaviorSubject = new BehaviorSubject(undefined);
      coreTakeoffFacade.activeTakeoff$ = activeTakeoffBehaviorSubject.asObservable();

      const installationTypeBehaviorSubject = new BehaviorSubject(undefined);
      libraryTakeoffFacade.installationType$ = installationTypeBehaviorSubject.asObservable();

      const selectedDrawingBehaviorSubject = new BehaviorSubject(undefined);
      stateService.selectedDrawing$ = selectedDrawingBehaviorSubject.asObservable();

      const selectedEstimateIdBehaviorSubject = new BehaviorSubject(undefined);
      stateService.selectedEstimateId$ = selectedEstimateIdBehaviorSubject.asObservable();

      const selectedNodesExtendedBehaviorSubject = new BehaviorSubject(undefined);
      stateService.selectedNodesExtended$ = selectedNodesExtendedBehaviorSubject.asObservable();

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
        measureType: 'count',
      };

      const selectedDrawing = <any>{
        id: 'draw_123456',
        name: 'test drawing',
      };

      const selectedEstimateId = 'est_1234';

      const installationType = 'installation-type';

      activeTakeoffBehaviorSubject.next(activeTakeoff);
      installationTypeBehaviorSubject.next(installationType);
      selectedDrawingBehaviorSubject.next(selectedDrawing);
      selectedEstimateIdBehaviorSubject.next(selectedEstimateId);
      selectedNodesExtendedBehaviorSubject.next([]);

      const effect = TestBed.inject(EditLineItemOrchestratorEffects);
      const emits = [];
      effect.editEstimateLineItem$.subscribe((action) => emits.push(action));

      const line: Partial<EstimateLineItem> = {
        material: 'copper',
        sizeString: '1/4',
        sizes: ['1/4', '1/2'],
        isAssembly: true,
      };
      actions$.next(TakeoffOrchestratorAction.editLineItem({ estimateLineItem: line }));

      expect(emits[0]).toEqual(
        EstimateTakeoffAction.editAssembly(<any>{
          assembly: jasmine.objectContaining(<any>{
            id: '123456',
            material: 'copper',
            sizeString: '1/4',
            sizes: ['1/4', '1/2'],
            catalogNumber: 'catalog-number-1',
            componentProperties: {
              installationType: installationType,
            },
            itemDescription: 'description',
            annotationGroupId: undefined,
            drawingId: 'draw_123456',
            estimateId: 'est_1234',
          }),
        })
      );

      expect(emits.length).toEqual(1);

      activeTakeoffBehaviorSubject.next(activeTakeoff);
      installationTypeBehaviorSubject.next(installationType);
      selectedDrawingBehaviorSubject.next(selectedDrawing);
      selectedEstimateIdBehaviorSubject.next(selectedEstimateId);
      selectedNodesExtendedBehaviorSubject.next([]);

      expect(emits.length).toEqual(1);
    });

    it('should dispatch an estimateTakeoffError action if not an assembly item', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const libraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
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

      libraryTakeoffFacade.installationType$ = of('installation-type');

      const effect = TestBed.inject(EditLineItemOrchestratorEffects);
      const emits = [];
      effect.editEstimateLineItem$.subscribe((action) => emits.push(action));

      const line: Partial<EstimateLineItem> = {
        material: 'copper',
        sizeString: '1/4',
        sizes: ['1/4', '1/2'],
        isAssembly: false,
      };
      actions$.next(TakeoffOrchestratorAction.editLineItem({ estimateLineItem: line }));

      expect(emits[0]).toEqual(EstimateTakeoffAction.estimateTakeoffError());
    });
  });

  describe('editEstimateLineItemSuccess$', () => {
    it('should dispatch the takeoffEditSuccess when takeoff has been edited successfully', () => {
      const effect = TestBed.inject(EditLineItemOrchestratorEffects);
      const emits = [];
      effect.editEstimateLineItemSuccess$.subscribe((action) => emits.push(action));

      actions$.next(EstimateTakeoffAction.editAssemblySuccess);

      expect(emits[0]).toEqual(jasmine.objectContaining(CoreTakeoffAction.takeoffEditSuccess()));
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
        const effect = TestBed.inject(EditLineItemOrchestratorEffects);
        const emits = [];
        effect.takeoffError$.subscribe((action) => emits.push(action));

        actions$.next(errorAction);

        expect(emits[0]).toEqual(jasmine.objectContaining(CoreTakeoffAction.takeoffCommitFailure()));
      });
    });
  });
});
