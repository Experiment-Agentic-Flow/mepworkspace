import { TestBed } from '@angular/core/testing';
import { FeatureFlagsAuthService } from './feature-flags-auth.service'
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

describe('FeatureFlagsAuthService', () => {
  const mepAuthenticateFacadeStub = <any>{
    logout() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        FeatureFlagsAuthService,
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
      ],
    });
  });

  it('should log out on logout', () => {
    const subject: FeatureFlagsAuthService = TestBed.inject(FeatureFlagsAuthService);
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const spy = spyOn(mepAuthenticateFacade, 'logout');

    subject.logout();
    expect(spy).toHaveBeenCalled();
  });

});
