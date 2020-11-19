import { TestBed } from '@angular/core/testing';

import { HangersUiUrlService } from './hangers-ui-url.service';

describe('HangersUiUrlService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: HangersUiUrlService = TestBed.get(HangersUiUrlService);
    expect(service).toBeTruthy();
  });
});
