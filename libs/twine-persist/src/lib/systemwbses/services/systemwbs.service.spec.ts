import { TestBed } from '@angular/core/testing';

import { SystemwbsService } from './systemwbs.service';

describe('SystemwbsService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: SystemwbsService = TestBed.get(SystemwbsService);
    expect(service).toBeTruthy();
  });
});
