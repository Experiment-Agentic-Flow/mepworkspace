import { TestBed } from '@angular/core/testing';

import { AzureSignalRService } from './azure-signalr.service';

describe('AzureSignalrService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: AzureSignalRService = TestBed.get(AzureSignalRService);
    expect(service).toBeTruthy();
  });
});
