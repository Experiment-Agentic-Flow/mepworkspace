import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DirectCostsConfig } from '../config/direct-costs.config';
import { Category } from '../models/category';
import { DirectCost } from '../models/direct-cost';
import { Status } from '../models/status';
import { DirectCostsService } from './direct-costs.service';

describe('DirectCostsService', () => {
  const config: DirectCostsConfig = <any>{};
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DirectCostsService, { provide: DirectCostsConfig, useFactory: () => config }],
    });
  });

  it('should be created', () => {
    const service: DirectCostsService = TestBed.inject(DirectCostsService);
    expect(service).toBeTruthy();
  });
  describe('Get Direct Costs list', () => {
    it('should emit the direct costs lists when successfully fetched from API endpoint', () => {
      const config: DirectCostsConfig = TestBed.inject(DirectCostsConfig);
      config.directCostURI = 'http://directCostURI.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DirectCostsService = TestBed.inject(DirectCostsService);

      subject.getDirectCosts('contractId1').subscribe();

      const req = httpTestingController.expectOne('http://directCostURI.service/directcosts/records?contractId=contractId1');
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('Save Direct Cost', () => {
    it('should emit the direct cost when successfully fetched from API endpoint', () => {
      const directCost: DirectCost = {
        id: '111',
        status: Status.Approved,
        category: Category.GeneralExpenses,
        description: 'Description of the Direct Cost  1',
        creationDate: new Date('2021-01-25T06:28:18.000Z'),
        approvedDate: new Date('2021-01-25T08:28:18.000Z'),
        quantity: 1,
        cost: 2,
        total: 2,
        contractId: 'contractId1',
      };
      const config: DirectCostsConfig = TestBed.inject(DirectCostsConfig);
      config.directCostURI = 'http://directCostURI.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DirectCostsService = TestBed.inject(DirectCostsService);

      subject.saveDirectCost(directCost).subscribe();

      const req = httpTestingController.expectOne(
        'http://directCostURI.service/directcosts/'
      );
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('Get Total Cost', () => {
    it('should emit the total cost when successfully fetched from API endpoint', () => {
      const config: DirectCostsConfig = TestBed.inject(DirectCostsConfig);
      config.directCostURI = 'http://directCostURI.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DirectCostsService = TestBed.inject(DirectCostsService);

      subject.getTotalCost(5, 2).subscribe();

      const req = httpTestingController.expectOne('http://directCostURI.service/calculation/totalCost?quantity=5&cost=2');
      expect(req.request.method).toEqual('GET');
    });
  });
});
