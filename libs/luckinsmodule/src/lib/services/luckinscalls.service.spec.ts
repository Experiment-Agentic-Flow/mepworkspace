import { TestBed } from '@angular/core/testing';

import { LuckinscallsService } from './luckinscalls.service';

describe('LuckinscallsService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: LuckinscallsService = TestBed.get(LuckinscallsService);
    expect(service).toBeTruthy();
  });
});
