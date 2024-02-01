import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FeatureFlagsAuthService } from './feature-flags-auth.service';

describe('FeatureFlagsAuthService', () => {
  const mepAuthenticateFacadeStub = {
    logout: () => { },
  } as any;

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
    const spy = jest.spyOn(mepAuthenticateFacade, 'logout');

    subject.logout();
    expect(spy).toHaveBeenCalled();
  });
});
