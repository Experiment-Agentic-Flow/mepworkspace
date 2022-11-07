import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import * as models from 'powerbi-models';
import { environment } from '../../../src/environments/environment';
import { ForecastRequestModel } from '../models/requests/forecast-request';

import { ReportsService } from './reports.service';

describe('ReportsService', () => {
  let service: ReportsService;
  let httpMock: HttpTestingController;

  const customerId = '13699580-c1e6-4421-96fb-d08bedccc81a';
  const reportId = 'e3e286c6-df6e-4858-8f46-d3b38f04c6ee';

  const expectedEmbedReport = {
    id: '047c2e41-5d29-449b-a7ab-9f5b57ebd2c7',
    embedUrl:
      // eslint-disable-next-line max-len
      'https://app.powerbi.com/reportEmbed?reportId=047c2e41-5d29-449b-a7ab-9f5b57ebd2c7&groupId=68fef881-5c13-4cd3-b9fc-42f651515f9a&w=2&config=eyJjbHVzdGVyVXJsIjoiaHR0cHM6Ly9XQUJJLVdFU1QtVVMtcmVkaXJlY3QuYW5hbHlzaXMud2luZG93cy5uZXQiLCJlbWJlZEZlYXR1cmVzIjp7Im1vZGVybkVtYmVkIjpmYWxzZX19',
    embedToken: {
      expiration: '2020-02-26T20:09:45Z',
      token: 'H4sIAAAAAAAEAB2Ux66DRgBF',
      tokenId: '0e3525f7-778a-4580-988d-2b32fe1d7fbf'
    },
    enableFilterPane: false
  };

  const embedReportConfig = {
    type: 'report',
    id: '047c2e41-5d29-449b-a7ab-9f5b57ebd2c7',
    embedUrl:
      // eslint-disable-next-line max-len
      'https://app.powerbi.com/reportEmbed?reportId=047c2e41-5d29-449b-a7ab-9f5b57ebd2c7&groupId=68fef881-5c13-4cd3-b9fc-42f651515f9a&w=2&config=eyJjbHVzdGVyVXJsIjoiaHR0cHM6Ly9XQUJJLVdFU1QtVVMtcmVkaXJlY3QuYW5hbHlzaXMud2luZG93cy5uZXQiLCJlbWJlZEZlYXR1cmVzIjp7Im1vZGVybkVtYmVkIjpmYWxzZX19',
    accessToken: 'H4sIAAAAAAAEAB2Ux66DRgBF',
    tokenType: models.TokenType.Embed,
    permissions: models.Permissions.Read,
    viewMode: models.ViewMode.View
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(ReportsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return an Observable<EmbedReport> getEmbedReport()', () => {
    service.getEmbedReport(customerId, reportId).subscribe(embedReport => {
      expect(embedReport).toEqual(expectedEmbedReport);
    });

    const req = httpMock.expectOne(
      service.getUrlForEmbedReport(customerId, reportId)
    );

    expect(req.request.method).toBe('GET');
    req.flush(expectedEmbedReport);
  });

  it('should return an Observable<EmbedReport> getChildEmbedReport()', () => {
    service.getChildEmbedReport(customerId, '123', reportId).subscribe(embedReport => {
      expect(embedReport).toEqual(expectedEmbedReport);
    });

    const req = httpMock.expectOne(
      service.getUrlForChildEmbedReport(customerId, '123', reportId)
    );

    expect(req.request.method).toBe('GET');
    req.flush(expectedEmbedReport);
  });

  it('should return an Observable<EmbedReport> getInternalEmbedReport()', () => {
    service.getInternalEmbedReport(customerId, reportId, 'Manufacturer').subscribe(embedReport => {
      expect(embedReport).toEqual(expectedEmbedReport);
    });

    const req = httpMock.expectOne(
      service.getUrlForInternalEmbedReport(customerId, reportId, 'Manufacturer')
    );

    expect(req.request.method).toBe('GET');
    req.flush(expectedEmbedReport);
  });

  it('should return an Observable<EmbedReport> for GetCommodityForecast()', () => {
    service.getCommodityForecast(new ForecastRequestModel()).subscribe(embedReport => {
      expect(embedReport).toEqual(expectedEmbedReport);
    });

    const req = httpMock.expectOne(
      environment.reportServiceUrl + "Forecast/Commodities"
    );

    expect(req.request.method).toBe('POST');
    req.flush(expectedEmbedReport);
  });

  it('should throw an error if HttpStatus code is not 200', () => {
    service.getEmbedReport(customerId, reportId).subscribe(
      () => { },
      errorResponse => {
        expect(errorResponse).toBe(data);
      }
    );

    const data = 'Invalid Request';
    const mockErrorResponse = { status: 400, statusText: 'Bad Request' };
    const req = httpMock.expectOne(
      service.getUrlForEmbedReport(customerId, reportId)
    );

    expect(req.request.method).toBe('GET');
    req.flush(data, mockErrorResponse);
  });

  it('should return correct embed report endpoint url', () => {
    const url = service.getUrlForEmbedReport(customerId, reportId);

    expect(url).toMatch(
      `/Customers/${customerId}/${reportId}$`
    );
  });

  it('should run #getAllReports()', () => {
    const url = service.getAllReports('MANUFACTURER', true);
  });

  it('should return correct internal embed report endpoint url', () => {
    const url = service.getUrlForInternalEmbedReport(customerId, reportId, 'Manufacturer');

    expect(url).toContain(
      `/Internal/Roles/Manufacturer/${reportId}?customerId=${customerId}`
    );
  });

  it('should return power bi embed report', () => {
    const htmlElement = document.createElement('reportTest');

    const report = service.embedReportInHtmlElement(
      htmlElement,
      embedReportConfig
    );

    expect(report).toBeTruthy();
  });
});
