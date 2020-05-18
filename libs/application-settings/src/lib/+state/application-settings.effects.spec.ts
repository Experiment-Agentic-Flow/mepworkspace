import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';

import { ApplicationSettingsEffects } from './application-settings.effects';

describe('ApplicationSettingsEffects', () => {
  let actions$: Observable<any>;
  let subject: ApplicationSettingsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApplicationSettingsEffects,
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.get<ApplicationSettingsEffects>(ApplicationSettingsEffects);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });
});
