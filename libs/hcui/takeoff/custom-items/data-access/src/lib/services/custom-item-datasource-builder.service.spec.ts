import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DataSourceLoadService } from './data-source-load.service';
import * as $ from 'jquery';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import CustomStore from 'devextreme/data/custom_store';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { provideMockStore } from '@ngrx/store/testing';
import { StateService } from '../application-services/state.service';
import { CustomItemsConfig } from '../config/custom-items.config';
import { CustomItemDataSourceBuilderService } from './custom-item-datasource-builder.service';
import { of } from 'rxjs';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { Catalog } from '@hcworkspace/data-models/estimate-models';

describe('CustomItemDataSourceBuilderService', () => {
  const accessTokenValue = 'accessToken';

  beforeEach(() => {
    const configStub = {};
    const stateServiceStub = MockService(StateService, {
      accessToken$: of(accessTokenValue),
      selectedEstimateId$: of('testEstimateId'),
    });

    const dataSourceLoadServiceStub: DataSourceLoadService = MockService(DataSourceLoadService, {
      getLoadFunction() {},
    });

    const mepToastServiceStub = MockService(MepToastService);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, TranslocoTestingModule],
      providers: [
        CustomItemDataSourceBuilderService,
        { provide: CustomItemsConfig, useFactory: () => configStub },
        { provide: DataSourceLoadService, useFactory: () => dataSourceLoadServiceStub },
        { provide: MepToastService, useValue: mepToastServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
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
      loadUrl: `summaryURI`,
      errorHandler: (error) => {},
    };

    spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

    expect(() => customItemDataSourceBuilderService.getDataSourceConfiguration(null)).toThrow();
  });

  it('getDataSourceConfiguration should check the value of the data source', () => {
    const dataSourceLoadService = TestBed.inject(DataSourceLoadService);

    spyOn(dataSourceLoadService, 'getLoadFunction').and.returnValue(() => {
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
        deferred.resolve(value)
      );

      return deferred.promise();
    });

    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of('testEstimateId');

    const service: CustomItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
    const result: any = service.getDataSourceConfiguration(null);

    expect(result).toBeDefined();
    expect(result.key()).toEqual('id');
    result.load().done((result: { id: any }[]) => expect(result[0].id).toEqual(123));
  });

  it('should append token on header before making request', () => {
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
      loadUrl: `estimateLineItemUri`,
      errorHandler: (error) => {},
    };

    const estimateLineItemService = TestBed.inject(CustomItemDataSourceBuilderService);

    const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));
    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of('123');

    estimateLineItemService.getDataSourceConfiguration(null);
    const beforeSendOptions = { headers: <any>{} };
    createStoreSpy.calls.first().args[0].onBeforeSend(undefined, beforeSendOptions);

    expect(beforeSendOptions.headers.Authorization).toEqual(`Bearer ${accessTokenValue}`);
  });

  it('getDataSourceConfiguration should not set loadFunction when is undefined', () => {
    const dataSourceLoadService = TestBed.inject(DataSourceLoadService);

    spyOn(dataSourceLoadService, 'getLoadFunction').and.returnValue(undefined);

    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of('123');

    const service: CustomItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
    const result: any = service.getDataSourceConfiguration(null);

    expect(result).toBeDefined();

    result.load().done((result: any) => expect(result).toBeUndefined());
  });

  it('getDataSourceConfiguration should set the filter with estimateId and catalog', () => {
    const dataSourceLoadService = TestBed.inject(DataSourceLoadService);

    spyOn(dataSourceLoadService, 'getLoadFunction').and.returnValue(() => {
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
        deferred.resolve(value)
      );

      return deferred.promise();
    });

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
    const dataSourceLoadService = TestBed.inject(DataSourceLoadService);

    spyOn(dataSourceLoadService, 'getLoadFunction').and.returnValue(() => {
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'test item' }])).then((value) =>
        deferred.resolve(value)
      );

      return deferred.promise();
    });

    const service: CustomItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
    const result = service.getDataSourceConfiguration(null);

    expect(result).toBeDefined();
  });

  it('should notify with an update failed message for update request failure', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const toastService = TestBed.inject(MepToastService);
    const config = TestBed.inject(CustomItemsConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

    spyOn(toastService, 'error');
    translocoService.translate = jasmine
      .createSpy('translate')
      .withArgs('takeoffCustomItemsFeature.changeNotSavedMessage')
      .and.returnValue('changeNotSavedMessage');

    const getMockStore = (options: any) => {
      const store = new CustomStore(options);
      return store;
    };

    let configuredOptions: AspNetData.Options;
    spyOn(AspNetData, 'createStore').and.callFake((options) => {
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
    const config = TestBed.inject(CustomItemsConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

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

    const service: CustomItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
    service.getDataSourceConfiguration(null);

    // Act
    configuredOptions.onBeforeSend('load', {});
    configuredOptions.errorHandler(<any>{ message: 'load error' });

    expect(toastService.error).toHaveBeenCalledWith('load error');
  });
});
