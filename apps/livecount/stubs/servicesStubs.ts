import { CustomerFacade } from '@hcworkspace/hcui/mep-license/data-access';
import {
  MepAuthenticateFacade,
  MepCredentialService
} from '@hcworkspace/shared/mep-authenticate/data-access';
import { of } from 'rxjs';

export const mepAuthenticateFacadeStub: MepAuthenticateFacade = <any>{
  logout: jasmine.createSpy('MepAuthenticateFacade.logout'),
  userName$: of<string>('user name'),
  isAuthenticated$: of<boolean>(true),
};

export const mepCredentialServiceStub: MepCredentialService = <any>{
  logoutUrl: 'logout_url',
  loginAuthViaTpass: jasmine.createSpy('MepCredentialService.loginAuthViaTpass')
};

export const customerFacadeStub: CustomerFacade = <any>{
  selectedCustomer$: of(undefined),
};
