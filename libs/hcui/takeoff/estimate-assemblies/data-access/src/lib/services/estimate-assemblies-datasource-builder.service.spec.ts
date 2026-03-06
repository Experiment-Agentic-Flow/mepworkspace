import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { EstimateAssembliesDataSourceBuilderService } from './estimate-assemblies-datasource-builder.service';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import CustomStore from 'devextreme/data/custom_store';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

jest.mock('devextreme-aspnet-data-nojquery', () => {
  return {
    __esModule: true,
    ...jest.requireActual('devextreme-aspnet-data-nojquery'),
  };
});

describe('EstimateAssembliesDataSourceBuilderService', () => {
  const accessTokenValue = 'accessToken';
  const estimatesApi = {
    selectedEstimateId$: of('testEstimateId'),
  };
  const authenticateApi = {
    accessToken$: of(accessTokenValue),
    accessToken: () => accessTokenValue,
  };

  let estimateItemUpdateNotificationsService: EstimateItemUpdateNotificationsService;
  beforeEach(() => {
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
        EstimateAssembliesDataSourceBuilderService,
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' },
        { provide: MepToastService, useValue: mepToastServiceStub },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: AuthenticateApi, useValue: authenticateApi },
        {
          provide: EstimateItemUpdateNotificationsService,
          useValue: estimateItemUpdateNotificationsService,
        },
        provideMockStore(),
      ],
    });
  });

  it('should be created', () => {
    const service: EstimateAssembliesDataSourceBuilderService = TestBed.inject(
      EstimateAssembliesDataSourceBuilderService
    );
    expect(service).toBeTruthy();
  });

  it('should validate that an estimate id has been specified', () => {
    const estimatesApi = TestBed.inject(EstimatesApi);
    estimatesApi.selectedEstimateId$ = of(undefined);

    const estimateAssembliesDataSourceBuilderService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
    const getStore = (options: any) => new CustomStore(options);
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `summaryURI`,
      errorHandler: (error) => {},
    };

    jest.spyOn(AspNetData, 'createStore').mockReturnValueOnce(getStore(options));

    expect(() => estimateAssembliesDataSourceBuilderService.getDataSourceConfiguration(null)).toThrow();
  });
  it('should append token on header before making request', async () => {
    const getStore = (options: any) => new CustomStore(options);
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `estimateLineItemUri`,
      errorHandler: (error) => {},
    };
    const authenticateApi = TestBed.inject(AuthenticateApi);
    const estimatesApi = TestBed.inject(EstimatesApi);
    estimatesApi.selectedEstimateId$ = of('123');
    authenticateApi.accessToken$ = of(accessTokenValue);
    authenticateApi.accessToken = () => accessTokenValue;
    const estimateLineItemService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
    const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValueOnce(getStore(options));

    estimateLineItemService.getDataSourceConfiguration(null);
    const beforeSendOptions = { headers: <any>{} };
    await createStoreSpy.mock.calls[0][0].onBeforeSend(undefined, beforeSendOptions);

    expect(beforeSendOptions.headers.Authorization).toEqual(`Bearer ${accessTokenValue}`);
  });

  describe('getDataSourceConfiguration', () => {
    it('should set the filter with estimateId', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimateId$ = of('123');

      const expectedFilterOptions = [['estimateId', '=', '123']];

      const service: EstimateAssembliesDataSourceBuilderService = TestBed.inject(
        EstimateAssembliesDataSourceBuilderService
      );
      const result = service.getDataSourceConfiguration(null);

      expect(result).toBeDefined();
      expect(result.filter()).toEqual(expectedFilterOptions);
    });

    it('getDataSourceConfiguration should set DataSource', () => {
      const service: EstimateAssembliesDataSourceBuilderService = TestBed.inject(
        EstimateAssembliesDataSourceBuilderService
      );
      const result = service.getDataSourceConfiguration(null);

      expect(result).toBeDefined();
    });
  });

  it('should notify with an update failed message for update request failure', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const toastService = TestBed.inject(MepToastService);

    jest.spyOn(toastService, 'error');
    translocoService.translate = jest.fn().mockReturnValue('translate').mockReturnValue('changeNotSavedMessage');

    const getMockStore = (options: any) => {
      const store = new CustomStore(options);
      return store;
    };

    let configuredOptions: AspNetData.Options;
    jest.spyOn(AspNetData, 'createStore').mockImplementation((options) => {
      configuredOptions = options;
      return getMockStore(configuredOptions);
    });

    const service: EstimateAssembliesDataSourceBuilderService = TestBed.inject(
      EstimateAssembliesDataSourceBuilderService
    );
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
      return getMockStore(configuredOptions);
    });

    const service: EstimateAssembliesDataSourceBuilderService = TestBed.inject(
      EstimateAssembliesDataSourceBuilderService
    );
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

    const service = TestBed.inject(EstimateAssembliesDataSourceBuilderService);

    // Act
    service.getDataSourceConfiguration(null);
    const itemId = 'test-item-id';
    const values = { name: 'Updated Item' };

    // Simulate successful item update
    configuredOptions.onUpdated(itemId, values);

    // Assert
    expect(estimateItemUpdateNotificationsService.notifyEstimateItemUpdate).toHaveBeenCalled();
  });

  describe('DataSource Update Operations', () => {
    let service: EstimateAssembliesDataSourceBuilderService;
    let configuredOptions: AspNetData.Options;

    beforeEach(() => {
      const createStoreMock = jest.spyOn(AspNetData, 'createStore');
      const store = new CustomStore({
        load: () => Promise.resolve([]),
      });
      createStoreMock.mockImplementation((options) => {
        configuredOptions = options;
        return store;
      });

      service = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
      service.getDataSourceConfiguration(null);

      // Mock the dataSource items for update operations
      // Note: id is now an array since rowKey expects an array
      service.dataSource.items = jest.fn().mockReturnValue([
        { id: ['test-id-123'], itemId: 'test-id-123', itemDescription: 'Original Description' },
        {
          id: ['b03ebd33-6c1e-4e9a-9c3a-1234567890ab'],
          itemId: 'b03ebd33-6c1e-4e9a-9c3a-1234567890ab',
          itemDescription: 'Assembly Description',
        },
        { id: ['"single-id-string"'], itemId: '"single-id-string"', itemDescription: 'Single ID Description' },
        { id: ['mixed-format-id'], itemId: 'mixed-format-id', itemDescription: 'Mixed Format' },
        { id: ['plain-string-id'], itemId: 'plain-string-id', itemDescription: 'Plain String' },
      ]);
    });

    it('should set POST method, Content-Type header and preserve estimateId from service context for update operations', async () => {
      // Arrange
      const options = {
        headers: {},
        data: {
          key: '["test-id-123"]',
          values: '{"itemDescription":"Updated Description"}',
        },
      };

      // Act
      await configuredOptions.onBeforeSend('update', options);

      // Assert
      const requestBody = JSON.parse(options.data);
      expect(options.method).toBe('POST');
      expect(options.headers['Content-Type']).toBe('application/json');
      expect(requestBody.estimateId).toBeDefined(); // Verify estimateId is set from service
      expect(requestBody.itemId).toBe('test-id-123');
      expect(requestBody.itemDescription).toBe('Updated Description');
    });

    it('should handle update with JSON string array key and JSON string values', async () => {
      // Arrange - First update scenario
      const options = {
        headers: {},
        data: {
          key: '["b03ebd33-6c1e-4e9a-9c3a-1234567890ab"]', // JSON string array
          values: '{"itemDescription":"New Assembly Description"}', // JSON string
        },
      };

      // Act
      await configuredOptions.onBeforeSend('update', options);

      // Assert
      const requestBody = JSON.parse(options.data);
      expect(requestBody.itemId).toBe('b03ebd33-6c1e-4e9a-9c3a-1234567890ab');
      expect(requestBody.itemDescription).toBe('New Assembly Description');
      expect(requestBody.estimateId).toBeDefined(); // Verify estimateId is included
    });

    it('should handle update with plain string key and object values', async () => {
      // Arrange - Subsequent update scenario (from cache)
      const options = {
        headers: {},
        data: {
          key: 'b03ebd33-6c1e-4e9a-9c3a-1234567890ab', // Plain string (from cache)
          values: { itemDescription: 'Updated Assembly Description' }, // Object (from cache)
        },
      };

      // Act
      await configuredOptions.onBeforeSend('update', options);

      // Assert
      const requestBody = JSON.parse(options.data);
      expect(requestBody.itemId).toBe('b03ebd33-6c1e-4e9a-9c3a-1234567890ab');
      expect(requestBody.itemDescription).toBe('Updated Assembly Description');
      expect(requestBody.estimateId).toBeDefined();
    });

    it('should handle key as JSON string non-array format', async () => {
      // Arrange - Edge case: key is stringified but not an array
      const options = {
        headers: {},
        data: {
          key: '"single-id-string"', // JSON string but not array
          values: '{"itemDescription":"Test Description"}',
        },
      };

      // Act
      await configuredOptions.onBeforeSend('update', options);

      // Assert
      const requestBody = JSON.parse(options.data);
      expect(requestBody.itemId).toBe('"single-id-string"');
      expect(requestBody.itemDescription).toBe('Test Description');
    });

    it('should not modify data when property is not itemDescription', async () => {
      // Arrange
      const originalData = {
        key: '["test-id"]',
        values: '{"otherProperty":"Some Value"}',
      };
      const options = {
        headers: {},
        data: { ...originalData },
      };

      // Act
      await configuredOptions.onBeforeSend('update', options);

      // Assert - Data should not be transformed to JSON string
      expect(options.data).not.toEqual(expect.stringContaining('itemId'));
      expect(options.method).toBe('POST'); // Method still set
    });

    it('should handle mixed format: JSON array key with object values', async () => {
      // Arrange
      const options = {
        headers: {},
        data: {
          key: '["mixed-format-id"]',
          values: { itemDescription: 'Mixed Format Description' },
        },
      };

      // Act
      await configuredOptions.onBeforeSend('update', options);

      // Assert
      const requestBody = JSON.parse(options.data);
      expect(requestBody.itemId).toBe('mixed-format-id');
      expect(requestBody.itemDescription).toBe('Mixed Format Description');
      expect(requestBody.estimateId).toBeDefined();
    });

    it('should handle mixed format: plain string key with JSON string values', async () => {
      // Arrange
      const options = {
        headers: {},
        data: {
          key: 'plain-string-id',
          values: '{"itemDescription":"Plain Key Description"}',
        },
      };

      // Act
      await configuredOptions.onBeforeSend('update', options);

      // Assert
      const requestBody = JSON.parse(options.data);
      expect(requestBody.itemId).toBe('plain-string-id');
      expect(requestBody.itemDescription).toBe('Plain Key Description');
      expect(requestBody.estimateId).toBeDefined();
    });

    it('should not process update when values is missing', async () => {
      // Arrange
      const options = {
        headers: {},
        data: {
          key: 'test-id',
          // values is missing
        },
      };

      // Act
      await configuredOptions.onBeforeSend('update', options);

      // Assert
      expect(options.method).toBeUndefined(); // Method not set when values missing
      expect(options.data.key).toBe('test-id'); // Original data preserved
    });
  });
});
