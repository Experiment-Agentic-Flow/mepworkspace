import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Paginated } from 'libs/shared/content/distributor/management/model/src/lib/paginated.model';
import { HttpResponse } from '@angular/common/http';
import { DistributorFilesService } from './distributor-files.service';
import { DISTRIBUTOR_FILE_BASE_URI } from '@hcworkspace/sxui/manage-contractors/tokens';

describe('DistributorFilesTsService', () => {
  let service: DistributorFilesService;
  let httpTestingController: HttpTestingController;
  let mockPriceColumns: Paginated<string>;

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

    mockPriceColumns = {
      items: ['100', '200'],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 100,
    } as Paginated<string>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getPriceColumns', () => {
    it('should get price columns', () => {
      const payload = { pageNumber: 1, pageSize: 100 };
      const distributorFilesURI = TestBed.inject(DISTRIBUTOR_FILE_BASE_URI);

      let expectedUrl = `${distributorFilesURI}/v1/pricefiles/pricecolumns?PageNumber=${payload.pageNumber}&PageSize=${payload.pageSize}`;
      const mockHttpResponse = new HttpResponse({
        status: 200,
        body: mockPriceColumns,
        url: `${distributorFilesURI}/v1/pricefiles/pricecolumns?PageNumber=1&PageSize=100`,
      });

      const results = [];

      service.getPriceColumns(payload.pageNumber, payload.pageSize).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(expectedUrl);
      request.flush(mockPriceColumns);

      expect(results[0]).toEqual(mockHttpResponse);
      expect(request.request.method).toEqual('GET');
      expect(request.request.url).toEqual(expectedUrl);
    });
  });
});
