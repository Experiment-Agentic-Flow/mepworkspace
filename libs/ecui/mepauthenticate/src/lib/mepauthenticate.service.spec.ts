import { TestBed } from '@angular/core/testing';

import { MepauthenticateService } from './mepauthenticate.service';

describe('MepauthenticateService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: MepauthenticateService = TestBed.get(MepauthenticateService);
    expect(service).toBeTruthy();
  });
});
