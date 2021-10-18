import { TestBed } from '@angular/core/testing';

import { LayersOrganizerService } from './layers-organizer.service';

describe('LayersOrganizerService', () => {
  let service: LayersOrganizerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LayersOrganizerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
