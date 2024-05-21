import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ReportService } from './report.service';
import { HttpClient } from '@angular/common/http';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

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

  it('should call get with correct URL when getEmbedConfig is called', () => {
    const response = { Embed: { Token: 'token' }, Id: 'id', EmbedUrl: 'url' };
    jest.spyOn(httpClient, 'get').mockReturnValue(of(response));

    service.getEmbedConfig('https://example.com').subscribe(config => {
      expect(config).toEqual(response);
    });

    expect(httpClient.get).toHaveBeenCalledWith('https://example.com');
  });
});
