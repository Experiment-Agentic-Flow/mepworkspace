import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import CustomStore from 'devextreme/data/custom_store';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { EstimateAssembliesConfig } from '../config/estimate-assemblies.config';
import { EstimateAssembliesDataSourceBuilderService } from './estimate-assemblies-datasource-builder.service';

describe('EstimateAssembliesDataSourceBuilderService', () => {
  const accessTokenValue = 'accessToken';

  beforeEach(() => {
    const configStub = {};
    const stateServiceStub = MockService(StateService, {
      accessToken$: of(accessTokenValue),
      selectedEstimateId$: of('testEstimateId'),
    });

    const mepToastServiceStub = MockService(MepToastService);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, TranslocoTestingModule],
      providers: [
        EstimateAssembliesDataSourceBuilderService,
        { provide: EstimateAssembliesConfig, useFactory: () => configStub },
        { provide: MepToastService, useValue: mepToastServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideMockStore(),
      ],
    });
  });

  it('should be created', () => {
    const service: EstimateAssembliesDataSourceBuilderService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
    expect(service).toBeTruthy();
  });

  // it('should validate that an estimate id has been specified', () => {
  //   const stateService = TestBed.inject(StateService);
  //   stateService.selectedEstimateId$ = of(undefined);

  //   const customItemDataSourceBuilderService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
  //   const getStore = (options: any) => new CustomStore(options);
  //   const options: AspNetData.Options = {
  //     key: 'id',
  //     onBeforeSend: (method: any, options: any) => {},
  //     loadUrl: `summaryURI`,
  //     errorHandler: (error) => {},
  //   };

  //   spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

  //   expect(() => customItemDataSourceBuilderService.getDataSourceConfiguration(null)).toThrow();
  // });

  // it('should append token on header before making request', () => {
  //   const getStore = (options: any) => new CustomStore(options);
  //   const options: AspNetData.Options = {
  //     key: 'id',
  //     onBeforeSend: (method: any, options: any) => {},
  //     loadUrl: `estimateLineItemUri`,
  //     errorHandler: (error) => {},
  //   };

  //   const estimateLineItemService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);

  //   const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));
  //   const stateService = TestBed.inject(StateService);
  //   stateService.selectedEstimateId$ = of('123');

  //   estimateLineItemService.getDataSourceConfiguration(null);
  //   const beforeSendOptions = { headers: <any>{} };
  //   createStoreSpy.calls.first().args[0].onBeforeSend(undefined, beforeSendOptions);

  //   expect(beforeSendOptions.headers.Authorization).toEqual(`Bearer ${accessTokenValue}`);
  // });

  // it('getDataSourceConfiguration should set the filter with estimateId', () => {
  //   const stateService = TestBed.inject(StateService);
  //   stateService.selectedEstimateId$ = of('123');

  //   const expectedFilterOptions = [
  //     ['estimateId', '=', '123'],
  //   ];

  //   const service: EstimateAssembliesDataSourceBuilderService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
  //   const result = service.getDataSourceConfiguration(null);

  //   expect(result).toBeDefined();
  //   expect(result.filter()).toEqual(expectedFilterOptions);
  // });

  it('getDataSourceConfiguration should set DataSource', () => {
    const service: EstimateAssembliesDataSourceBuilderService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
    const result = service.getDataSourceConfiguration(null);

    expect(result).toBeDefined();
    //expect(result.key()).toEqual('id');
  });

  // it('should notify with an update failed message for update request failure', () => {
  //   const translocoService = TestBed.inject(TranslocoService);
  //   const toastService = TestBed.inject(MepToastService);
  //   const config = TestBed.inject(EstimateAssembliesConfig);
  //   config.estimateLineItemURI = 'http://estimatelineitem.service';

  //   spyOn(toastService, 'error');
  //   translocoService.translate = jasmine
  //     .createSpy('translate')
  //     .withArgs('takeoffEstimateAssembliesDataAccess.changeNotSavedMessage')
  //     .and.returnValue('changeNotSavedMessage');

  //   const getMockStore = (options: any) => {
  //     const store = new CustomStore(options);
  //     return store;
  //   };

  //   let configuredOptions: AspNetData.Options;
  //   spyOn(AspNetData, 'createStore').and.callFake((options) => {
  //     configuredOptions = options;
  //     return getMockStore(options);
  //   });

  //   const service: EstimateAssembliesDataSourceBuilderService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
  //   service.getDataSourceConfiguration(null);

  //   // Act
  //   configuredOptions.onBeforeSend('update', {});
  //   configuredOptions.errorHandler(<any>{ message: 'error' });

  //   expect(toastService.error).toHaveBeenCalledWith('changeNotSavedMessage');
  // });

  // it('should notify with a failed message for non-update request failures', () => {
  //   const toastService = TestBed.inject(MepToastService);
  //   const config = TestBed.inject(EstimateAssembliesConfig);
  //   config.estimateLineItemURI = 'http://estimatelineitem.service';

  //   spyOn(toastService, 'error');

  //   const getMockStore = (options: any) => {
  //     const store = new CustomStore(options);
  //     return store;
  //   };

  //   let configuredOptions: AspNetData.Options;
  //   spyOn(AspNetData, 'createStore').and.callFake((options) => {
  //     configuredOptions = options;
  //     return getMockStore(options);
  //   });

  //   const service: EstimateAssembliesDataSourceBuilderService = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
  //   service.getDataSourceConfiguration(null);

  //   // Act
  //   configuredOptions.onBeforeSend('load', {});
  //   configuredOptions.errorHandler(<any>{ message: 'load error' });

  //   expect(toastService.error).toHaveBeenCalledWith('load error');
  // });
});
