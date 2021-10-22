import { TestBed, getTestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { of } from 'rxjs';

import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';

import { DistributorManagementConfig } from './config/distributor-management.config';
import { DistributorManagementService } from './distributor-management.service';
import { Distributor } from '@hcworkspace/shared/distributor-management/model';

describe('DistributorManagementService', () => {
  let injector: TestBed;
  const config: DistributorManagementConfig = <any>{};
  const uri = 'http://distributorsUri';
  const resetDbUri = 'commands/resetdb';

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
      const dummyDistributors: Distributor[] = <any>[
        {
          distributorId: '1',
          distributorName: 'Distributor one',
        },
        {
          distributorId: '2',
          distributorName: 'Distributor two',
        },
      ];

      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emits = [];
      distributorManagementService.getMyDistributors().subscribe((data) => {
        emits = data;
      });

      const resetDbreq = httpTestingController.expectOne(resetDbUri);
      expect(resetDbreq.request.method).toEqual('POST');

      const req = httpTestingController.expectOne(uri + '/v3');
      req.flush(dummyDistributors);
      expect(emits.length).toBe(2);
      expect(emits).toEqual(dummyDistributors);
      httpTestingController.verify();
    });

    it('should be a GET call to get distributors uri with "No-Toast-On-Error" in headers', () => {
      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      distributorManagementService.getMyDistributors().subscribe();

      const resetDbreq = httpTestingController.expectOne(resetDbUri);
      expect(resetDbreq.request.method).toEqual('POST');

      const req = httpTestingController.expectOne(uri + '/v3');
      expect(req.request.method).toEqual('GET');
      expect(req.request.headers.get('No-Toast-On-Error')).toEqual('true');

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

      const resetDbreq = httpTestingController.expectOne(resetDbUri);
      expect(resetDbreq.request.method).toEqual('POST');

      const req = httpTestingController.expectOne(uri + '/v3');
      const message = 'Server Error';
      const code = 401;
      req.flush(null, { status: code, statusText: message });

      expect(req.request.method).toEqual('GET');
      expect(req.request.url).toEqual(uri + '/v3');
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
      httpTestingController.verify();
    });
  });

  describe('Search Distributors', () => {
    const searchUri = uri + '/v3?zipCode=12345&distance=5&industry=Electrical';

    it('should search for and return an observable list of distributors', () => {
      const dummyDistributors: Distributor[] = <any>[
        {
          distributorId: '1',
          distributorName: 'Distributor one',
        },
        {
          distributorId: '2',
          distributorName: 'Distributor two',
        },
      ];

      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emits = [];
      distributorManagementService.searchDistributors('12345', '5', 'Electrical').subscribe((data) => {
        emits = data;
      });

      const resetDbreq = httpTestingController.expectOne(resetDbUri);
      expect(resetDbreq.request.method).toEqual('POST');

      const req = httpTestingController.expectOne(searchUri);
      req.flush(dummyDistributors);
      expect(emits.length).toBe(2);
      expect(emits).toEqual(dummyDistributors);
      httpTestingController.verify();
    });

    it('should be a GET call to search distributors uri with "No-Toast-On-Error" in headers', () => {
      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      distributorManagementService.searchDistributors('12345', '5', 'Electrical').subscribe();

      const resetDbreq = httpTestingController.expectOne(resetDbUri);
      expect(resetDbreq.request.method).toEqual('POST');

      const req = httpTestingController.expectOne(searchUri);
      expect(req.request.method).toEqual('GET');
      expect(req.request.headers.get('No-Toast-On-Error')).toEqual('true');

      httpTestingController.verify();
    });

    it('should receive an error on searching distributors', () => {
      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const errors = [];
      distributorManagementService.searchDistributors('12345', '5', 'Electrical').subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const resetDbreq = httpTestingController.expectOne(resetDbUri);
      expect(resetDbreq.request.method).toEqual('POST');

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
      const resetDbreq = httpTestingController.expectOne(resetDbUri);
      expect(resetDbreq.request.method).toEqual('POST');
      const req = httpTestingController.expectOne(`${uri}/v3/1`);
      req.flush({});

      httpTestingController.verify();
      expect(emit).toEqual({});
      expect(req.request.method).toEqual('DELETE');
      expect(req.request.headers.get('No-Toast-On-Error')).toEqual('true');
    });
  });

  describe('Submit Connection Request', () => {
    const submitConnectionUri = uri + '/v3/newConnection';
    const dummyDistributor: Distributor = <any>{
      distributorId: '1',
      distributorName: 'Distributor one',
    };

    it('should submit connection request return the distributor submitted', () => {
      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emits = [];
      distributorManagementService.submitConnectionRequest(dummyDistributor, '123', 'Test').subscribe((data) => {
        emits.push(data);
      });

      const resetDbreq = httpTestingController.expectOne(resetDbUri);
      expect(resetDbreq.request.method).toEqual('POST');

      const req = httpTestingController.expectOne(submitConnectionUri);
      req.flush(dummyDistributor);
      expect(emits.length).toBe(1);
      expect(emits[0]).toEqual(dummyDistributor);
      httpTestingController.verify();
    });

    it('should be a POST call to submit connection uri with "No-Toast-On-Error" in headers', () => {
      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      distributorManagementService.submitConnectionRequest(dummyDistributor, '123', 'Test').subscribe();

      const resetDbreq = httpTestingController.expectOne(resetDbUri);
      expect(resetDbreq.request.method).toEqual('POST');

      const req = httpTestingController.expectOne(submitConnectionUri);
      expect(req.request.method).toEqual('POST');
      expect(req.request.headers.get('No-Toast-On-Error')).toEqual('true');

      httpTestingController.verify();
    });

    it('should receive an error on submitting connection uri', () => {
      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const errors = [];
      distributorManagementService.submitConnectionRequest(dummyDistributor, '123', 'Test').subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const resetDbreq = httpTestingController.expectOne(resetDbUri);
      expect(resetDbreq.request.method).toEqual('POST');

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
