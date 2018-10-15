import { TestBed, inject } from '@angular/core/testing';

import { RestSystemService } from './rest-system.service';

describe('RestSystemService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [RestSystemService]
    });
  });

  it('should be created', inject([RestSystemService], (service: RestSystemService) => {
    expect(service).toBeTruthy();
  }));
});
