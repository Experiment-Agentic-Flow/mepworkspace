import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { MepFeatureAuthService } from './mep-feature-auth.service';

describe('MepFeatureAuthService', () => {
  const mepAuthenticateFacadeStub = {
    logoutStart: () => { },
  } as any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MepFeatureAuthService,
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
      ],
    });
  });

  it('should log out on logout', () => {
    const subject: MepFeatureAuthService = TestBed.inject(MepFeatureAuthService);
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const spy = spyOn(mepAuthenticateFacade, 'logoutStart');

    subject.logout();
    expect(spy).toHaveBeenCalled();
  });

});
