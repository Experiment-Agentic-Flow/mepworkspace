import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SxmobileQuickListService } from './quick-list.service';
import { MockModule } from 'ng-mocks';
import { SxmobileProjectsDataAccessModule } from '@hcworkspace/sxmobile/projects/data-access';
import { MOBILE_PROCUREMENT_BASE_URI } from '@hcworkspace/sxmobile/projects/tokens';
import { CreateRequisitionRequest } from '@hcworkspace/sxmobile/projects/model';
import { MOCK_PURCHASE_LIST_ITEMS } from '@hcworkspace/sxmobile/projects/feature';

describe('ProjectsService', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(SxmobileProjectsDataAccessModule)],
      providers: [
        SxmobileQuickListService,
        { provide: MOBILE_PROCUREMENT_BASE_URI, useFactory: () => 'http://mobile-procurement/v1' },
      ],
    });

    httpMock = TestBed.inject(HttpTestingController);
  });

  describe('submitRequisition', () => {
    let service: SxmobileQuickListService;
    let httpMock: HttpTestingController;
    let mobileProcurementURI: string;
    const mockRequisitionPayload: CreateRequisitionRequest = {
      projectId: '1',
      requisitionName: 'test requisition name',
      items: MOCK_PURCHASE_LIST_ITEMS,
      needByDate: new Date().toISOString(),
      comment: 'test comment',
    };

    beforeEach(() => {
      service = TestBed.inject(SxmobileQuickListService);
      httpMock = TestBed.inject(HttpTestingController);
      mobileProcurementURI = TestBed.inject(MOBILE_PROCUREMENT_BASE_URI);
    });

    afterEach(() => {
      httpMock.verify();
    });

    it('should call submit requisition endpoint', () => {
      service.submitRequisition(mockRequisitionPayload).subscribe();

      const req = httpMock.expectOne(`${mobileProcurementURI}/requisitions`);

      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockRequisitionPayload);

      req.flush({});
    });
  });
});
