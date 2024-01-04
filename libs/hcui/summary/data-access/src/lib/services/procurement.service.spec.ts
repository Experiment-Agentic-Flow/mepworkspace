import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ProcurementService } from './procurement.service';
import { PROCUREMENT_MANAGER_BASE_URI } from '@hcworkspace/shared/content/distributor/management/tokens';

describe('Procurement Service', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProcurementService, { provide: PROCUREMENT_MANAGER_BASE_URI, useValue: '' }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ProcurementService);
    expect(subject).toBeTruthy();
  });

  describe('publishItemsForContentProcurement', () => {
    it('should call the createbom endpoint with the correct parameters', () => {
      const contentProcurementManagerBaseURI = 'http://procurement.service';
      TestBed.overrideProvider(PROCUREMENT_MANAGER_BASE_URI, { useValue: contentProcurementManagerBaseURI });
      
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject: ProcurementService = TestBed.inject(ProcurementService);

      subject.publishItemsForContentProcurement('project-id', 'estimate-id', 'estimate-name').subscribe();

      const expectedUrl = contentProcurementManagerBaseURI + '/v1/bom/createbom';
      const request = httpTestingController.expectOne(expectedUrl);

      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual(expectedUrl);
      expect(request.request.body).toEqual({
        projectId: 'project-id',
        sourceId: 'estimate-id',
        name: 'estimate-name',
        applicationName: 'EstimationMEP',
      });
    });
  });
});
