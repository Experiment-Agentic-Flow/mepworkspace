import { TestBed } from '@angular/core/testing';

import { CorrectProjectIdGuard } from './correct-project-id.guard';

describe('CorrectProjectIdGuard', () => {
  let guard: CorrectProjectIdGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(CorrectProjectIdGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
