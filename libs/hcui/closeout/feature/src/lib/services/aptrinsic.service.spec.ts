import { TestBed } from '@angular/core/testing';

import { AptrinsicService } from './aptrinsic.service';

describe('AptrinsicService', () => {
  let service: AptrinsicService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AptrinsicService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
