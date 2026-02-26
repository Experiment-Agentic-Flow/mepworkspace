import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import CustomStore from 'devextreme/data/custom_store';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { CustomItemDataSourceBuilderService } from './custom-item-datasource-builder.service';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { RequestOptions } from '@hcworkspace/takeoff/estimate/data-access';

jest.mock('devextreme-aspnet-data-nojquery', () => {
  return {
    __esModule: true,
    ...jest.requireActual('devextreme-aspnet-data-nojquery'),
  };
});

describe('CustomItemDataSourceBuilderService', () => {
  const accessTokenValue = 'accessToken';
  let estimateItemUpdateNotificationsService: EstimateItemUpdateNotificationsService;

  beforeEach(() => {
    const stateServiceStub = MockService(StateService, {
      accessToken$: of(accessTokenValue),
      selectedEstimateId$: of('testEstimateId'),
    });

    const mepToastServiceStub = MockService(MepToastService);
    estimateItemUpdateNotificationsService = MockService(EstimateItemUpdateNotificationsService);
    spyOnAllFunctions(estimateItemUpdateNotificationsService);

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
        CustomItemDataSourceBuilderService,
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' },
        { provide: MepToastService, useValue: mepToastServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        {
          provide: EstimateItemUpdateNotificationsService,
          useValue: estimateItemUpdateNotificationsService,
        },
        provideMockStore(),
      ],
    });
  });

  it('should be created', () => {
    const service: CustomItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
    expect(service).toBeTruthy();
  });

  it('should validate that an estimate id has been specified', () => {
    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of(undefined);

    const customItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
    const getStore = (options: any) => new CustomStore(options);
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `summaryURI`,
      errorHandler: (error) => {},
    };

    jest.spyOn(AspNetData, 'createStore').mockReturnValueOnce(getStore(options));

    expect(() => customItemDataSourceBuilderService.getDataSourceConfiguration(null)).toThrow();
  });

  describe('switch statement property handling', () => {
    const testProperties = [
      'catalogNumber',
      'itemDescription',
      'itemType',
      'manufacturer',
      'material',
      'sizes',
    ];

    testProperties.forEach((propertyName) => {
      it(`should append estimateId and itemId when updating ${propertyName} property`, () => {
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimateId$ = of('123');

        const mockItem = {
          id: [123, 456],
          itemName: 'widget',
          itemId: 'item-123',
          [propertyName]: 'initial-value',
        };

        const getStore = (options: any) => {
          const store = new CustomStore(options);
          store.load = (): any => {
            return Promise.resolve([mockItem]);
          };
          return store;
        };

        const options: AspNetData.Options = {
          key: 'id',
          onBeforeSend: (method: any, options: any) => {},
          loadUrl: `estimateLineItemUri`,
          errorHandler: (error) => {},
        };

        const service = TestBed.inject(CustomItemDataSourceBuilderService);

        const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

        const dataSource = service.getDataSourceConfiguration(null);

        // Mock the dataSource.items() to return the mockItem
        jest.spyOn(dataSource, 'items').mockReturnValue([mockItem]);

        const beforeSendOptions = {
          headers: <any>{},
          data: {
            key: JSON.stringify([123, 456]),
            values: JSON.stringify({ [propertyName]: 'updated-value' }),
          } as any,
        };

        createStoreSpy.mock.calls[0][0].onBeforeSend('update', beforeSendOptions);

        expect(beforeSendOptions.data.estimateId).toEqual('123');
        expect(beforeSendOptions.data.itemId).toEqual('item-123');
        expect(beforeSendOptions.data.key).toEqual(JSON.stringify([]));
      });
    });
  });

  it('should append token on header before making request', () => {
    const getStore = (options: any) => new CustomStore(options);
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `estimateLineItemUri`,
      errorHandler: (error) => {},
    };

    const estimateLineItemService = TestBed.inject(CustomItemDataSourceBuilderService);

    const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValueOnce(getStore(options));
    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of('123');

    estimateLineItemService.getDataSourceConfiguration(null);
    const beforeSendOptions = { headers: <any>{} };
    createStoreSpy.mock.calls[0][0].onBeforeSend(undefined, beforeSendOptions);

    expect(beforeSendOptions.headers.Authorization).toEqual(`Bearer ${accessTokenValue}`);
  });

  it('getDataSourceConfiguration should set the filter with estimateId and catalog', () => {
    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of('123');

    const expectedFilterOptions = [
      ['estimateId', '=', '123'],
      ['catalog', '=', Catalog.Custom],
    ];

    const service: CustomItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
    const result = service.getDataSourceConfiguration(null);

    expect(result).toBeDefined();
    expect(result.filter()).toEqual(expectedFilterOptions);
  });

  it('getDataSourceConfiguration should set DataSource', () => {
    const service: CustomItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
    const result = service.getDataSourceConfiguration(null);

    expect(result).toBeDefined();
    expect(result.key()).toEqual('id');
  });

  it('should notify with an update failed message for update request failure', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const toastService = TestBed.inject(MepToastService);

    jest.spyOn(toastService, 'error');
    jest.spyOn(toastService, 'error');
    translocoService.translate = jest.fn().mockReturnValue('translate').mockReturnValue('changeNotSavedMessage');

    const getMockStore = (options: any) => {
      const store = new CustomStore(options);
      return store;
    };

    let configuredOptions: AspNetData.Options;
    jest.spyOn(AspNetData, 'createStore').mockImplementation((options) => {
      configuredOptions = options;
      return getMockStore(options);
    });

    const service: CustomItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
    service.getDataSourceConfiguration(null);

    // Act
    configuredOptions.onBeforeSend('update', {});
    configuredOptions.errorHandler(<any>{ message: 'error' });

    expect(toastService.error).toHaveBeenCalledWith('changeNotSavedMessage');
  });

  it('should notify with a failed message for non-update request failures', () => {
    const toastService = TestBed.inject(MepToastService);
    jest.spyOn(toastService, 'error');

    const getMockStore = (options: any) => {
      const store = new CustomStore(options);
      return store;
    };

    let configuredOptions: AspNetData.Options;
    jest.spyOn(AspNetData, 'createStore').mockImplementation((options) => {
      configuredOptions = options;
      return getMockStore(options);
    });

    const service: CustomItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
    service.getDataSourceConfiguration(null);

    // Act
    configuredOptions.onBeforeSend('load', {});
    configuredOptions.errorHandler(<any>{ message: 'load error' });

    expect(toastService.error).toHaveBeenCalledWith('load error');
  });

  it('should notify estimate item update when item is updated', () => {
    // Arrange
    const createStoreMock = jest.spyOn(AspNetData, 'createStore');
    let configuredOptions: AspNetData.Options;
    const store = new CustomStore({
      load: () => Promise.resolve([]),
    });
    createStoreMock.mockImplementation((options) => {
      configuredOptions = options;
      return store;
    });

    const service = TestBed.inject(CustomItemDataSourceBuilderService);

    // Act
    service.getDataSourceConfiguration(null);
    const itemId = 'test-item-id';
    const values = { name: 'Updated Item' };

    // Simulate successful item update
    configuredOptions.onUpdated(itemId, values);

    // Assert
    expect(estimateItemUpdateNotificationsService.notifyEstimateItemUpdate).toHaveBeenCalled();
  });
});
