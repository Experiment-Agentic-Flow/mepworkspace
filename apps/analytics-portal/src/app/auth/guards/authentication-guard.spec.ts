import { TestBed, async } from '@angular/core/testing';
import { AuthenticationGuard } from './authentication-guard';
import { Router } from '@angular/router';
import { UserViewModel } from '../../../../src/app/models/user-view-model';
import { StateService } from '../../../../src/app/services/state.service';
import { IdentityService } from '../../../../src/app/services/identity.service';
import { UserService } from '../../../../src/app/services/user.service';
import { of } from 'rxjs';
import { MockUserService } from '../../../../src/testing/mocks/mock-user.service';

describe('AuthGuard', () => {
    let authenticationGuard: AuthenticationGuard;

    const router = {
        navigate: jasmine.createSpy('navigate'),
        navigateByUrl: jasmine.createSpy('navigateByUrl'),
        url: 'test'
    };

    const mockStateService = {
      currentUser: {
        userId: 'test'
      },
      hasValidToken: true
    };

    const mockIdentityService = {
      navigateToTIDLogin: () => {}
    };
    // async beforeEach
    beforeEach(async(() => {
        TestBed.configureTestingModule({
            imports: [],
            providers: [
                AuthenticationGuard,
                { provide: IdentityService, useValue: mockIdentityService },
                { provide: Router, useValue: router },
                { provide: StateService, useValue: mockStateService},
                { provide: UserService, useClass: MockUserService}
            ]
        })
        .compileComponents(); // compile template and css
    }));

    // synchronous beforeEach
    beforeEach(() => {
      authenticationGuard = TestBed.inject(AuthenticationGuard);
    });

    it('should be able to hit route when user is logged in and terms accepted is true', async () => {
      authenticationGuard.stateService.currentUser.tosAccepted = true;
      mockStateService.hasValidToken = true;

      expect(await authenticationGuard.canActivate()).toBe(true);
    });

    it('should not be able to hit route when user is not logged in', async () => {
      const user = new UserViewModel();
      user.tosAccepted = true;
      mockStateService.hasValidToken = false;
      expect(await authenticationGuard.canActivate()).toBe(false);
  });

    // TODO: Handle the Auth service login before returning false
    // it('should not be able to hit route when terms is false', async () => {
    //   const user = new UserViewModel();
    //   mockStateService.hasValidToken = true;
    //   expect(await authenticationGuard.canActivate()).toBe(false);
    // });
});
