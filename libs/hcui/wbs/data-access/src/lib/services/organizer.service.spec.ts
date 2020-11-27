import { TestBed } from '@angular/core/testing';

import { OrganizerService } from './organizer.service';

describe('OrganizerService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: OrganizerService = TestBed.inject(OrganizerService);
    expect(service).toBeTruthy();
  });
});
