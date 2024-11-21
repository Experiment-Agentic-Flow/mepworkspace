import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffService } from './quantity-takeoff.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { StateService } from '../application-services/state.service';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockService } from 'ng-mocks';
import CustomStore from 'devextreme/data/custom_store';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { FilterOptions } from '../models/filter-options';
import { RequestOptions } from '../models/request-options';
import $ from 'jquery';
import {
  ColumnOptions,
  QuantityTakeoffItem,
  QuantityTakeoffItemType,
  RestoreTakeoffQuantity,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { Guid } from 'guid-typescript';
import { takeoffManagerLoadedSuccess } from '../+state/quantity-takeoff-manager/quantity-takeoff-manager.actions';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
describe('QuantityTakeoffService', () => {
  let service: QuantityTakeoffService;
  const accessTokenValue = 'accessToken';
  const selectedEstimatedSubject = new BehaviorSubject<Estimate>(undefined);
  const estimateApiSpy: Partial<EstimatesApi> = {
    selectedEstimate$: selectedEstimatedSubject.asObservable()
  }

  beforeEach(() => {
    const configStub = {};
    const stateServiceStub = MockService(StateService, {
      accessToken$: of(accessTokenValue),
    });

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        QuantityTakeoffService,
        { provide: QUANTITY_TAKEOFF_BASE_URI, useFactory: () => 'http://quantityTakeoff.service' },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: EstimatesApi, useValue: estimateApiSpy },
        provideMockStore(),
      ],
    });
    service = TestBed.inject(QuantityTakeoffService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should validate that an estimate id has been specified', () => {
    const quantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    const getStore = (options: any) => {
      const store = new CustomStore(options);
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
        deferred.resolve(value)
      );
      store.load = (): any => {
        return deferred.promise();
      };
      return store;
    };
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `quantityTakeoffURI`,
      errorHandler: (error) => {},
    };

    spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));
    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        estimateId: '',
        parentId: 'testParentId',
      },
    };
    expect(() => quantityTakeoffService.getDataSourceConfiguration(requestOptions)).toThrow();
  });

  it('getDataSourceConfiguration should check the value of the data source', async () => {
    const getStore = (options: any) => {
      const store = new CustomStore(options);
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
        deferred.resolve(value)
      );
      store.load = (): any => {
        return deferred.promise();
      };
      return store;
    };

    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `quantityTakeoffURI`,
      errorHandler: (error) => {},
    };

    spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));
    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        catalog: 'Custom',
        estimateId: 'testEstimateId',
        parentId: 'testParentId',
      },
    };

    const result: any = service.getDataSourceConfiguration(requestOptions);

    const store = TestBed.inject(MockStore);
    store.dispatch = jasmine.createSpy('dispatch');

    expect(result).toBeDefined();
    expect(result.key()).toEqual('id');

    await result.load();
    expect(store.dispatch).toHaveBeenCalledWith(takeoffManagerLoadedSuccess());
  });

  describe('onBeforeSend', () => {
    it('should append token on header before making request', async () => {
      const beforeSendOptions = { headers: <any>{} };
  
      await service[`beforeSendFn`](undefined, beforeSendOptions);
  
      expect(beforeSendOptions.headers.Authorization).toEqual(`Bearer ${accessTokenValue}`);
    });
  
    it('should not append estimate metric flag when method is not Update', async () => {
      const mockedEstimatApi = TestBed.inject(EstimatesApi);
      selectedEstimatedSubject.next(undefined);
      const beforeSendOptions = { headers: <any>{}, data: undefined };
      
      await service[`beforeSendFn`]("DoesNotMatter", beforeSendOptions);
  
      expect(beforeSendOptions.data?.isMetricJob).not.toBeDefined();
    });
  
    it('should append estimate metric flag as false when method is update and selectedEstimate is undefined', async () => {
      const mockedEstimatApi = TestBed.inject(EstimatesApi);
      selectedEstimatedSubject.next(undefined);
      const beforeSendOptions = { headers: <any>{}, data: undefined };
      
      await service[`beforeSendFn`]("update", beforeSendOptions);
  
      expect(beforeSendOptions.data.isMetricJob).toBeDefined();
      expect(beforeSendOptions.data.isMetricJob).toBeFalse();
    });
  
    it('should append estimate metric flag as true when method is update and selectedEstimate is undefined', async () => {
      selectedEstimatedSubject.next({ measurementSystem: MeasurementSystem.MetricScale } as any);
      const beforeSendOptions = { headers: <any>{}, data: undefined };
      
      await service[`beforeSendFn`]("update", beforeSendOptions);
  
      expect(beforeSendOptions.data.isMetricJob).toBeDefined();
      expect(beforeSendOptions.data.isMetricJob).toBeTrue();
    });
  });

  it('should notify with a failed message for non-update request failures', () => {
    const toastService = TestBed.inject(MepToastService);

    spyOn(toastService, 'error');

    const getMockStore = (options: any) => {
      const store = new CustomStore(options);
      return store;
    };

    let configuredOptions: AspNetData.Options;
    spyOn(AspNetData, 'createStore').and.callFake((options) => {
      configuredOptions = options;
      return getMockStore(options);
    });

    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        estimateId: 'testEstimateId',
        parentId: 'testParentId',
      },
    };
    const service: QuantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    service.getDataSourceConfiguration(requestOptions);

    configuredOptions.onBeforeSend('load', {});
    configuredOptions.errorHandler(<any>{ message: 'load error' });

    expect(toastService.error).toHaveBeenCalledWith('load error');
  });

  it('should return item types', () => {
    const service: QuantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    let result = service.getItemTypes();

    expect(result.length).toBe(13);
  }); 

  it('should make a service call to add takeoff item', () => {
    const newTakeoffItem = {
      id: Guid.create().toString(),
      estimateId: '1',
      itemDescription: 'item desc',
      itemType: QuantityTakeoffItemType.other,
    } as QuantityTakeoffItem;

    const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const service: QuantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    service.addTakeoffItem(newTakeoffItem).subscribe();

    const request = httpTestingController.expectOne(`${quantityTakeoffURI}/QuantityTakeoffItem`);
    expect(request.request.method).toEqual('POST');
    expect(request.request.body).toEqual(newTakeoffItem);
  });
  it('should make a service call to delete takeoff item', () => {
    const id = '1';
    const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const service: QuantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    service.deleteTakeoffItem(id).subscribe();

    const request = httpTestingController.expectOne(`${quantityTakeoffURI}/QuantityTakeoffItem/${id}`);
    expect(request.request.method).toEqual('DELETE');
  });

  it('should make a service call to update takeoff item', () => {
    const estimateId = '1';
    const itemId = '2';

    const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const service: QuantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    service.getModel3DIndicesAssociatedWithTakeoffItem(estimateId, itemId).subscribe();

    const request = httpTestingController.expectOne(
      `${quantityTakeoffURI}/QuantityTakeoffItem/3DModelElements?estimateId=1&itemId=2`
    );
    expect(request.request.method).toEqual('GET');
  });

  it('should make a service call to restore takeoff quantity', () => {
    const restoreRequest = {
      id: '1',
      fieldName: 'count',
      updatedQtyValue: '3',
    } as RestoreTakeoffQuantity;

    const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const service: QuantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    service.restoreTakeoffQuantity(restoreRequest).subscribe();

    const request = httpTestingController.expectOne(`${quantityTakeoffURI}/QuantityTakeoffItem/restoreQuantity`);
    expect(request.request.method).toEqual('PUT');
    expect(request.request.body).toEqual(restoreRequest);
  });

  it('should make a service call to load column options', () => {
    const subject: QuantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    subject.loadColumnOptions('estimateId').subscribe((columnOptions: ColumnOptions) => {
      expect(columnOptions.defaultVisibleColumns.length).toEqual(1);
      expect(columnOptions.jobModelProperties.length).toEqual(1);
    });
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
    const request = httpTestingController.expectOne(`${quantityTakeoffURI}/Connect3DModel/columnoptions/estimateId`);
    expect(request.request.method).toEqual('GET');
  });

  describe('fetchNonApplicableQuantityTakeoffIdsByItemType', () => {
    it('should make a service call to fetch non applicable quantity takeoff ids by item type', () => {
      const updateItemTypeRequest = {
        estimateId: '1',
        itemId: '2',
        proposedItemTypeChange: QuantityTakeoffItemType.other,
      } as any;

      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const service: QuantityTakeoffService = TestBed.inject(QuantityTakeoffService);
      service.fetchNonApplicableQuantityTakeoffIdsByItemType(updateItemTypeRequest).subscribe();

      const request = httpTestingController.expectOne(
        `${quantityTakeoffURI}/QuantityTakeoffItem/NonApplicableQuantityTakeoffIds?estimateId=1&itemId=2&proposedItemTypeChange=Other`
      );
      expect(request.request.method).toEqual('GET');
    });
  });
});
