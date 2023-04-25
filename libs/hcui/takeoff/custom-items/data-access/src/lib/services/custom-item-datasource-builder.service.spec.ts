// import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
// import { TestBed } from '@angular/core/testing';
// import { TakeoffCustomItemsFacade } from '../+state/custom-items.facade';
// import { DataSourceLoadService } from './data-source-load.service';
// import { FilterOptions } from '../models/filter-options';
// import * as $ from 'jquery';
// import { RequestOptions } from '../models/request-options';
// import * as AspNetData from 'devextreme-aspnet-data-nojquery';
// import CustomStore from 'devextreme/data/custom_store';
// import { TranslocoTestingModule } from '@ngneat/transloco';
// import { MockService } from 'ng-mocks';
// import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
// import { provideMockStore } from '@ngrx/store/testing';
// import { StateService } from '../application-services/state.service';
// import { CustomItemsConfig } from '../config/custom-items.config';
// import { CustomItemDataSourceBuilderService } from './custom-item-datasource-builder.service';
// import { of } from 'rxjs';

// describe('EstimateLineItemService', () => {
//   const accessTokenValue = 'accessToken';

//   beforeEach(() => {
//     const configStub = {};

//     const takeoffCustomItemsFacadeStub = MockService(TakeoffCustomItemsFacade);

//     const stateServiceStub = MockService(StateService, {
//       accessToken$: of(accessTokenValue),
//     });

//     const dataSourceLoadServiceStub: DataSourceLoadService = <any>{
//       getLoadFunction() {},
//     };

//     TestBed.configureTestingModule({
//       imports: [HttpClientTestingModule, TranslocoTestingModule],
//       providers: [
//         CustomItemDataSourceBuilderService,
//         { provide: CustomItemsConfig, useFactory: () => configStub },
//         { provide: TakeoffCustomItemsFacade, useFactory: () => takeoffCustomItemsFacadeStub },
//         { provide: DataSourceLoadService, useFactory: () => dataSourceLoadServiceStub },
//         { provide: ToastService, useFactory: () => MockService(ToastService) },
//         { provide: StateService, useFactory: () => stateServiceStub },
//         provideMockStore(),
//       ],
//     });
//   });

//   it('should be created', () => {
//     const service: CustomItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
//     expect(service).toBeTruthy();
//   });

//   it('should validate that an estimate id has been specified', () => {
//     const estimateLineItemSummaryService = TestBed.inject(CustomItemDataSourceBuilderService);
//     const getStore = (options: any) => {
//       const store = new CustomStore(options);
//       const deferred = $.Deferred();
//       const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
//         deferred.resolve(value)
//       );
//       store.load = (): any => {
//         return deferred.promise();
//       };
//       return store;
//     };
//     const options: AspNetData.Options = {
//       key: 'id',
//       onBeforeSend: (method: any, options: any) => {},
//       loadUrl: `summaryURI`,
//       errorHandler: (error) => {},
//     };

//     spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));
//     const requestOptions: RequestOptions = {
//       filterOptions: <FilterOptions>{
//         catalog: 'Custom',
//         estimateId: '',
//       },
//     };
//     expect(() => estimateLineItemSummaryService.getDataSourceConfiguration(null, requestOptions)).toThrow();
//   });

//   it('getDataSourceConfiguration should check the value of the data source', () => {
//     const dataSourceLoadService = TestBed.inject(DataSourceLoadService);

//     spyOn(dataSourceLoadService, 'getLoadFunction').and.returnValue(() => {
//       const deferred = $.Deferred();
//       const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) => deferred.resolve(value)
//       );

//       return deferred.promise();
//     });

//     const requestOptions: RequestOptions = {
//       filterOptions: <FilterOptions>{
//         catalog: 'Custom',
//         estimateId: 'testEstimateId',
//       },
//     };

//     const service: CustomItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
//     const result: any = service.getDataSourceConfiguration(null, requestOptions);

//     expect(result).toBeDefined();
//     expect(result.key()).toEqual('id');
//     result.load().done((result: { id: any }[]) => expect(result[0].id).toEqual(123));
//   });

//   it('should append token on header before making request', () => {
//     const getStore = (options: any) => {
//       const store = new CustomStore(options);
//       const deferred = $.Deferred();
//       const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
//         deferred.resolve(value)
//       );
//       store.load = (): any => {
//         return deferred.promise();
//       };

