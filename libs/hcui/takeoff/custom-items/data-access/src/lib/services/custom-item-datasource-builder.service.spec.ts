import { provideHttpClientTesting } from '@angular/common/http/testing';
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
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { signal } from '@angular/core';

jest.mock('devextreme-aspnet-data-nojquery', () => {
  return {
    __esModule: true,
    ...jest.requireActual('devextreme-aspnet-data-nojquery'),
  };
});

describe('CustomItemDataSourceBuilderService', () => {
  const estimatesApiMock = MockService(EstimatesApi);
  const lineUpdateNotificationsMock = MockService(EstimateItemUpdateNotificationsService);
  const authApiMock = MockService(AuthenticateApi);
  const mepToastServiceMock = MockService(MepToastService);
  const baseUrlMock = 'http://estimatelineitem.service';

  beforeEach(() => {
    jest.clearAllMocks();

    // Initialize mocks with minimal default values to satisfy the initialization dependencies.
    // These values should not be used for test asssertions. Each test can and should override these values as needed.
    authApiMock.accessToken$ = of('');
    estimatesApiMock.selectedEstimateId = signal('');

    spyOnAllFunctions(lineUpdateNotificationsMock);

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
        provideHttpClientTesting(),
        CustomItemDataSourceBuilderService,
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => baseUrlMock },
        { provide: MepToastService, useValue: mepToastServiceMock },
        { provide: AuthenticateApi, useFactory: () => authApiMock },
        { provide: EstimatesApi, useFactory: () => estimatesApiMock },
        {
          provide: EstimateItemUpdateNotificationsService,
          useValue: lineUpdateNotificationsMock,
        },
        provideMockStore(),
      ],
    });
  });

  describe('Datasource configuration', () => {
    it('should not overwrite existing headers when appending the authorization token', () => {
      // Arrange
      authApiMock.accessToken = signal('test-access-token');
      let configuredOptions: AspNetData.Options;
      jest.spyOn(AspNetData, 'createStore').mockImplementation((options) => {
        configuredOptions = options;
        return new CustomStore(options as any);
      });
      const subject = TestBed.inject(CustomItemDataSourceBuilderService);
      subject.getDataSource();

      // Act
      const requestOptions: any = { headers: { 'X-Custom-Header': 'custom-value' } };
      configuredOptions.onBeforeSend('load', requestOptions);

      // Assert
      expect(requestOptions.headers['X-Custom-Header']).toEqual('custom-value');
      expect(requestOptions.headers.Authorization).toEqual('Bearer test-access-token');
    });

    describe('Updates', () => {
      it('should set the correct updateUrl', () => {
        let configuredOptions: AspNetData.Options;
        jest.spyOn(AspNetData, 'createStore').mockImplementation((options) => {
          configuredOptions = options;
          return new CustomStore(options as any);
        });

        TestBed.inject(CustomItemDataSourceBuilderService).getDataSource();

        expect(configuredOptions.updateUrl).toEqual(`${baseUrlMock}/v2/estimatelineitem/records`);
      });

      it(`should append component composite key and estimateId when updating`, () => {
        // Arrange
        estimatesApiMock.selectedEstimateId = signal('estimate-123');
        let configuredOptions: AspNetData.Options;
        jest.spyOn(AspNetData, 'createStore').mockImplementation((options) => {
          configuredOptions = options;
          return new CustomStore(options as any);
        });
        TestBed.inject(CustomItemDataSourceBuilderService).getDataSource();

        const compositeKey = { itemId: 'item-456', sizeString: '2', replacedId: null };
        const requestOptions: any = {
          data: { values: JSON.stringify({ itemDescription: 'Test' }), key: JSON.stringify(compositeKey) },
        };

        // Act
        configuredOptions.onBeforeSend('update', requestOptions);

        // Assert
        expect(requestOptions.data.estimateId).toEqual('estimate-123');
        expect(requestOptions.data.key).toEqual(JSON.stringify(compositeKey));
      });

      describe('Size key change', () => {
        let configuredOptions: AspNetData.Options;
        let subject: CustomItemDataSourceBuilderService;
        let reloadSpy: jest.SpyInstance;

        beforeEach(() => {
          jest.spyOn(AspNetData, 'createStore').mockImplementation((options) => {
            configuredOptions = options;
            return new CustomStore(options as any);
          });
          subject = TestBed.inject(CustomItemDataSourceBuilderService);
          subject.getDataSource();
          reloadSpy = jest.spyOn(subject.dataSource, 'reload').mockResolvedValue([]);
        });

        it('should reload the datasource after a successful update when sizes was changed', () => {
          // Arrange
          const requestOptions: any = { data: { values: JSON.stringify({ sizes: [3] }) } };

          // Act
          configuredOptions.onBeforeSend('update', requestOptions);
          configuredOptions.onUpdated('key', {});

          // Assert
          expect(reloadSpy).toHaveBeenCalled();
        });

        it('should not reload the datasource after a successful update when sizes was not changed', () => {
          // Arrange
          const requestOptions: any = { data: { values: JSON.stringify({ itemDescription: 'Updated' }) } };

          // Act
          configuredOptions.onBeforeSend('update', requestOptions);
          configuredOptions.onUpdated('key', {});

          // Assert
          expect(reloadSpy).not.toHaveBeenCalled();
        });

        it('should reset the pending key change flag after reload so subsequent non-size updates do not trigger a reload', () => {
          // Arrange - first update with a size change
          configuredOptions.onBeforeSend('update', { data: { values: JSON.stringify({ sizes: '3-inch' }) } });
          configuredOptions.onUpdated('key', {});
          expect(reloadSpy).toHaveBeenCalledTimes(1);

          // Act - second update without a size change
          configuredOptions.onBeforeSend('update', {
            data: { values: JSON.stringify({ itemDescription: 'Updated' }) },
          });
          configuredOptions.onUpdated('key', {});

          // Assert - reload not called again
          expect(reloadSpy).toHaveBeenCalledTimes(1);
        });

        it('should not clear the pending key change flag when a reload fails', () => {
          // Arrange - size update is sent
          configuredOptions.onBeforeSend('update', { data: { values: JSON.stringify({ sizes: [3] }) } });

          // Act - a load fails before the update response arrives
          configuredOptions.onBeforeSend('load', {});
          configuredOptions.errorHandler({ message: 'load error' } as any);

          // Now the update succeeds
          configuredOptions.onUpdated('key', {});

          // Assert - reload still fires because pendingKeyChange was not cleared by the load error
          expect(reloadSpy).toHaveBeenCalled();
        });

        it('should not reload the datasource on a subsequent successful update if the preceding size update failed', () => {
          // Arrange - size update is sent but fails
          configuredOptions.onBeforeSend('update', { data: { values: JSON.stringify({ sizes: [3] }) } });
          configuredOptions.errorHandler({ message: 'update failed' } as any);

          // Act - next update succeeds (non-size field)
          configuredOptions.onBeforeSend('update', {
            data: { values: JSON.stringify({ itemDescription: 'Updated' }) },
          });
          configuredOptions.onUpdated('key', {});

          // Assert - stale flag was cleared by error, no spurious reload
          expect(reloadSpy).not.toHaveBeenCalled();
        });

        
      });

      describe('Notifications', () => {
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
            return getMockStore(options);
          });

          const subject: CustomItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
          subject.getDataSource();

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
          service.getDataSource();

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

          const subject = TestBed.inject(CustomItemDataSourceBuilderService);

          // Act
          subject.getDataSource();
          const itemId = 'test-item-id';
          const values = { name: 'Updated Item' };

          // Simulate successful item update
          configuredOptions.onUpdated(itemId, values);

          // Assert
          expect(lineUpdateNotificationsMock.notifyEstimateItemUpdate).toHaveBeenCalled();
        });
      });
    });

    describe('Loading', () => {
      it('should set the correct loadUrl', () => {
        estimatesApiMock.selectedEstimateId = signal('estimate-123');
        let configuredOptions: AspNetData.Options;
        jest.spyOn(AspNetData, 'createStore').mockImplementation((options) => {
          configuredOptions = options;
          return new CustomStore(options as any);
        });

        TestBed.inject(CustomItemDataSourceBuilderService).getDataSource();

        expect(configuredOptions.loadUrl).toEqual(`${baseUrlMock}/v1/estimate-123/components`);
      });

      it('should set the filter with custom catalog', () => {
        const result = TestBed.inject(CustomItemDataSourceBuilderService).getDataSource();
        expect(result.filter()).toEqual(['catalog', '=', Catalog.Custom]);
      });
    });
  });
});
