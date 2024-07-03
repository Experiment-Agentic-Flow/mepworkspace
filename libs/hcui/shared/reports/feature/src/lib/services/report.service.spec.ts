import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ReportService } from './report.service';
import { HttpClient } from '@angular/common/http';
import { MockService } from 'ng-mocks';

describe('ReportService', () => {
  let service: ReportService;
  let httpMock: HttpTestingController;
  let httpClient: HttpClient;

  beforeEach(() => {
    httpClient = MockService(HttpClient);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ReportService,
        { provide: HttpClient, useValue: httpClient },
      ],
    });
    service = TestBed.inject(ReportService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return the report config when getQuotationEmbedConfig is called', () => {
    const responseExpected = {
      Id: 'a3d45870-7df3-45f8-8e18-1c93f9773c27',
      EmbedUrl:
        'https://app.powerbi.com/rdlEmbed?reportId=a3d45870-7df3-45f8-8e18-1c93f9773c27&config=eyJjbHVzdGVyVXJsIjoiaHR0cHM6Ly9XQUJJLVVTLUVBU1QyLUItUFJJTUFSWS1yZWRpcmVjdC5hbmFseXNpcy53aW5kb3dzLm5ldCIsImVtYmVkRmVhdHVyZXMiOnsidXNhZ2VNZXRyaWNzVk5leHQiOnRydWV9fQ%3d%3d',
      EmbedToken: {
        Token: 'H4s...',
      },
    }
    let response;
    service.getQuotationEmbedConfig().subscribe(config => {
      response = config;
    });
    expect(response).toEqual(responseExpected);

  });
});
