import { TestBed, inject } from '@angular/core/testing';

import { RestitemService } from './restitem.service';

describe('RestitemService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [RestitemService]
    });
  });

  it('should be created', inject([RestitemService], (service: RestitemService) => {
    expect(service).toBeTruthy();
  }));
});
