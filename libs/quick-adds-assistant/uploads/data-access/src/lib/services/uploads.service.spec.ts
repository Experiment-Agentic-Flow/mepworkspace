import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { UploadsService } from './uploads.service';
import { MockModule } from 'ng-mocks';
import { QuickAddsAssistantUploadsDataAccessModule } from '../quick-adds-assistant-uploads-data-access.module';
import { HttpClient } from '@angular/common/http';

describe('HomePageService', () => {
  let uploadsService: UploadsService;
  let http: HttpClient;
  const baseUri = 'https://cloud.dev.api.trimblecloud.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(QuickAddsAssistantUploadsDataAccessModule)],
      providers: [UploadsService],
    });

    uploadsService = TestBed.inject(UploadsService);
    http = TestBed.inject(HttpClient);
  });

  it('should be created', () => {
    const uploadsService: UploadsService = TestBed.inject(UploadsService);
    expect(uploadsService).toBeTruthy();
  });
});
