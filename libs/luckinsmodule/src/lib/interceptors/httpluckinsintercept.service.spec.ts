import { TestBed } from '@angular/core/testing';

import { HttpluckinsinterceptService } from './httpluckinsintercept.service';

describe('HttpluckinsinterceptService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: HttpluckinsinterceptService = TestBed.get(HttpluckinsinterceptService);
    expect(service).toBeTruthy();
  });
});
