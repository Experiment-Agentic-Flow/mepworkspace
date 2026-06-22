import { TestBed } from '@angular/core/testing';
import { AssemblyView } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { EstimateTakeoffAssembliesEffects } from './estimate-takeoff.assemblies.effects';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { CreateAssemblyRequest, Origin } from '@hcworkspace/takeoff/estimate/model';
import { AssemblyType, AssemblyCategory, ItemMeasureType, Catalog } from '@hcworkspace/data-models/estimate-models';

describe('EstimateTakeoffAssembliesEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const estimateItemServiceStub = MockService(EstimateLineItemService, {
      createAssembly() {
        return EMPTY;
      },
    });

    const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
      selectedLineItem$: EMPTY,
    });

    const toastServiceStub: ToastService = <any>{
      success(): any {},
      error(message: string) {},
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        EstimateTakeoffAssembliesEffects,
        { provide: EstimateLineItemService, useFactory: () => estimateItemServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: EstimateTakeoffFacade, useValue: estimateTakeoffFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);
    expect(effect).toBeTruthy();
  });

  describe('createAssembly$', () => {
    it('should call createAssembly() service method and dispatch createAssemblySuccess() action when service result is valid', () => {
      const assemblyView: AssemblyView = {
        header: {
          id: 'header-100',
          estimateId: 'estimate-100',
          itemId: 'item-100',
          catalog: Catalog.Custom,
          itemDescription: 'Assembly 100',
          assemblyType: AssemblyType.Count,
          assemblyCategory: AssemblyCategory.Assembly,
          measureType: ItemMeasureType.Count,
        },
        components: [
          {
            id: 'component-1',
            catalog: Catalog.Custom,
            catalogNumber: 'CAT-001',
            itemFrequency: 2,
            itemQuantity: 5,
            calculationBase: 'Length',
            itemDescription: 'Component 1',
            itemId: 'item-comp-1',
            itemType: 'Material',
            labor: 10,
            laborQuantity: 20,
            laborValues: { rate: 50 },
            manufacturer: 'Vendor A',
            measureType: ItemMeasureType.Length,
            priceQuantity: 1,
            quantity: 5,
            sizeString: '10mm',
            unitPrice: 25,
            netPrice: 125,
            discountMultiplier: 0.9,
          },
        ],
      };

      const request: CreateAssemblyRequest = {
        estimateId: 'estimate-100',
        header: {
          assemblyCount: 1,
          assemblyLength: 1,
          catalog: Catalog.Custom,
          description: 'Assembly 100',
          id: 'header-100',
          itemId: 'item-100',
          assemblyType: AssemblyType.Count,
          assemblyCategory: AssemblyCategory.Assembly,
        },
        components: [
          {
            id: 'component-1',
            catalog: Catalog.Custom,
            catalogNumber: 'CAT-001',
            itemFrequency: 2,
            itemQuantity: 5,
            calculationBaseType: 'Length',
            itemDescription: 'Component 1',
            itemId: 'item-comp-1',
            itemType: 'Material',
            labor: 10,
            laborQuantity: 20,
            laborValues: { rate: 50 },
            manufacturer: 'Vendor A',
            measureType: ItemMeasureType.Length,
            priceQuantity: 1,
            sizeString: '10mm',
            unitPrice: 25,
            netPrice: 125,
            origin: Origin.Manual,
          },
        ],
      };

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = jest.spyOn(estimateItemService, 'createAssembly').mockReturnValue(of(assemblyView));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.createAssembly({ request }));
      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);

      const emits: any[] = [];
      effect.createAssembly$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(EstimateTakeoffActions.createAssemblySuccess({ assemblyView }));
      expect(emits[0].assemblyView.header.id).toBe('header-100');
      expect(emits[0].assemblyView.components).toHaveLength(1);
      expect(emits[0].assemblyView.components[0]).toMatchObject({
        id: 'component-1',
        itemDescription: 'Component 1',
        unitPrice: 25,
      });

      expect(serviceSpy).toHaveBeenCalledWith(request);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(createToastSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.createAssembly()', () => {
      const request: CreateAssemblyRequest = {
        estimateId: 'estimate-12313',
        header: {
          assemblyCount: 1,
          assemblyLength: 1,
          catalog: Catalog.Custom,
          description: 'Assembly error',
          id: '12313',
          itemId: 'item-12313',
          assemblyType: AssemblyType.Count,
          assemblyCategory: AssemblyCategory.Assembly,
        },
        components: [
          {
            id: 'component-error',
            catalog: Catalog.Custom,
            itemDescription: 'Error component',
            itemId: 'item-error',
            labor: 5,
            laborQuantity: 10,
            unitPrice: 15,
            itemFrequency: 1,
            itemQuantity: 1,
            calculationBaseType: 'Count',
            netPrice: 15,
            priceQuantity: 1,
            measureType: ItemMeasureType.Count,
            origin: Origin.Manual,
          },
        ],
      };
      actions$.next(EstimateTakeoffActions.createAssembly({ request }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const errorMessage = { message: '500 Server error', status: 500 };
      const serviceSpy = jest.spyOn(estimateItemService, 'createAssembly').mockReturnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);

      effect.createAssembly$.subscribe((result) => {
        expect(createToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      });
      expect(serviceSpy).toHaveBeenCalledWith(request);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.createAssembly()', () => {
      const request: CreateAssemblyRequest = {
        estimateId: 'estimate-12313',
        header: {
          assemblyCount: 1,
          assemblyLength: 1,
          catalog: Catalog.Custom,
          description: 'Assembly conflict',
          id: '12313',
          itemId: 'item-12313',
          assemblyType: AssemblyType.Count,
          assemblyCategory: AssemblyCategory.Assembly,
        },
        components: [
          {
            id: 'component-conflict',
            catalog: Catalog.Custom,
            itemDescription: 'Conflict component',
            itemId: 'item-conflict',
            labor: 8,
            laborQuantity: 15,
            unitPrice: 20,
            itemFrequency: 1,
            itemQuantity: 1,
            calculationBaseType: 'Count',
            netPrice: 20,
            priceQuantity: 1,
            measureType: ItemMeasureType.Count,
            origin: Origin.Manual,
          },
        ],
      };
      actions$.next(EstimateTakeoffActions.createAssembly({ request }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const errorMessage = { message: 'Server error', status: 409 };
      const serviceSpy = jest.spyOn(estimateItemService, 'createAssembly').mockReturnValue(throwError(errorMessage));

      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);

      effect.createAssembly$.subscribe((result) => {
        expect(result).toEqual(EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }));
      });
      expect(serviceSpy).toHaveBeenCalledWith(request);
    });
  });
});
