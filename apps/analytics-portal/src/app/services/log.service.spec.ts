import { TestBed } from '@angular/core/testing';

import { LogService } from './log.service';

describe('LogService', () => {
  let service: LogService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LogService);
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should print message to the console', () => {
    service.setAllowLogging(true);
    service.writeLine('testing console.log() call');
    expect(console.log).toHaveBeenCalled();
  });

  it('should not print message to the console', () => {
    service.setAllowLogging(false);
    service.writeLine('testing console.log() call');
    expect(console.log).not.toHaveBeenCalled();
  });
});
