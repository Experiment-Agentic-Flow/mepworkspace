import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { BomConfig } from '../config/bomConfig';
import { BomService } from './bom.service';

describe('BomService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [BomService, { provide: BomConfig, useValue: {} }],
    });
  });

  it('should be created', () => {
    const service: BomService = TestBed.inject(BomService);
    expect(service).toBeTruthy();
  });

  it('should get boms', () => {
    const service: BomService = TestBed.inject(BomService);
    const configStub: BomConfig = TestBed.inject(BomConfig);
    configStub.contentProcurementManagerURI = 'http://contentprocurementmanager/bom';

    service.getBoms('id').subscribe();

    const httpTestingController = TestBed.inject(HttpTestingController);
    const req = httpTestingController.expectOne('http://contentprocurementmanager/bom/id');
    expect(req.request.method).toEqual('GET');
  });

  it('should get boms count', () => {
    const service: BomService = TestBed.inject(BomService);
    const configStub: BomConfig = TestBed.inject(BomConfig);
    configStub.contentProcurementManagerURI = 'http://contentprocurementmanager/bom';

    service.getBomsCount('id').subscribe();

    const httpTestingController = TestBed.inject(HttpTestingController);
    const req = httpTestingController.expectOne('http://contentprocurementmanager/bom/count/id');
    expect(req.request.method).toEqual('GET');
  });
});
