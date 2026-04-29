import { TestBed } from '@angular/core/testing';
import { UserProfileCommands } from '@hcworkspace/shared/user-profile/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import * as UserProfileActions from './user-profile.actions';
import { ConsumeUserProfileCommandsEffects } from './consume-user-profile-commands.effects';

describe('ConsumeUserProfileCommandsEffects', () => {
  let actions$: Observable<unknown>;
  let effects: ConsumeUserProfileCommandsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ConsumeUserProfileCommandsEffects, provideMockActions(() => actions$)],
    });

    effects = TestBed.inject(ConsumeUserProfileCommandsEffects);
  });

  it('should map API load command to internal load action', (done) => {
    actions$ = of(UserProfileCommands.loadUserProfile());

    effects.loadUserProfile$.subscribe((action) => {
      expect(action).toEqual(UserProfileActions.loadUserProfile());
      done();
    });
  });
});
