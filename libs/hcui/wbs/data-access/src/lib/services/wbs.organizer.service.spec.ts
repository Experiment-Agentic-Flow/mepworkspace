import { TestBed } from '@angular/core/testing';
import { WbsOrganizerService } from './wbs.organizer.service';



describe('OrganizerService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: WbsOrganizerService = TestBed.inject(WbsOrganizerService);
    expect(service).toBeTruthy();
  });
});