//       return store;
//     };

//     const options: AspNetData.Options = {
//       key: 'id',
//       onBeforeSend: (method: any, options: any) => {},
//       loadUrl: `estimateLineItemUri`,
//       errorHandler: (error) => {},
//     };

//     const estimateLineItemService = TestBed.inject(CustomItemDataSourceBuilderService);

//     const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));
//     const requestoptions: RequestOptions = {
//       filterOptions: <FilterOptions>{
//         catalog: 'Custom',
//         estimateId: '123',
//       },
//     };
//     estimateLineItemService.getDataSourceConfiguration(null, requestoptions);
//     const beforeSendOptions = { headers: <any>{} };
//     createStoreSpy.calls.first().args[0].onBeforeSend(undefined, beforeSendOptions);

//     expect(beforeSendOptions.headers.Authorization).toEqual(`Bearer ${accessTokenValue}`);
//   });

//   it('getDataSourceConfiguration should not set loadFunction when is undefined', () => {
//     const dataSourceLoadService = TestBed.inject(DataSourceLoadService);

//     spyOn(dataSourceLoadService, 'getLoadFunction').and.returnValue(undefined);

//     const requestOptions: RequestOptions = {
//       filterOptions: <FilterOptions>{
//         catalog: 'Custom',
//         estimateId: '123',
//       },
//     };

//     const service: CustomItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
//     const result: any = service.getDataSourceConfiguration(null, requestOptions);

//     expect(result).toBeDefined();

//     result.load().done((result: any) => expect(result).toBeUndefined());
//   });

//   it('getDataSourceConfiguration should set the filter with estimateId and catalog', () => {
//     const dataSourceLoadService = TestBed.inject(DataSourceLoadService);

//     spyOn(dataSourceLoadService, 'getLoadFunction').and.returnValue(() => {
//       const deferred = $.Deferred();
//       const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
//         deferred.resolve(value)
//       );

//       return deferred.promise();
//     });

//     const requestOptions: RequestOptions = {
//       filterOptions: <FilterOptions>{
//         catalog: 'Custom',
//         estimateId: 'testEstimateId',
//       },
//     };

//     const expectedFilterOptions = [
//       ['estimateId', '=', requestOptions.filterOptions.estimateId],
//       ['catalog', '=', 'Custom'],
//     ];

//     const service: CustomItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
//     const result = service.getDataSourceConfiguration(null, requestOptions);

//     expect(result).toBeDefined();
//     expect(result.filter()).toEqual(expectedFilterOptions);
//   });

//   it('getDataSourceConfiguration should set the filter only with estimateId when catalog is undefined', () => {
//     const dataSourceLoadService = TestBed.inject(DataSourceLoadService);

//     spyOn(dataSourceLoadService, 'getLoadFunction').and.returnValue(() => {
//       const deferred = $.Deferred();
//       const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
//         deferred.resolve(value)
//       );

//       return deferred.promise();
//     });

//     const requestOptions: RequestOptions = {
//       filterOptions: <FilterOptions>{
//         catalog: undefined,
//         estimateId: 'testEstimateId',
//       },
//     };

//     const expectedFilterOptions = [['estimateId', '=', requestOptions.filterOptions.estimateId]];

//     const service: CustomItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
//     const result = service.getDataSourceConfiguration(null, requestOptions);

//     expect(result).toBeDefined();
//     expect(result.filter()).toEqual(expectedFilterOptions);
//   });

//   it('getDataSourceConfiguration should set DataSource when requestOptions is defined', () => {
//     const dataSourceLoadService = TestBed.inject(DataSourceLoadService);

//     spyOn(dataSourceLoadService, 'getLoadFunction').and.returnValue(() => {
//       const deferred = $.Deferred();
//       const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'test item' }])).then((value) =>
//         deferred.resolve(value)
//       );

//       return deferred.promise();
//     });

//     const requestOptions: RequestOptions = {
//       filterOptions: <FilterOptions>{
//         catalog: 'Custom',
//         estimateId: '5558-9666',
//       },
//       distinctBy: 'ItemId',
//     };

//     const service: CustomItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
//     const result = service.getDataSourceConfiguration(null, requestOptions);

//     expect(result).toBeDefined();
//   });
// });
