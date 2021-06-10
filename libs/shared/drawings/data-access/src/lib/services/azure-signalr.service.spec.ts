import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AzureSignalRService } from './azure-signalr.service';

describe('AzureSignalrService', () => {
  beforeEach(() => 
  TestBed.configureTestingModule({
    imports: [HttpClientTestingModule], 
    providers: [AzureSignalRService]
  }));

  it('should be created', () => {
    const service: AzureSignalRService = TestBed.get(AzureSignalRService);
    expect(service).toBeTruthy();
  });
});
