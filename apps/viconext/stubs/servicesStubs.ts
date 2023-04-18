import { MepAuthenticateFacade, MepCredentialService } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { of } from 'rxjs';

export const mepAuthenticateFacadeStub: MepAuthenticateFacade = <any>{
  logout: jasmine.createSpy('MepAuthenticateFacade.logout'),
  userName$: of<string>('user name'),
  isAuthenticated$: of<boolean>(true),
  token$: of('some-auth-token'),
};

export const mepCredentialServiceStub: MepCredentialService = <any>{
  logoutUrl: 'logout_url',
  get redirectUrl() {
    return '';
  },
  loginAuthViaTpaas: jasmine.createSpy('MepCredentialService.loginAuthViaTpaas'),
};

export const customerFacadeStub = <any>{
  selectedCustomer$: of(undefined),
  customerSelected$: of<boolean>(true),
};
