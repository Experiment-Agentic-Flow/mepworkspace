import { TestBed, async } from '@angular/core/testing';
import { AuthenticationGuard } from './authentication-guard';
import { Router } from '@angular/router';
import { UserViewModel } from '../../../../src/app/models/user-view-model';
import { StateService } from '../../../../src/app/services/state.service';
import { IdentityService } from '../../../../src/app/services/identity.service';
import { UserService } from '../../../../src/app/services/user.service';
import { MockUserService } from '../../../../src/testing/mocks/mock-user.service';
import { ModalService } from 'apps/analytics-portal/src/app/services/modal.service';
import { MockModalService } from 'apps/analytics-portal/src/testing/mocks/mock-modal.service';
import { MockStateService } from 'apps/analytics-portal/src/testing/mocks/mock-state.service';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { EventEmitter } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { StorageService } from 'apps/analytics-portal/src/app/services/storage.service';
import { MockStorageService } from 'apps/analytics-portal/src/testing/mocks/mock-storage.service';
import { MockCustomerService } from '../../../testing/mocks/mock-customer.service';
import { CustomerService } from '../../services/customer.service';
import { GetUserRelationsResponseModel } from 'libs/analytics-portal/data-sharing/src/lib/models/get-user-relations-response-model';
import { ProfilesService } from 'libs/analytics-portal/data-sharing/src/lib/services/profiles.service';
import { MockProfilesService } from 'libs/analytics-portal/data-sharing/src/lib/mocks/mock-profiles-service';

describe('AuthGuard', () => {
    let authenticationGuard: AuthenticationGuard;
    const getUserRelationsResponseBody = new GetUserRelationsResponseModel();

    const router = {
        navigate: jasmine.createSpy('navigate'),
        navigateByUrl: jasmine.createSpy('navigateByUrl'),
        url: 'test'
    };

    const mockModalRef = new BsModalRef();
    mockModalRef.content = {
      acceptedResponse: new EventEmitter(),
      rejectedResponse: new EventEmitter(),
      acceptSubmitted: new EventEmitter(),
      rejectSubmitted: new EventEmitter(),
      errorResponse: new EventEmitter()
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
                { provide: StateService, useClass: MockStateService},
                { provide: UserService, useClass: MockUserService},
                { provide: ModalService, useClass: MockModalService},
                { provide: ProfilesService, useClass: MockProfilesService},
                { provide: StorageService, useClass: MockStorageService},
                { provide: CustomerService, useClass: MockCustomerService}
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
      authenticationGuard.stateService.setHasValidToken(true);

      expect(await authenticationGuard.canActivate()).toBe(true);
    });

    it('should not be able to hit route when user is not logged in', async () => {
      authenticationGuard.stateService.setHasValidToken(false);
      expect(await authenticationGuard.canActivate()).toBe(false);
    });

    it('should not be able to hit route when terms accepted is false', async () => {
      authenticationGuard.stateService.setHasValidToken(true);
      authenticationGuard.stateService.currentUser.tosAccepted = false;
      expect(await authenticationGuard.canActivate()).toBe(false);
    });

    it('should call unsubscribeSubscriptiosn on ngOnDestroy', () => {
      const unsubSpy = spyOn(authenticationGuard.lifeCycleService, 'unsubscribeSubscriptions');
      authenticationGuard.ngOnDestroy();
      expect(unsubSpy).toHaveBeenCalled();
    });
    // TODO: Handle the Auth service login before returning false
    // it('should not be able to hit route when terms is false', async () => {
    //   const user = new UserViewModel();
    //   mockStateService.hasValidToken = true;
    //   expect(await authenticationGuard.canActivate()).toBe(false);
    // });
});
