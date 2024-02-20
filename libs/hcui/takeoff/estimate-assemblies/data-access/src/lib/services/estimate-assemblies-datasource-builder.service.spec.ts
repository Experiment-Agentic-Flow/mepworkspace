import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { EstimateAssembliesDataSourceBuilderService } from './estimate-assemblies-datasource-builder.service';
import { ContentCatalog } from '@hcworkspace/hcui/takeoff/core/model';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import CustomStore from 'devextreme/data/custom_store';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';

jest.mock('devextreme-aspnet-data-nojquery', () => {
  return {
    __esModule: true,    //    <----- this __esModule: true is important
    ...jest.requireActual('devextreme-aspnet-data-nojquery'),
    // createStore: jest.fn(),
  };
});

describe('EstimateAssembliesDataSourceBuilderService', () => {
  const accessTokenValue = 'accessToken';

  beforeEach(() => {
    const stateServiceStub = MockService(StateService, {
      accessToken$: of(accessTokenValue),
      selectedEstimateId$: of('testEstimateId'),
    });

    const mepToastServiceStub = MockService(MepToastService);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        EstimateAssembliesDataSourceBuilderService,
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' },
        { provide: MepToastService, useValue: mepToastServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideMockStore(),
      ],
    });

  });

  afterEach(() => jest.clearAllMocks());
  afterEach(() => jest.resetAllMocks());
  // afterEach(() => {
  //   AspNetData.createStore.mockRestore();
  // })

  it('should be created', () => {
    const service: EstimateAssembliesDataSourceBuilderService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
    expect(service).toBeTruthy();
  });

  it('should validate that an estimate id has been specified', () => {
    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of(undefined);

    const estimateAssembliesDataSourceBuilderService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
    const getStore = (options: any) => new CustomStore(options);
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `summaryURI`,
      errorHandler: (error) => {},
    };

    const spy = jest.spyOn(AspNetData, 'createStore').mockReturnValueOnce(getStore(options));
    // spy.mockRestore();

    expect(() => estimateAssembliesDataSourceBuilderService.getDataSourceConfiguration(null)).toThrow();
  });
  it('should append token on header before making request', async() => {
    const getStore = (options: any) => new CustomStore(options);
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `estimateLineItemUri`,
      errorHandler: (error) => {},
    };

    const estimateLineItemService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);

    const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValueOnce(getStore(options));
    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of('123');
    stateService.accessToken$ = of(accessTokenValue);

    estimateLineItemService.getDataSourceConfiguration(null);
    const beforeSendOptions = { headers: <any>{} };
    await createStoreSpy.mock.calls[0][0].onBeforeSend(undefined, beforeSendOptions);

    expect(beforeSendOptions.headers.Authorization).toEqual(`Bearer ${accessTokenValue}`);
  });

  describe('getDataSourceConfiguration', () => {
    it('should set the filter with estimateId', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('123');

      const expectedFilterOptions = [
        ['estimateId', '=', '123'],
      ];

      const service: EstimateAssembliesDataSourceBuilderService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
      const result = service.getDataSourceConfiguration(null);

      expect(result).toBeDefined();
      expect(result.filter()).toEqual(expectedFilterOptions);
    });

    it('getDataSourceConfiguration should set DataSource', () => {
      const service: EstimateAssembliesDataSourceBuilderService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
      const result = service.getDataSourceConfiguration(null);

      expect(result).toBeDefined();
    });
  });

  it('should notify with an update failed message for update request failure', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const toastService = TestBed.inject(MepToastService);

    jest.spyOn(toastService, 'error');
    translocoService.translate = jest.fn()
      .mockReturnValue('translate')
      .mockReturnValue('changeNotSavedMessage');

    const getMockStore = (options: any) => {
      const store = new CustomStore(options);
      return store;
    };

    let configuredOptions: AspNetData.Options;
    jest.spyOn(AspNetData, 'createStore').mockImplementation((options) => {
      configuredOptions = options;
      return getMockStore(configuredOptions)
    });

    const service: EstimateAssembliesDataSourceBuilderService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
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
      return getMockStore(configuredOptions)
    });

    const service: EstimateAssembliesDataSourceBuilderService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
    service.getDataSourceConfiguration(null);

    // Act
    configuredOptions.onBeforeSend('load', {});
    configuredOptions.errorHandler(<any>{ message: 'load error' });

    expect(toastService.error).toHaveBeenCalledWith('load error');
  });
});
