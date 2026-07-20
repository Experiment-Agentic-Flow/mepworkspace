import { TestBed } from '@angular/core/testing';
import { BomTransferService } from './bom-transfer.service';
import { ESTIMATE_BOM_TRANSFER_BASE_URI } from '@hcworkspace/hcui/takeoff/summary/tokens';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PublishItemsForContentProcurementResponse } from '../models/publish-items-for-content-procurement-response.model';
import { CreateBomRequest } from '../models/create-bom-request.model';

describe('Bom Transfer Service', () => {
  let service: BomTransferService;
  let httpMock: HttpTestingController;
  const baseUri = 'http://dummy.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [BomTransferService, { provide: ESTIMATE_BOM_TRANSFER_BASE_URI, useValue: baseUri }],
    });

    service = TestBed.inject(BomTransferService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should create a BOM', () => {
    const estimateId = '123';
    const estimateName = 'Test Estimate';
    const projectName = 'Project Name';
    const response: PublishItemsForContentProcurementResponse = { bomId: 'BOM Created' };
    const createBomRequest: CreateBomRequest = { estimateId, estimateName, projectName };
    service.createBom(createBomRequest).subscribe((res) => {
      expect(res).toEqual(response);
    });

    const req = httpMock.expectOne(`${baseUri}/Boms`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ estimateId, estimateName, projectName });
    req.flush(response);
  });
});
