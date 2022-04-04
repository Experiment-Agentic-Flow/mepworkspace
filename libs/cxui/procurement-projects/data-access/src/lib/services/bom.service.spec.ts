import { TestBed } from '@angular/core/testing';
import { LogsFacade } from '@hcworkspace/logger';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { BomDataAccessConfig } from '../config/bom.config';
import { BomService } from './bom.service';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import * as $ from 'jquery';
import { loadBomItemsSuccess } from '../+state/projects.actions';
import CustomStore from 'devextreme/data/custom_store';

describe('BomService', () => {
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

  const logsFacadeStub = <any>{
    saveLog() {},
  };

  const options: AspNetData.Options = {
    key: 'id',
    onBeforeSend: (method: any, options: any) => {},
    loadUrl: `contentProcurementURI`,
    errorHandler: (error) => {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        BomService,
        { provide: BomDataAccessConfig, useValue: {} },
        { provide: LogsFacade, useValue: logsFacadeStub },
        provideMockStore(),
      ],
    });
  });

  it('should be created', () => {
    const service: BomService = TestBed.inject(BomService);
    expect(service).toBeTruthy();
  });

  it('should return a mock list of boms when getBomList is called', () => {
    const service: BomService = TestBed.inject(BomService);
    let results = [];
    const resultToReturn = <any>{
      bomName: 'test BOM',
      bomDescription: 'Description of the test BOM',
      sourceType: 'Estimation MEP',
      createDate: new Date(),
      createdBy: 'John',
      lastUpdatedDate: new Date(),
      projectId: null,
    };

    service.getBoms().subscribe((result) => {
      results = result;
    });

    expect(results.length).toEqual(4);
    expect(results[0]).toEqual(resultToReturn);
  });

  describe('getDataSourceConfiguration', () => {
    it('should validate that an authorization token has been specified', () => {
      const bomService = TestBed.inject(BomService);

      spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      expect(() => bomService.getDataSourceConfiguration({ bomId: 'bom-id', authorizationToken: '' })).toThrow();
    });

    it('should validate that a bom id has been specified', () => {
      const bomService = TestBed.inject(BomService);

      spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      expect(() => bomService.getDataSourceConfiguration({ bomId: '', authorizationToken: 'token' })).toThrow();
    });

    it('should setup datasource for the bom items', () => {
      const bomService = TestBed.inject(BomService);

      spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      const result: any = bomService.getDataSourceConfiguration({
        bomId: 'bom-id',
        authorizationToken: 'token',
      });

      expect(result.dataSource.key()).toEqual('id');
      result.dataSource.load().done((result) => expect(result[0].id).toEqual(123));
    });

    it('should be configured to load bom items for the specified bom', () => {
      const config: BomDataAccessConfig = TestBed.inject(BomDataAccessConfig);
      config.contentProcurementManagerURI = 'http://contentprocurement';

      const bomService = TestBed.inject(BomService);

      const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      const datasourceConfig = bomService.getDataSourceConfiguration({ bomId: '1', authorizationToken: 'token' });

      expect(createStoreSpy.calls.first().args[0].loadUrl).toEqual('http://contentprocurement/bom-items/1');

      expect(datasourceConfig.dataSource.filter()).toEqual(['bomId', '=', '1']);
    });

    it('should be configured to dispatch an action to flag that the bom items grid has loaded', async () => {
      const env: BomDataAccessConfig = TestBed.inject(BomDataAccessConfig);
      env.contentProcurementManagerURI = 'http://contentprocurement';

      const store = TestBed.inject(MockStore);
      store.dispatch = jasmine.createSpy('dispatch');

      const bomService = TestBed.inject(BomService);

      spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      const config = bomService.getDataSourceConfiguration({
        bomId: '1',
        authorizationToken: 'token',
      });
      await config.dataSource.load();

      expect(store.dispatch).toHaveBeenCalledWith(loadBomItemsSuccess());
    });
  });

  describe('onBeforeSend', () => {
    it('should amend token on header before making request', () => {
      const config: BomDataAccessConfig = TestBed.inject(BomDataAccessConfig);
      config.contentProcurementManagerURI = 'http://contentprocurement';

      const bomService = TestBed.inject(BomService);

      const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      bomService.getDataSourceConfiguration({
        bomId: 'bom-id',
        authorizationToken: 'token',
      });
      const beforeSendOptions = { headers: <any>{} };
      createStoreSpy.calls.first().args[0].onBeforeSend(undefined, beforeSendOptions);

      expect(beforeSendOptions.headers.Authorization).toEqual('Bearer token');
    });
  });

  it('should handle all request error', () => {
    const bomService = TestBed.inject(BomService);
    const logsFacade = TestBed.inject(LogsFacade);

    const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));
    spyOn(logsFacade, 'saveLog');

    bomService.getDataSourceConfiguration({
      bomId: 'bom-id',
      authorizationToken: 'token',
    });
    createStoreSpy.calls.first().args[0].errorHandler(<any>{ message: 'error' });

    expect(logsFacade.saveLog).toHaveBeenCalledWith('There was an issue with the request: error', 'error');
  });
});
