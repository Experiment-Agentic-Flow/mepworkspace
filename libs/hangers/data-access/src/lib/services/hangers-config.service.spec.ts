import { TestBed } from '@angular/core/testing';

import { HangersConfigService } from './hangers-config.service';

describe('HangersConfigService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: HangersConfigService = TestBed.get(HangersConfigService);
    expect(service).toBeTruthy();
  });
});
