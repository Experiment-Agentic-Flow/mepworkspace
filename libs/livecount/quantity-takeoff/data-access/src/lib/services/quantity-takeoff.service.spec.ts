import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffService } from './quantity-takeoff.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { StateService } from '../application-services/state.service';
import { BehaviorSubject, of } from 'rxjs';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockService } from 'ng-mocks';
import CustomStore from 'devextreme/data/custom_store';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { FilterOptions } from '../models/filter-options';
import { RequestOptions } from '../models/request-options';
import {
  ApplyActivatedProperties,
  QuantityTakeoffItem,
  QuantityTakeoffItemType,
  RestoreTakeoffQuantity,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { Guid } from 'guid-typescript';
import { loadTakeoffManager } from '../+state/quantity-takeoff-manager/quantity-takeoff-manager.actions';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import DataSource from 'devextreme/data/data_source';
import { PropertyType } from '@hcworkspace/livecount/models/model';
describe('QuantityTakeoffService', () => {
  let service: QuantityTakeoffService;
  const accessTokenValue = 'accessToken';
  const selectedEstimatedSubject = new BehaviorSubject<Estimate>(undefined);
  const estimateApiSpy: Partial<EstimatesApi> = {
    selectedEstimate$: selectedEstimatedSubject.asObservable(),
  };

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
      store.load = async () => {
        return setTimeout(() => {
          Promise.resolve([{ id: 123, itemName: 'widget' }]);
        });
      };
      return store;
    };
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `quantityTakeoffURI`,
      errorHandler: (error) => {},
    };

    jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));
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
      store.load = async () => {
        return new Promise((resolve) => {
          setTimeout(() => {
            resolve([{ id: 123, itemName: 'widget' }]);
          }, 100);
        });
      };
      return store;
    };

    jest.spyOn(AspNetData, 'createStore').mockImplementation(getStore);
    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        catalog: 'Custom',
        estimateId: 'testEstimateId',
        parentId: 'testParentId',
      },
    };

    const result: DataSource = service.getDataSourceConfiguration(requestOptions);

    const store = TestBed.inject(MockStore);
    store.dispatch = jest.fn();

    expect(result).toBeDefined();
    expect(result.key()).toEqual('id');
  });

  describe('onBeforeSend', () => {
    it('should dispatch the action loadTakeOffManager on store', async () => {
      const store = TestBed.inject(MockStore);
      store.dispatch = jest.fn();
      const beforeSendOptions = { headers: <any>{} };

      await service[`beforeSendFn`](undefined, beforeSendOptions);

      expect(store.dispatch).toHaveBeenCalledWith(loadTakeoffManager());
    });

    it('should append token on header before making request', async () => {
      const beforeSendOptions = { headers: <any>{} };

      await service[`beforeSendFn`](undefined, beforeSendOptions);

      expect(beforeSendOptions.headers.Authorization).toEqual(`Bearer ${accessTokenValue}`);
    });

    it('should not append estimate metric flag when method is not Update', async () => {
      const mockedEstimatApi = TestBed.inject(EstimatesApi);
      selectedEstimatedSubject.next(undefined);
      const beforeSendOptions = { headers: <any>{}, data: undefined };

      await service[`beforeSendFn`]('DoesNotMatter', beforeSendOptions);

      expect(beforeSendOptions.data?.isMetricJob).not.toBeDefined();
    });

    it('should append estimate metric flag as false when method is update and selectedEstimate is undefined', async () => {
      const mockedEstimatApi = TestBed.inject(EstimatesApi);
      selectedEstimatedSubject.next(undefined);
      const beforeSendOptions = { headers: <any>{}, data: undefined };

      await service[`beforeSendFn`]('update', beforeSendOptions);

      expect(beforeSendOptions.data.isMetricJob).toBeDefined();
      expect(beforeSendOptions.data.isMetricJob).toBeFalse();
    });

    it('should append estimate metric flag as true when method is update and selectedEstimate is undefined', async () => {
      selectedEstimatedSubject.next({ measurementSystem: MeasurementSystem.MetricScale } as any);
      const beforeSendOptions = { headers: <any>{}, data: undefined };

      await service[`beforeSendFn`]('update', beforeSendOptions);

      expect(beforeSendOptions.data.isMetricJob).toBeDefined();
      expect(beforeSendOptions.data.isMetricJob).toBeTrue();
    });
  });

  it('should notify with a failed message for non-update request failures', () => {
    const toastService = TestBed.inject(MepToastService);

    jest.spyOn(toastService, 'error').mockImplementation(() => {});

    const getMockStore = (options: any) => {
      const store = new CustomStore(options);
      return store;
    };

    let configuredOptions: AspNetData.Options;
    jest.spyOn(AspNetData, 'createStore').mockImplementation((options) => {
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

  it('should make a service call to apply activated properties', () => {
    const applyActivatedPropertiesPayload: ApplyActivatedProperties = {
      estimateId: '123',
      activatedProperties: [
        {
          propertyName: 'Family Name',
          pSetName: 'Trimble Connect Identity Data',
          propertyType: PropertyType.StringValue,
        },
      ],
    };

    const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const service: QuantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    service.applyActivatedProperties(applyActivatedPropertiesPayload).subscribe();

    const request = httpTestingController.expectOne(
      `${quantityTakeoffURI}/QuantityTakeoffItem/ApplyActivatedProperties`
    );
    expect(request.request.method).toEqual('PUT');
    expect(request.request.body).toEqual(applyActivatedPropertiesPayload);
  });

  describe('getPsetDefinitions', () => {
    it('should make a GET request with the correct query parameters', () => {
      const mockConnectIds = ['id1', 'id2', 'id3'];
      const mockResponse = { data: 'mockData' };
      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.getPsetDefinitions(mockConnectIds).subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTestingController.expectOne(
        `${quantityTakeoffURI}/connect3DModel/Properties?connectIds=id1&connectIds=id2&connectIds=id3`
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse); // Respond with mock data
    });

    it('should handle an empty connectIds array', () => {
      const mockConnectIds: string[] = [];
      const mockResponse = { data: 'mockData' };
      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.getPsetDefinitions(mockConnectIds).subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTestingController.expectOne(`${quantityTakeoffURI}/connect3DModel/Properties`);
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse); // Respond with mock data
    });
  });

  describe('getActiveProperties', () => {
    it('should make a GET request with the correct URL', () => {
      const mockEstimateId = '12345';
      const mockResponse = {
        id: 'e5309a46-9ce4-a645-31f5-d77ae8be128b',
        activeProperties: {
          pSetName: 'Product',
          propertyName: 'Product Name',
          propertyType: 5
        }
      };
      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let actualResponse: any[];
      service.getActiveProperties(mockEstimateId).subscribe(response => {
        actualResponse = response;
      });

      const req = httpTestingController.expectOne(
        `${quantityTakeoffURI}/QuantityTakeoffItem/ActiveProperties/${mockEstimateId}`
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);

      expect(actualResponse).toEqual(mockResponse);
    });

    it('should return an empty array when no active properties are found', () => {
      const mockEstimateId = '12345';
      const mockResponse: any[] = [];
      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let actualResponse: any[];
      service.getActiveProperties(mockEstimateId).subscribe(response => {
        actualResponse = response;
      });

      const req = httpTestingController.expectOne(
        `${quantityTakeoffURI}/QuantityTakeoffItem/ActiveProperties/${mockEstimateId}`
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);

      expect(actualResponse).toEqual(mockResponse);
    });
  });
});
