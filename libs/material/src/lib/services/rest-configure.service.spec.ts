import { TestBed, inject } from '@angular/core/testing';

import { RestConfigureService } from './rest-configure.service';

describe('RestConfigureService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [RestConfigureService]
    });
  });

  it('should be created', inject([RestConfigureService], (service: RestConfigureService) => {
    expect(service).toBeTruthy();
  }));
});
