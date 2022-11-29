import { TestBed } from '@angular/core/testing';

import { CrewService } from './crew.service';

describe('CrewServiceService', () => {
  let service: CrewService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CrewService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
