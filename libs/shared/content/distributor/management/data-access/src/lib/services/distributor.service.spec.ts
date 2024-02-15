import { TestBed, getTestBed } from "@angular/core/testing";
import { DistributorConfig } from "../config/distributor.config";
import { HttpClientTestingModule, HttpTestingController } from "@angular/common/http/testing";
import { DistributorService } from "./distributor.service";
import { Paginated, SearchedDistributor } from "@hcworkspace/shared/content/distributor/management/model";

describe('DistributorService', () => {
  let injector: TestBed;
  const config: DistributorConfig = <any>{};
  const uri = 'http://distributorUri';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DistributorService,
        { provide: DistributorConfig, useFactory: () => config }
      ]
    });

    config.distributorURI = uri;
    injector = getTestBed();
  });

  it('should be created', () => {
    const distributorService = TestBed.inject(DistributorService);
    expect(distributorService).toBeTruthy();
  });

  describe('Search Distributors', () => {
    const searchUri = uri + '/v1/distributors/locations?CountryCode=US&PostalCode=12345&Distance=5&IndustryTypes=E&PageNumber=1&PageSize=100';

    it('should search for and return an observable list of distributors', () => {
      const dummyDistributors: Paginated<SearchedDistributor> = <any>{
        items: [
          {
            distributorId: '1',
            name: 'Distributor one',
          },
          {
            distributorId: '2',
            name: 'Distributor two',
          },
        ],
      };

      const distributorService: DistributorService = TestBed.inject(DistributorService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emits = {} as any;
      distributorService.searchDistributors('US', '12345', 5, ['E'], 1, 100).subscribe((data) => {
        emits = data;
      });

      const req = httpTestingController.expectOne(searchUri);
      req.flush(dummyDistributors);
      expect(emits.items.length).toBe(2);
      expect(emits).toEqual(dummyDistributors);
      httpTestingController.verify();
    });

    it('should be a GET call to search distributors uri', () => {
      const distributorService: DistributorService = TestBed.inject(DistributorService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      distributorService.searchDistributors('US', '12345', 5, ['E'], 1, 100).subscribe();

      const req = httpTestingController.expectOne(searchUri);
      expect(req.request.method).toEqual('GET');

      httpTestingController.verify();
    });

    it('should receive an error on searching distributors', () => {
      const distributorService: DistributorService = TestBed.inject(DistributorService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const errors = [];
      distributorService.searchDistributors('US', '12345', 5, ['E'], 1, 100).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const req = httpTestingController.expectOne(searchUri);
      const message = 'Server Error';
      const code = 401;
      req.flush(null, { status: code, statusText: message });

      expect(req.request.method).toEqual('GET');
      expect(req.request.url).toEqual(searchUri);
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
      httpTestingController.verify();
    });
  });
});
