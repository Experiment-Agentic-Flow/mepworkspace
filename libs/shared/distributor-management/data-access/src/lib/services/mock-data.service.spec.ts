import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { MockDataService } from './mock-data.service';
import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';

describe('DistributorManagementService', () => {
  const customerFacade = { customer$: EMPTY };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [MockDataService, { provide: CustomerFacade, useFactory: () => customerFacade }],
    });
  });

  describe('MockDataService', () => {
    it('should be created', () => {
      const mockDataService: MockDataService = TestBed.inject(MockDataService);
      expect(mockDataService).toBeTruthy();
    });

    it('should get an empty array when createDb is passed no parameters', () => {
      const mockDataService: MockDataService = TestBed.inject(MockDataService);
      const db = mockDataService.createDb();
      const emits = [];
      db.subscribe((db) => emits.push(db));

      expect(emits[0]).toEqual(<any>[]);
    });

    it('should get "default" mock distributor data for unknown account Id, when createDb is passed a parameter', () => {
      const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
      customerFacade.customer$ = <any>of({ accountId: '12345' });

      const mockDataService: MockDataService = TestBed.inject(MockDataService);
      const db = mockDataService.createDb(<any>{ resourceUrl: 'commands/resetdb/' });
      const emits = [];
      db.subscribe((db) => emits.push(db));

      expect(emits[0].distributors[0].distributorId).toEqual('234235');
    });

    it('should get account-specific mock distributor data, when createDb is passed a parameter', () => {
      const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
      customerFacade.customer$ = <any>of({ accountId: '1593037024311155' });

      const mockDataService: MockDataService = TestBed.inject(MockDataService);
      const db = mockDataService.createDb(<any>{ resourceUrl: 'commands/resetdb/' });
      const emits = [];
      db.subscribe((db) => emits.push(db));

      expect(emits[0].distributors[0].distributorId).toEqual('111111');
    });
  });
});
