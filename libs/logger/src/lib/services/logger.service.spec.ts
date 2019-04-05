import { TestBed } from '@angular/core/testing';

import { LoggerService } from './logger.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { LoggerConfigService } from './logger-config.service';

describe('LoggerService', () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientTestingModule],
    providers:[
      {provide: LoggerConfigService, useValue: {}}
    ]

  }));

  it('should be created', () => {
    const service: LoggerService = TestBed.get(LoggerService);
    expect(service).toBeTruthy();
  });
});
