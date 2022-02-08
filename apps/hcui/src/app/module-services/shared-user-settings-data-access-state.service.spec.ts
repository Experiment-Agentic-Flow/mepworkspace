import { TestBed } from '@angular/core/testing';
import { SharedUserSettingsDataAccessStateService } from './shared-user-settings-data-access-state.service';

describe('SharedUserSettingsDataAccessStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedUserSettingsDataAccessStateService
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedUserSettingsDataAccessStateService);
    expect(subject).toBeTruthy();
  });

});
