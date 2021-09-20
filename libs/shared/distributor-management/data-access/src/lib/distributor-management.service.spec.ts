import { TestBed, getTestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { DistributorManagementConfig } from './config/distributorManagementConfig';
import { DistributorManagementService } from './distributor-management.service';
import { Distributor } from '..';

describe('DistributorManagementService', () => {
  let injector: TestBed;
  const config: DistributorManagementConfig = <any>{};
  const uri = 'http://distributorsUri';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DistributorManagementService, { provide: DistributorManagementConfig, useFactory: () => config }],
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

      const req = httpTestingController.expectOne(uri);
      req.flush(dummyDistributors);
      expect(emits.length).toBe(2);
      expect(emits).toEqual(dummyDistributors);
      httpTestingController.verify();
    });

    it('should be a GET call to distributors uri with "No-Toast-On-Error" in headers', () => {
      const distributorManagementService: DistributorManagementService = TestBed.inject(DistributorManagementService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      distributorManagementService.getMyDistributors().subscribe();

      const req = httpTestingController.expectOne(uri);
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

      const req = httpTestingController.expectOne(uri);
      const message = 'Server Error';
      const code = 401;
      req.flush(null, { status: code, statusText: message });

      expect(req.request.method).toEqual('GET');
      expect(req.request.url).toEqual(uri);
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
      httpTestingController.verify();
    });
  });
});
