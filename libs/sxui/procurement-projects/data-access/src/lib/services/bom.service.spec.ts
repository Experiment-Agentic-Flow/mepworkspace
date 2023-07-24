import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { BomConfig } from '../config/bomConfig';
import { BomService } from './bom.service';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import * as $ from 'jquery';
import { loadBomLinesSuccess } from '../+state/projects.actions';
import CustomStore from 'devextreme/data/custom_store';
import { JobContentsConfig } from '../config/job-contents.config';
import { JobContentsSource } from '@hcworkspace/sxui/procurement-projects/model';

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
    loadUrl: 'contentProcurementLoadURI',
    updateUrl: 'contentProcurementUploadURI',
    errorHandler: (error) => {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        BomService,
        { provide: BomConfig, useValue: {} },
        { provide: JobContentsConfig, useValue: {}},
        { provide: LogsFacade, useValue: logsFacadeStub },
        provideMockStore(),
      ],
    });
  });

  it('should be created', () => {
    const service: BomService = TestBed.inject(BomService);
    expect(service).toBeTruthy();
  });

  it('should get boms', () => {
    const service: BomService = TestBed.inject(BomService);
    const configStub: BomConfig = TestBed.inject(BomConfig);
    configStub.contentProcurementManagerURI = 'http://contentprocurementmanager';

    service.getBoms('id').subscribe();

    const httpTestingController = TestBed.inject(HttpTestingController);
    const req = httpTestingController.expectOne('http://contentprocurementmanager/bom/id');
    expect(req.request.method).toEqual('GET');
  });

  it('should get bom', () => {
    const service: BomService = TestBed.inject(BomService);
    const configStub: BomConfig = TestBed.inject(BomConfig);
    configStub.contentProcurementManagerURI = 'http://contentprocurementmanager';

    service.getBom('id').subscribe();

    const httpTestingController = TestBed.inject(HttpTestingController);
    const req = httpTestingController.expectOne('http://contentprocurementmanager/v2/boms/id');
    expect(req.request.method).toEqual('GET');
  });

  it('should get boms count', () => {
    const service: BomService = TestBed.inject(BomService);
    const configStub: BomConfig = TestBed.inject(BomConfig);
    configStub.contentProcurementManagerURI = 'http://contentprocurementmanager';

    service.getBomsCount('id').subscribe();

    const httpTestingController = TestBed.inject(HttpTestingController);
    const req = httpTestingController.expectOne('http://contentprocurementmanager/bom/count/id');
    expect(req.request.method).toEqual('GET');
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

    it('should be configured to load bom lines for the specified bom', () => {
      const config: BomConfig = TestBed.inject(BomConfig);
      config.contentProcurementManagerURI = 'http://contentprocurement';

      const bomService = TestBed.inject(BomService);

      const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      const datasourceConfig = bomService.getDataSourceConfiguration({ bomId: '1', authorizationToken: 'token' });

      expect(createStoreSpy.calls.first().args[0].loadUrl).toEqual('http://contentprocurement/bomlines/1');

      expect(datasourceConfig.dataSource.filter()).toEqual(['bomId', '=', '1']);
    });

    it('should be configured to update bom lines for the specified bom', () => {
      const config: BomConfig = TestBed.inject(BomConfig);
      config.contentProcurementManagerURI = 'http://contentprocurement';

      const bomService = TestBed.inject(BomService);

      const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      bomService.getDataSourceConfiguration({ bomId: '1', authorizationToken: 'token' });

      expect(createStoreSpy.calls.first().args[0].updateUrl).toEqual('http://contentprocurement/bomlines');
    });

    it('should be configured to dispatch an action to flag that the bom lines grid has loaded', async () => {
      const env: BomConfig = TestBed.inject(BomConfig);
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

      expect(store.dispatch).toHaveBeenCalledWith(loadBomLinesSuccess());
    });
  });

  describe('onBeforeSend', () => {
    it('should amend token on header before making request', () => {
      const config: BomConfig = TestBed.inject(BomConfig);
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

  it('should handle request error', () => {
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

  describe('file Upload', () => {
    it('should call endpoint to get bom upload url', () => {
      const config: JobContentsConfig = TestBed.inject(JobContentsConfig);
      config.jobContentURI = 'https://cloud.dev.api.trimblecloud.com/estimation-mep/supplychain/v1';

      const bomService = TestBed.inject(BomService);

      bomService.getBomFileUploadUri('Accubid', JobContentsSource.Estimation).subscribe();

      const httpTestingController = TestBed.inject(HttpTestingController);
      const req = httpTestingController.expectOne('https://cloud.dev.api.trimblecloud.com/estimation-mep/supplychain/v1/UploadRequest?application-name=Accubid');
      expect(req.request.method).toEqual('GET');
    });

    ['file.csv','file.xls','file.xlsx', 'file.txt', 'file.json'].forEach((testCase) => {
      it('should call endpoint to upload bom', () => {

        const bomService = TestBed.inject(BomService);
  
        bomService.uploadBomFile('url', { 
          applicationName: '', 
          userId: '', 
          sourceId: '', 
          customerId: '', 
          fileName: '', 
          batchStatus: '', 
          uploadedUtc: '', 
          contentType:'',
          costCode: '' }, new File([], testCase)).subscribe();
  
        const httpTestingController = TestBed.inject(HttpTestingController);
        const req = httpTestingController.expectOne('url');
        expect(req.request.method).toEqual('PUT');
      });
    });
  });

  describe('create bom definition', () => {
    it('should call endpoint to create bom definition', () => {
      const config: BomConfig = TestBed.inject(BomConfig);
      config.contentProcurementManagerURI = 'http://contentprocurementmanager';

      const bomService = TestBed.inject(BomService);

      bomService.createBomDefinition({createdByName: '', sourceId: '', applicationName: '', projectId: '', description: '', name: '', costCode: ''}).subscribe();

      const httpTestingController = TestBed.inject(HttpTestingController);
      const req = httpTestingController.expectOne('http://contentprocurementmanager/v2/bomdefinitions');
      expect(req.request.method).toEqual('POST');
    });
  });
});
