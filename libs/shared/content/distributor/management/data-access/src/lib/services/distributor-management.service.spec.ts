import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { fakeAsync, getTestBed, TestBed, tick } from '@angular/core/testing';
import { of } from 'rxjs';

import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

import {
  Distributor,
  MyDistributor,
  Paginated,
  SearchedDistributor,
} from '@hcworkspace/shared/content/distributor/management/model';
import { DistributorManagementConfig } from '../config/distributor-management.config';
import { DistributorManagementService } from './distributor-management.service';

describe('DistributorManagementService', () => {
  let injector: TestBed;
  const config: DistributorManagementConfig = <any>{};
  const uri = 'http://distributorsUri';

  beforeEach(() => {
    const customerFacade = { customer$: of({ accountId: '1' }) };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DistributorManagementService,
        { provide: DistributorManagementConfig, useFactory: () => config },
        { provide: CustomerFacade, useFactory: () => customerFacade },
      ],
    });
    config.distributorManagementURI = uri;
    injector = getTestBed();
  });

  it('should be created', () => {
    const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
    expect(distributorManagementService).toBeTruthy();
  });

  describe('Get MyDistributors', () => {
    it('should return an observable list of distributors', () => {
      const dummyDistributors: Paginated<MyDistributor> = <any>{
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

      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emits = [];
      distributorManagementService.getMyDistributors().subscribe((data) => {
        emits = data;
      });

      const req = httpTestingController.expectOne(uri + '/v3/relationships?PageNumber=1&PageSize=100');
      req.flush(dummyDistributors);
      expect(emits.length).toBe(2);
      expect(emits).toEqual(dummyDistributors.items);
      httpTestingController.verify();
    });

    it('should provide an empty list of distributors when the response is 204 and has no response payload', () => {
      const dummyDistributors: Paginated<MyDistributor> = <any>{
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

      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emits = [];
      distributorManagementService.getMyDistributors().subscribe((data) => {
        emits = data;
      });

      const req = httpTestingController.expectOne(uri + '/v3/relationships?PageNumber=1&PageSize=100');
      req.flush(null);
      expect(emits).toEqual([]);
      httpTestingController.verify();
    });

    it('should be a GET call to get distributors uri', () => {
      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      distributorManagementService.getMyDistributors().subscribe();

      const req = httpTestingController.expectOne(uri + '/v3/relationships?PageNumber=1&PageSize=100');
      expect(req.request.method).toEqual('GET');

      httpTestingController.verify();
    });

    it('should receive an error on getting MyDistributors', () => {
      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const errors = [];
      distributorManagementService.getMyDistributors().subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const req = httpTestingController.expectOne(uri + '/v3/relationships?PageNumber=1&PageSize=100');
      const message = 'Server Error';
      const code = 401;
      req.flush(null, { status: code, statusText: message });

      expect(req.request.method).toEqual('GET');
      expect(req.request.url).toEqual(uri + '/v3/relationships?PageNumber=1&PageSize=100');
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
      httpTestingController.verify();
    });

    it('should retry the request ONCE when a timeout occurs on getting MyDistributors', fakeAsync(() => {
      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const errors = [];
      distributorManagementService.getMyDistributors().subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      tick(15001); // First request timeout
      let requests = httpTestingController.match(uri + '/v3/relationships?PageNumber=1&PageSize=100');
      expect(requests[0].cancelled).toBeTruthy();
      expect(requests[1]).toBeDefined();

      tick(15001); // Second request timeout
      requests = httpTestingController.match(uri + '/v3/relationships?PageNumber=1&PageSize=100');
      expect(requests.length).toEqual(0);
      expect(errors.length).toEqual(1);
    }));
  });

  describe('Get Distributors', () => {
    it('should return paginated distributors, using custom pageNumber and pageSize', () => {
      const pageNumber = 2;
      const pageSize = 10;
      const dummyDistributors: Paginated<MyDistributor> = <any>{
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
        pageNumber: pageNumber,
        pageSize: pageSize
      };

      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emits = [];
      distributorManagementService.getDistributors(pageNumber, pageSize).subscribe((data) => {
        emits = data.items;
      });

      const req = httpTestingController.expectOne(uri + `/v3/relationships?pageNumber=${pageNumber}&pageSize=${pageSize}`);
      req.flush(dummyDistributors);
      expect(emits.length).toBe(2);
      expect(emits).toEqual(dummyDistributors.items);
      httpTestingController.verify();
    });

    it('should return paginated distributors, using default pageNumber and pageSize', () => {
      const dummyDistributors: Paginated<MyDistributor> = <any>{
        items: [
          {
            distributorId: '1',
            name: 'Distributor one',
          },
          {
            distributorId: '2',
            name: 'Distributor two',
          },
        ]
      };

      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emits = [];
      distributorManagementService.getDistributors().subscribe((data) => {
        emits = data.items;
      });

      const req = httpTestingController.expectOne(uri + '/v3/relationships?pageNumber=1&pageSize=100');
      req.flush(dummyDistributors);
      expect(emits.length).toBe(2);
      expect(emits).toEqual(dummyDistributors.items);
      httpTestingController.verify();
    });
  })

  describe('Search Distributors', () => {
    const searchUri = uri + '/v3/locations?CountryCode=US&PostalCode=12345&Distance=5&IndustryTypes=E&PageNumber=1&PageSize=100';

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

      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emits = {} as any;
      distributorManagementService.searchDistributors('US', '12345', 5, ['E'], 1, 100).subscribe((data) => {
        emits = data;
      });

      const req = httpTestingController.expectOne(searchUri);
      req.flush(dummyDistributors);
      expect(emits.items.length).toBe(2);
      expect(emits).toEqual(dummyDistributors);
      httpTestingController.verify();
    });

    it('should be a GET call to search distributors uri', () => {
      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      distributorManagementService.searchDistributors('US', '12345', 5, ['E'], 1, 100).subscribe();

      const req = httpTestingController.expectOne(searchUri);
      expect(req.request.method).toEqual('GET');

      httpTestingController.verify();
    });

    it('should receive an error on searching distributors', () => {
      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const errors = [];
      distributorManagementService.searchDistributors('US', '12345', 5, ['E'], 1, 100).subscribe({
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

  describe('Delete MyDistributor', () => {
    it('should delete distributor', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController = TestBed.inject(HttpTestingController);

      let emit;
      distributorManagementService.deleteDistributor('1').subscribe(
        (result) => {
          emit = result;
        },
        () => {}
      );

      const req = httpTestingController.expectOne(`${uri}/v3/relationships/1`);
      req.flush({});

      httpTestingController.verify();
      expect(emit).toEqual({});
      expect(req.request.method).toEqual('DELETE');
    });
  });

  describe('Submit Connection Request', () => {
    const submitConnectionUri = uri + '/v3/relationships';
    const dummyDistributor: Distributor = <any>{
      distributorId: '1',
      name: 'Distributor one',
    };

    it('should submit connection request return the distributor submitted', () => {
      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emits = [];
      distributorManagementService.submitConnectionRequest(dummyDistributor.distributorId).subscribe((data) => {
        emits.push(data);
      });

      const req = httpTestingController.expectOne(submitConnectionUri);
      req.flush(dummyDistributor);
      expect(emits.length).toBe(1);
      expect(emits[0]).toEqual(dummyDistributor);
      httpTestingController.verify();
    });

    it('should be a POST call to submit connection uri', () => {
      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      distributorManagementService.submitConnectionRequest(dummyDistributor.distributorId).subscribe();

      const req = httpTestingController.expectOne(submitConnectionUri);
      expect(req.request.method).toEqual('POST');

      httpTestingController.verify();
    });

    it('should receive an error on submitting connection uri', () => {
      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const errors = [];
      distributorManagementService.submitConnectionRequest(dummyDistributor.distributorId).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const req = httpTestingController.expectOne(submitConnectionUri);
      const message = 'Server Error';
      const code = 401;
      req.flush(null, { status: code, statusText: message });

      expect(req.request.method).toEqual('POST');
      expect(req.request.url).toEqual(submitConnectionUri);
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
      httpTestingController.verify();
    });
  });
});
