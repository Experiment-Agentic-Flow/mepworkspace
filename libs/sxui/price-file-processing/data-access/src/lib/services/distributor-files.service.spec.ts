import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Paginated } from 'libs/shared/content/distributor/management/model/src/lib/paginated.model';
import { DistributorFilesService } from './distributor-files.service';
import { MetricsResponseModel } from '@hcworkspace/sxui/price-file-processing/model';
import { DISTRIBUTOR_FILE_BASE_URI } from '@hcworkspace/sxui/manage-contractors/tokens';

describe('DistributorFilesTsService', () => {
  let service: DistributorFilesService;
  let httpTestingController: HttpTestingController;
  let mockMetrics: Paginated<MetricsResponseModel>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DistributorFilesService,
        { provide: DISTRIBUTOR_FILE_BASE_URI, useFactory: () => 'http://distributor-file' },
      ],
    });
    service = TestBed.inject(DistributorFilesService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getMetrics', () => {
    mockMetrics = {
      items: [
        {
          fileName: 'fileName',
          priceFileId: 'priceFileId',
          priceColumnName: 'priceColumnName',
          distributorId: 'distributorId',
          dateProcessed: '2025-01-04T02:11:02Z',
          status: 'Completed',
          totalErrors: 68,
          totalItems: 100,
          percentageErrors: 169,
          hasPriceAlerts: false,
          id: 'id',
        },
      ],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 100,
    } as Paginated<MetricsResponseModel>;

    it('should get metrics columns', () => {
      const payload = { pageNumber: 1, pageSize: 100 };
      const distributorFilesURI = TestBed.inject(DISTRIBUTOR_FILE_BASE_URI);

      let expectedUrl = `${distributorFilesURI}/v1/pricefiles/metrics?PageNumber=${payload.pageNumber}&PageSize=${payload.pageSize}`;

      const results = [];

      service.getMetrics(payload.pageNumber, payload.pageSize).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(expectedUrl);
      request.flush(mockMetrics);

      expect(results[0]).toEqual(mockMetrics);
      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(expectedUrl);
    });
  });
});
