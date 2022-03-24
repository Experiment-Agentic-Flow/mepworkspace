import { HttpClient } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { VersionService } from './version.service';

@Injectable()
class MockHttpClient {
  post() {}
  get() {}
  put() {}
}

describe('VersionService', () => {
  let service: VersionService;
  const retVal = '1.2.3-abcd';
  let http;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [VersionService, { provide: HttpClient, useClass: MockHttpClient }],
    });
    service = TestBed.inject(VersionService);
    http = TestBed.inject(HttpClient);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should grab the proper version of the portal', async () => {
    const spy = spyOn(service['http'], 'get').and.returnValue(of(retVal));
    service.getVersion().subscribe((res) => {
      expect(spy).toHaveBeenCalled();
      expect(res).toEqual(retVal);
    });
  });

  it('should grab the proper version of the user service', async () => {
    const spy = spyOn(service['http'], 'get').and.returnValue(of(retVal));
    service.getUserServiceVersion().subscribe((res) => {
      expect(spy).toHaveBeenCalled();
      expect(res).toEqual(retVal);
    });
  });

  it('should grab the proper version of the notification service', async () => {
    const spy = spyOn(service['http'], 'get').and.returnValue(of(retVal));
    service.getNotificationServiceVersion().subscribe((res) => {
      expect(spy).toHaveBeenCalled();
      expect(res).toEqual(retVal);
    });
  });

  it('should grab the proper version of the report service', async () => {
    const spy = spyOn(service['http'], 'get').and.returnValue(of(retVal));
    service.getReportServiceVersion().subscribe((res) => {
      expect(spy).toHaveBeenCalled();
      expect(res).toEqual(retVal);
    });
  });

  it('should grab the proper version of the estimation service', async () => {
    const spy = spyOn(service['http'], 'get').and.returnValue(of(retVal));
    service.getEstimationServiceVersion().subscribe((res) => {
      expect(spy).toHaveBeenCalled();
      expect(res).toEqual(retVal);
    });
  });
});
