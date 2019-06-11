import { TestBed, async, inject } from '@angular/core/testing';

import { MepAuthGuard } from './mep-auth.guard';

describe('MepAuthGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MepAuthGuard]
    });
  });

  it('should ...', inject([MepAuthGuard], (guard: MepAuthGuard) => {
    expect(guard).toBeTruthy();
  }));
});
