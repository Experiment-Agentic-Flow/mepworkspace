import { TestBed, async, inject } from '@angular/core/testing';

import { FullscreenTakeoffGuard } from './fullscreen-takeoff.guard';

describe('FullscreenTakeoffGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [FullscreenTakeoffGuard]
    });
  });

  it('should ...', inject([FullscreenTakeoffGuard], (guard: FullscreenTakeoffGuard) => {
    expect(guard).toBeTruthy();
  }));
});
