import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockModule } from 'ng-mocks';
import { SxmobileRequisitionsService } from './requisitions.service';
import { RequisitionStatuses } from '@hcworkspace/sxmobile/requisitions/model';
import { SxmobileRequisitionsDataAccessModule } from '@hcworkspace/sxmobile/requisitions/data-access';
import { MOBILE_PROCUREMENT_BASE_URI } from '@hcworkspace/sxmobile/requisitions/tokens';
import { CreateRequisitionRequest } from '@hcworkspace/sxmobile/shared/model';

describe('SxmobileRequisitionsService', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(SxmobileRequisitionsDataAccessModule)],
      providers: [
        SxmobileRequisitionsService,
        { provide: MOBILE_PROCUREMENT_BASE_URI, useFactory: () => 'http://mobile-procurement/v1' },
      ],
    });

    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    const requisitionsService: SxmobileRequisitionsService = TestBed.inject(SxmobileRequisitionsService);
    expect(requisitionsService).toBeTruthy();
  });

  it('should get requisitions', () => {
    const mobileProcurementURI = TestBed.inject(MOBILE_PROCUREMENT_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: SxmobileRequisitionsService = TestBed.inject(SxmobileRequisitionsService);

    subject.getRequisitions(1, 1, RequisitionStatuses.Submitted).subscribe();

    const request = httpTestingController.expectOne(
      `${mobileProcurementURI}/requisitions?PageNumber=1&PageSize=1&status=Submitted`
    );
    expect(request.request.method).toEqual('GET');
  });

  it('should get requisitions from a project if projectId is provided', () => {
    const mobileProcurementURI = TestBed.inject(MOBILE_PROCUREMENT_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: SxmobileRequisitionsService = TestBed.inject(SxmobileRequisitionsService);

    subject.getRequisitions(1, 1, RequisitionStatuses.Submitted, '1').subscribe();

    const request = httpTestingController.expectOne(
      `${mobileProcurementURI}/requisitions?PageNumber=1&PageSize=1&status=Submitted&projectId=1`
    );
    expect(request.request.method).toEqual('GET');
  });

  it('should get all requisitions if status is All', () => {
    const mobileProcurementURI = TestBed.inject(MOBILE_PROCUREMENT_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: SxmobileRequisitionsService = TestBed.inject(SxmobileRequisitionsService);

    subject.getRequisitions(1, 1, RequisitionStatuses.All).subscribe();

    const request = httpTestingController.expectOne(
      `${mobileProcurementURI}/requisitions?PageNumber=1&PageSize=1`
    );
    expect(request.request.method).toEqual('GET');
  });

  it('should submit requisition', () => {
    const mobileProcurementURI = TestBed.inject(MOBILE_PROCUREMENT_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: SxmobileRequisitionsService = TestBed.inject(SxmobileRequisitionsService);

    const body: CreateRequisitionRequest = {
      projectId: 'projectId',
      requisitionName: 'requisitionName',
      deliveryAddressId: 'deliveryAddressId'
    };

    subject.submitRequisition(body).subscribe();

    const request = httpTestingController.expectOne(`${mobileProcurementURI}/requisitions`);
    expect(request.request.method).toEqual('POST');
    expect(request.request.body).toEqual(body);
  });

  it('should get requisition by ID', () => {
    const mobileProcurementURI = TestBed.inject(MOBILE_PROCUREMENT_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: SxmobileRequisitionsService = TestBed.inject(SxmobileRequisitionsService);

    subject.getRequisitionById('1').subscribe();

    const request = httpTestingController.expectOne(`${mobileProcurementURI}/requisitions/1`);
    expect(request.request.method).toEqual('GET');
  });
});
