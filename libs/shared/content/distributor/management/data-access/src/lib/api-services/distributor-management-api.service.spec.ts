import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { DistributorManagementApiService } from './distributor-management-api.service';
import { DistributorManagementFacade } from '../+state/distributor-management.facade';
import { Paginated, RelationshipResponse } from '@hcworkspace/shared/content/distributor/management/model';

describe('DistributorManagementApiService', () => {
  let service: DistributorManagementApiService;
  let facade: DistributorManagementFacade;

  const mockRelationships: Paginated<RelationshipResponse> = {
    items: [
      {
        id: '1',
        distributor: {
          id: 'dist-1',
          name: 'Test Distributor 1',
          url: 'https://test1.com',
          civicAddress: null,
        },
        contractor: {
          id: 'contractor-1',
          name: 'Test Contractor',
          url: 'https://contractor.com',
          civicAddress: null,
        },
        status: 'Approved',
        statusUtc: '2025-12-19T00:00:00Z',
        erpVendorCode: 'ERP-001',
      },
      {
        id: '2',
        distributor: {
          id: 'dist-2',
          name: 'Test Distributor 2',
          url: 'https://test2.com',
          civicAddress: null,
        },
        contractor: {
          id: 'contractor-1',
          name: 'Test Contractor',
          url: 'https://contractor.com',
          civicAddress: null,
        },
        status: 'Approved',
        statusUtc: '2025-12-19T00:00:00Z',
        erpVendorCode: 'ERP-002',
      },
    ],
    itemCount: 2,
    totalPages: 1,
    totalItems: 2,
    pageNumber: 1,
    pageSize: 100,
  };

  beforeEach(() => {
    const facadeStub = MockService(DistributorManagementFacade, {
      relationships$: of(mockRelationships),
      loadRelationships: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        DistributorManagementApiService,
        { provide: DistributorManagementFacade, useFactory: () => facadeStub },
      ],
    });

    service = TestBed.inject(DistributorManagementApiService);
    facade = TestBed.inject(DistributorManagementFacade);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('loadedRelationships$', () => {
    it('should expose the relationships$ observable from the facade', (done) => {
      service.loadedRelationships$.subscribe((relationships) => {
        expect(relationships).toEqual(mockRelationships);
        expect(relationships.items).toHaveLength(2);
        expect(relationships.totalItems).toBe(2);
        done();
      });
    });
  });

  describe('loadRelationships', () => {
    it('should call facade loadRelationships', () => {
      service.loadRelationships(3, 25, 'Pending');

      expect(facade.loadRelationships).toHaveBeenCalledWith(3, 25, 'Pending');
    });
  });
});
