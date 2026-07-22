import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { BomService } from './bom.service';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import $ from 'jquery';
import CustomStore from 'devextreme/data/custom_store';
import { JobContentsConfig } from '../config/job-contents.config';
import {
  AddNewBomModel,
  BomLineResponse,
  CrossReference,
  JobContentsSource,
  OrderLineModel,
  Pricing,
  Product,
  Supplier,
  WorkBreakDown,
  UpdateBomLineRequest,
  BomLineInterface,
  Paginated,
  BatchResponse,
} from '@hcworkspace/sxui/procurement-projects/model';
import { PROCUREMENT_MANAGER_BASE_URI } from '@hcworkspace/shared/content/distributor/management/tokens';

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

  const options: AspNetData.Options = {
    key: 'id',
    onBeforeSend: (method: any, options: any) => {},
    loadUrl: 'contentProcurementLoadURI',
    updateUrl: 'contentProcurementUploadURI',
    errorHandler: (error) => {},
  };

  const mockBomLine = {
    id: 'id',
    catalog: 'catalog-1',
    bomId: 'bomId',
    lastUpdatedDate: new Date(),
    orderLines: [
      {
        id: 'orderLine-id',
        isDeleted: false,
        orderId: 'order-id',
        quantity: 1,
      } as OrderLineModel,
    ] as OrderLineModel[],
    pricing: {
      uomQuantity: 1,
      sourcePrice: 10,
      supplierPrice: 1000,
      unitPrice: 1000,
    } as Pricing,
    product: {
      description: 'description',
      manufacturerName: 'manufacturer-name',
      type: 'type',
      size: 'size',
    } as Product,
    quantity: 20,
    references: [
      {
        source: 'source',
        identifier: 'identifier',
      } as CrossReference,
    ] as CrossReference[],
    supplier: {
      id: 'supplier-id',
      name: 'supplier-name',
      accountNumber: 'account-number',
    } as Supplier,
    workBreakdown: {
      phase: 'phase',
      costCode: 'costCode',
    } as WorkBreakDown,
  } as BomLineResponse;

  const mockBomLines = {
    itemCount: 2,
    items: [mockBomLine] as BomLineResponse[],
    pageNumber: 1,
    pageSize: 1,
    totalItems: 1,
    totalPages: 1,
  } as Paginated<BomLineResponse>;

  const mockBomLinesBatch = {
    requestCount: 1,
    missingCount: 0,
    itemCount: 1,
    items: [
      {
        identifier: mockBomLine.id,
        item: mockBomLine,
      },
    ],
  } as BatchResponse<BomLineResponse>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        BomService,
        { provide: PROCUREMENT_MANAGER_BASE_URI, useValue: '' },
        { provide: JobContentsConfig, useValue: {} },
        provideMockStore(),
      ],
    });
  });

  it('should be created', () => {
    const service: BomService = TestBed.inject(BomService);
    expect(service).toBeTruthy();
  });

  ['', null, undefined].forEach((projectId) => {
    it('should get boms', () => {
      TestBed.overrideProvider(PROCUREMENT_MANAGER_BASE_URI, { useValue: 'http://contentprocurementmanager' });
      const service: BomService = TestBed.inject(BomService);

      service.getBoms(projectId, 1, 20).subscribe();

      const httpTestingController = TestBed.inject(HttpTestingController);
      const req = httpTestingController.expectOne('http://contentprocurementmanager/v2/boms?PageNumber=1&PageSize=20');
      expect(req.request.method).toEqual('GET');
    });
  });

  it('should get boms by projectId', () => {
    TestBed.overrideProvider(PROCUREMENT_MANAGER_BASE_URI, { useValue: 'http://contentprocurementmanager' });
    const service: BomService = TestBed.inject(BomService);

    service.getBoms('id', 1, 100).subscribe();

    const httpTestingController = TestBed.inject(HttpTestingController);
    const req = httpTestingController.expectOne(
      'http://contentprocurementmanager/v2/boms?PageNumber=1&PageSize=100&ProjectId=id'
    );
    expect(req.request.method).toEqual('GET');
  });

  it('should get bom', () => {
    TestBed.overrideProvider(PROCUREMENT_MANAGER_BASE_URI, { useValue: 'http://contentprocurementmanager' });
    const service: BomService = TestBed.inject(BomService);
    service.getBom('id').subscribe();

    const httpTestingController = TestBed.inject(HttpTestingController);
    const req = httpTestingController.expectOne('http://contentprocurementmanager/v2/boms/id');
    expect(req.request.method).toEqual('GET');
  });

  describe('file Upload', () => {
    it('should call jobContent endpoint to get bom upload url', () => {
      const config: JobContentsConfig = TestBed.inject(JobContentsConfig);
      config.jobContentURI = 'https://cloud.dev.api.trimblecloud.com/estimation-mep/supplychain/v1';

      const bomService = TestBed.inject(BomService);

      bomService.getBomFileUploadUri('Accubid', JobContentsSource.Estimation).subscribe();

      const httpTestingController = TestBed.inject(HttpTestingController);
      const req = httpTestingController.expectOne(
        'https://cloud.dev.api.trimblecloud.com/estimation-mep/supplychain/v1/UploadRequest?application-name=Accubid'
      );
      expect(req.request.method).toEqual('GET');
    });

    it('should call modelItem endpoint to get bom upload url', () => {
      const config: JobContentsConfig = TestBed.inject(JobContentsConfig);
      config.modelItemURI = 'https://cloud.dev.api.trimblecloud.com/estimation-mep/supplychain/v1';

      const bomService = TestBed.inject(BomService);

      bomService.getBomFileUploadUri('Model', JobContentsSource.ModelItem).subscribe();

      const httpTestingController = TestBed.inject(HttpTestingController);
      const req = httpTestingController.expectOne(
        'https://cloud.dev.api.trimblecloud.com/estimation-mep/supplychain/v1/UploadRequest?application-name=Model'
      );
      expect(req.request.method).toEqual('GET');
    });

    ['file.csv', 'file.xls', 'file.xlsx', 'file.txt', 'file.json'].forEach((testCase) => {
      it('should call endpoint to upload bom', () => {
        const bomService = TestBed.inject(BomService);

        bomService
          .uploadBomFile(
            'url',
            {
              applicationName: '',
              userId: '',
              sourceId: '',
              customerId: '',
              fileName: '',
              batchStatus: '',
              uploadedUtc: '',
              contentType: '',
              costCode: '',
            },
            new File([], testCase)
          )
          .subscribe();

        const httpTestingController = TestBed.inject(HttpTestingController);
        const req = httpTestingController.expectOne('url');
        expect(req.request.method).toEqual('PUT');
      });
    });
  });

  describe('create bom definition', () => {
    it('should call endpoint to create bom definition', () => {
      TestBed.overrideProvider(PROCUREMENT_MANAGER_BASE_URI, { useValue: 'http://contentprocurementmanager' });

      const bomService = TestBed.inject(BomService);

      bomService
        .createBomDefinition({
          createdByName: '',
          sourceId: '',
          applicationName: '',
          projectId: '',
          description: '',
          name: '',
          costCode: '',
        })
        .subscribe();

      const httpTestingController = TestBed.inject(HttpTestingController);
      const req = httpTestingController.expectOne('http://contentprocurementmanager/v2/bomdefinitions');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('getBomLinesByBomId', () => {
    it('should get bomLines with provided bomId, pageSize and pageNumber', () => {
      TestBed.overrideProvider(PROCUREMENT_MANAGER_BASE_URI, { useValue: 'http://contentprocurementmanager' });

      const httpTestingController = TestBed.inject(HttpTestingController);
      const bomService = TestBed.inject(BomService);

      const results = [];

      bomService.getBomLinesByBomId('bomId', 1, 1).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(
        'http://contentprocurementmanager/v2/bomLines/bomId?PageNumber=1&PageSize=1'
      );
      request.flush(mockBomLines);

      expect(results[0]).toEqual(mockBomLines);
      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual('http://contentprocurementmanager/v2/bomLines/bomId?PageNumber=1&PageSize=1');
    });
  });

  describe('getBomLinesByBomLineIds', () => {
    it('should get bomLines with provided bomLinesIds', () => {
      TestBed.overrideProvider(PROCUREMENT_MANAGER_BASE_URI, { useValue: 'http://contentprocurementmanager' });

      const httpTestingController = TestBed.inject(HttpTestingController);
      const bomService = TestBed.inject(BomService);

      const results = [];

      bomService.getBomLinesByBomLineIds({ bomLineIds: ['id-1', 'id-2'] }).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne('http://contentprocurementmanager/v2/bomLines');
      request.flush(mockBomLines);

      expect(results[0]).toEqual(mockBomLines);
      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual('http://contentprocurementmanager/v2/bomLines');
    });
  });

  describe('updateBomLine', () => {
    it('should update bomLine', () => {
      TestBed.overrideProvider(PROCUREMENT_MANAGER_BASE_URI, { useValue: 'http://contentprocurementmanager' });
      const bomLineId = '1';
      const newCostCode = 'newValue';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(BomService);

      const results = [];
      mockBomLines.items[0].workBreakdown.costCode = newCostCode;

      const operations = [{ op: 'add', path: '/costCode', value: newCostCode }] as UpdateBomLineRequest[];
      subject.updateBomLine(bomLineId, operations).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://contentprocurementmanager/v2/bomLines/${bomLineId}`);
      request.flush(true);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('PATCH');
      expect(request.request.url).toEqual(`http://contentprocurementmanager/v2/bomLines/${bomLineId}`);
    });
  });

  describe('addNewBomLines', () => {
    it('should add new bom lines', () => {
      TestBed.overrideProvider(PROCUREMENT_MANAGER_BASE_URI, { useValue: 'http://contentprocurementmanager' });
      const bomId = '1';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(BomService);
      const mapped = {
        Description: 'itemDescription',
        Catalog: 'Catalog',
        ManufacturerName: 'ManufacturerName',
        PriceQuantity: 123,
        ProductType: 'ProductType',
        Size: 'Size',
        CrossReferences: [
          {
            source: 'Topaz',
            identifier: '123',
          },
          {
            source: 'Topaz',
            identifier: '123',
          },
        ],
      } as BomLineInterface;

      const results = [];

      subject.addNewBomLines([mapped], bomId).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://contentprocurementmanager/v2/bomLines/${bomId}`);
      request.flush(true);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual(`http://contentprocurementmanager/v2/bomLines/${bomId}`);
    });
  });

  describe('addNewBom', () => {
    it('should call endpoint to add new bom', () => {
      TestBed.overrideProvider(PROCUREMENT_MANAGER_BASE_URI, { useValue: 'http://contentprocurementmanager' });

      const bomService = TestBed.inject(BomService);
      const mockedBom: AddNewBomModel = {
        applicationName: 'testNamwe',
        projectId: 'testId',
        name: 'testName',
        description: '',
      };

      bomService.addNewBom(mockedBom).subscribe();

      const httpTestingController = TestBed.inject(HttpTestingController);
      const req = httpTestingController.expectOne('http://contentprocurementmanager/v2/boms');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('deleteBomLine', () => {
    it('should delete bom lines', () => {
      TestBed.overrideProvider(PROCUREMENT_MANAGER_BASE_URI, { useValue: 'http://contentprocurementmanager' });
      const bomLineId = 'bom-line-id-1';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(BomService);

      const results = [];

      subject.deleteBomLine('bom-line-id-1').subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://contentprocurementmanager/v2/bomLines/${bomLineId}`);
      request.flush(true);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('DELETE');
      expect(request.request.url).toEqual(`http://contentprocurementmanager/v2/bomLines/${bomLineId}`);
    });
  });

  describe('deleteBom', () => {
    it('should delete bom', () => {
      TestBed.overrideProvider(PROCUREMENT_MANAGER_BASE_URI, { useValue: 'http://contentprocurementmanager' });
      const bomId = 'bom-line-id-1';

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(BomService);

      const results = [];

      subject.deleteBom(bomId).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://contentprocurementmanager/v2/boms/${bomId}`);
      request.flush(true);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('DELETE');
      expect(request.request.url).toEqual(`http://contentprocurementmanager/v2/boms/${bomId}`);
    });
  });

  describe('batchDeleteBomLines', () => {
    it('should delete bom lines', () => {
      TestBed.overrideProvider(PROCUREMENT_MANAGER_BASE_URI, { useValue: 'http://contentprocurementmanager' });
      const bomLineIds = ['bom-line-id-1', 'bom-line-id-2', 'bom-line-id-3'];

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(BomService);

      const results = [];
      subject.batchDeleteBomLines({ Ids: bomLineIds }).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(`http://contentprocurementmanager/v2/bomLines:batchDelete`);
      request.flush(true);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual(`http://contentprocurementmanager/v2/bomLines:batchDelete`);
    });
  });
});
