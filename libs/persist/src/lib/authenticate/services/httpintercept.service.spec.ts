import { TestBed, inject } from '@angular/core/testing';

import { HttpinterceptService } from './httpintercept.service';

describe('HttpinterceptService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [HttpinterceptService]
    });
  });

  it('should be created', inject([HttpinterceptService], (service: HttpinterceptService) => {
    expect(service).toBeTruthy();
  }));
});
