import { HttpClient } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EventEmitter } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ModalService, ModalSize } from 'apps/analytics-portal/src/app/services/modal.service';
import { MockModalService } from 'apps/analytics-portal/src/testing/mocks/mock-modal.service';
import { MockProfilesService } from 'libs/shared/data-sharing/util/src/lib/mocks/mock-profiles-service';
import { GetUserRelationsResponseModel } from 'libs/shared/data-sharing/util/src/lib/models/get-user-relations-response-model';
import { Relation } from 'libs/shared/data-sharing/util/src/lib/models/relation-model';
import { ProfilesService } from 'libs/shared/data-sharing/util/src/lib/services/profiles.service';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { BehaviorSubject, of } from 'rxjs';
import { environment } from '../../../src/environments/environment';
import { MockUserService } from '../../../src/testing/mocks/mock-user.service';
import { MockFactory } from '../../testing/mock-factory';
import { LogoutReasons } from '../home/models/logout-reasons';
import { AuthExchangeResponseModel } from '../models/responses/auth-exchange-response-model.model';
import { UserViewModel } from '../models/user-view-model';

import { IdentityService } from './identity.service';
import { StateService } from './state.service';
import { StorageService } from './storage.service';
import { UserService } from './user.service';

const mockHttpClient = {
  post: () => of({}),
  get: () => of({}),
  put: () => of({})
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
  setAccessToken: () => { },
  setTokenTimeout: () => { },
  setIdToken: () => { },
  setIsAuthenticated: () => { },
  setHasValidToken: () => { },
  setCurrentUser: () => { },
  refreshNotifications: () => { },
  setDataSharingAccepted: () => { },
  setSettingClaims: () => {},
  accessToken: 'testAccessToken',
  currentUser: new UserViewModel(),
  dataSharingAccepted: null,
  effectiveParentCustomer: MockFactory.getParentCompany(),
  effectiveChildCustomer: MockFactory.getChildCompany(),
  setEffectiveChildCustomer: () => {},
  setEffectiveParentCustomer: () => {}
};

const mockRouter = {
  navigateByUrl: () => { }
};

const mockStorageService = {
  setRedirectUrl: () => { },
  getRedirectUrl: () => 'http://localhost:4200/home',
  setParentCustomer: () => {},
  setChildCustomer: () => {}
};

describe('IdentityService', () => {
  let service: IdentityService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [IdentityService,
        { provide: UserService, useClass: MockUserService },
        { provide: ModalService, useClass: MockModalService},
        { provide: ProfilesService, useClass: MockProfilesService}
      ]
    });
    TestBed.overrideProvider(StateService, { useValue: mockStateService });
    TestBed.overrideProvider(StorageService, { useValue: mockStorageService });
    TestBed.overrideProvider(HttpClient, { useValue: mockHttpClient });
    TestBed.overrideProvider(Router, { useValue: mockRouter });
    service = TestBed.inject(IdentityService);
    service.navigate = () => { };
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // it('should pull up the data sharing modal when dataSharingAccepted is null', fakeAsync(() => {
  //   const showModalSpy = spyOn(service.dataSharingService, 'setUpDataSharingModal');
  //   const getUserRelationsResponseBody = new GetUserRelationsResponseModel();
  //   getUserRelationsResponseBody.data = [new Relation('','')];
  //   spyOn(service.profilesService, 'getUserRelations').and
  //   .returnValue(of(getUserRelationsResponseBody));
  //   spyOn(service.profilesService, 'accepted').and.returnValue(null);
  //   tick();
  //   service.stateService.currentUser.tosAccepted = true;
  //   service.initializeUser(new AuthExchangeResponseModel());
  //   tick();

  //   expect(showModalSpy).toHaveBeenCalled();
  // }));

  it('should set the redirect Url on call to navigateToTIDLogin', () => {
    const setRedirectUrlSpy = spyOn(service.storageService, 'setRedirectUrl');
    service.navigateToTIDLogin('testFinalRoute');

    expect(setRedirectUrlSpy).toHaveBeenCalledWith('testFinalRoute');
  });

  it('should use the test automation url when the test_automation param is present', () => {
    const setRedirectUrlSpy = spyOn(service.storageService, 'setRedirectUrl');
    const getSpy = spyOn(URLSearchParams.prototype, 'get').and.returnValue('true');

    service.navigateToTIDLogin('testFinalRoute');

    expect(setRedirectUrlSpy).toHaveBeenCalledWith('testFinalRoute');
    expect(getSpy).toHaveBeenCalled();
  });

  it('should send a correct post to the authentication route upon calling exchangeAuthCode', () => {
    const testExchangeModel = new AuthExchangeResponseModel();
    testExchangeModel.accessToken = 'testAccessToken';
    const postSpy = spyOn(service.http, 'post').and.returnValue(new BehaviorSubject(testExchangeModel));

    service.exchangeAuthCode('testAuthCode');

    // eslint-disable-next-line max-len
    expect(postSpy).toHaveBeenCalledWith(`${environment.authenticationUrl}/authentications/v3/Authentication/testAuthCode/${environment.productId}`, {});
  });

  // it('should set expected stateService values when calling initializeUser', fakeAsync(() => {
  //   const testExchangeModel = new AuthExchangeResponseModel();
  //   testExchangeModel.accessToken = 'testAccessToken';
  //   spyOn(service.profilesService, 'accepted').and.returnValue(true);
  //   const setIdTokenSpy = spyOn(service.stateService, 'setIdToken');
  //   const setIsAuthenticatedSpy = spyOn(service.stateService, 'setIsAuthenticated');
  //   const setHasValidTokenSpy = spyOn(service.stateService, 'setHasValidToken');
  //   const refreshNotificationsSpy = spyOn(service.stateService, 'refreshNotifications');
  //   const setTokenTimeoutSpy = spyOn(service.stateService, 'setTokenTimeout');

  //   service.initializeUser(testExchangeModel);
  //   tick();

  //   expect(setIsAuthenticatedSpy).toHaveBeenCalledWith(true);
  //   expect(setHasValidTokenSpy).toHaveBeenCalledWith(true);
  //   expect(setIdTokenSpy).toHaveBeenCalled();
  //   expect(refreshNotificationsSpy).toHaveBeenCalled();
  //   expect(setTokenTimeoutSpy).toHaveBeenCalled();
  // }));

  it('should send a correct post to the authentication route upon calling refreshAccessToken', () => {
    const testExchangeModel = new AuthExchangeResponseModel();
    testExchangeModel.accessToken = 'testAccessToken';
    const postSpy = spyOn(service.http, 'post').and.returnValue(of(testExchangeModel));
    const setAccessTokenSpy = spyOn(service.stateService, 'setAccessToken');
    const setIsAuthenticatedSpy = spyOn(service.stateService, 'setIsAuthenticated');
    const setHasValidTokenSpy = spyOn(service.stateService, 'setHasValidToken');

    service.refreshAcessToken();

    // eslint-disable-next-line max-len
    expect(postSpy).toHaveBeenCalledWith(`${environment.authenticationUrl}/authentications/v3/Authentication/refresh/testAccessToken`, {});
    expect(setAccessTokenSpy).toHaveBeenCalledWith('testAccessToken');
    expect(setIsAuthenticatedSpy).toHaveBeenCalledWith(true);
    expect(setHasValidTokenSpy).toHaveBeenCalledWith(true);
  });

  it('should call logout', () => {
    service.logout();
  });

  it('should call incrementLoginCountAndDateForUser when calling setUser with an existing user', async () => {
    const spy = spyOn(service, 'incrementLoginCountAndDateForUser');
    const spy2 = spyOn(service, 'licenseCheck').and.returnValue(true);
    const testExchangeModel = new AuthExchangeResponseModel();
    testExchangeModel.accessToken = 'testAccessToken';

    await service.setUser(testExchangeModel);

    expect(spy).toHaveBeenCalled();
  });

  it('should call stateService.setCurrentUser when calling setUser with an existing user', async () => {
    const spy = spyOn(service.stateService, 'setCurrentUser');
    const testExchangeModel = new AuthExchangeResponseModel();
    testExchangeModel.accessToken = 'testAccessToken';

    await service.setUser(testExchangeModel);

    expect(spy).toHaveBeenCalled();
  });

  it('should call userService.postUserViewModel when calling createNewUser', async () => {
    const spy = spyOn(service.userService, 'postUserViewModel');
    const testExchangeModel = new AuthExchangeResponseModel();
    testExchangeModel.accessToken = 'testAccessToken';

    service.createNewUser(testExchangeModel);

    expect(spy).toHaveBeenCalled();
  });

  it('should return a first and last name when calling getFirstAndLastNameFromString with a space in the name', async () => {
    const result = service.getFirstAndLastNameFromString('Ty Hockett');
    expect(result).toBeTruthy();
    expect(result.firstName).toBeTruthy();
    expect(result.lastName).toBeTruthy();
    expect(result.firstName).toEqual('Ty');
    expect(result.lastName).toEqual('Hockett');
  });

  it('should return a first and last name when calling getFirstAndLastNameFromString with multiple spaces in the name', async () => {
    const result = service.getFirstAndLastNameFromString('Ty Hockett Jr');
    expect(result).toBeTruthy();
    expect(result.firstName).toBeTruthy();
    expect(result.lastName).toBeTruthy();
    expect(result.firstName).toEqual('Ty');
    expect(result.lastName).toEqual('Hockett Jr');
  });

  it('should return an empty first and last name when calling getFirstAndLastNameFromString with a null name', async () => {
    const result = service.getFirstAndLastNameFromString(null);
    expect(result).toBeTruthy();
    expect(result.firstName).toEqual('');
    expect(result.lastName).toEqual('');
  });

  it('should return an empty first and last name when calling getFirstAndLastNameFromString with a whitespace name', async () => {
    const result = service.getFirstAndLastNameFromString('     ');
    expect(result).toBeTruthy();
    expect(result.firstName).toEqual('');
    expect(result.lastName).toEqual('');
  });

  it('should the callback function when calling refreshAcessToken with a callback function', async () => {
    const test = {
      callback: () => { }
    };

    const spy = spyOn(test, 'callback');
    service.refreshAcessToken(test.callback);
    expect(spy).toHaveBeenCalled();
  });

  it('should call createNewUser when calling handleUserNotFound', async () => {
    const testExchangeModel = new AuthExchangeResponseModel();
    testExchangeModel.accessToken = 'testAccessToken';
    const spy = spyOn(service, 'createNewUser').and.returnValue(of(new UserViewModel()));
    service.handleUserNotFound(testExchangeModel);
    expect(spy).toHaveBeenCalled();
  });

  it('should call errorService.navigateToErrorPage when calling handleUserServiceError', async () => {
    const spy = spyOn(service.errorService, 'navigateToErrorPage');
    service.handleUserServiceError();
    expect(spy).toHaveBeenCalled();
  });

  it('should add a value to session storage when license check is called if the current user is not set up', async () =>{
    service.stateService.currentUser.customerId = -1;
    service.licenseCheck();
    expect(sessionStorage.getItem(LogoutReasons.logoutReason)).toBe(LogoutReasons.userNotFound);
    sessionStorage.removeItem(LogoutReasons.logoutReason);
  });

  it('should add a value to session storage when license check is called if the current user is not set up', async () =>{
    service.stateService.currentUser.customerId = -1;
    service.licenseCheck();
    expect(sessionStorage.getItem(LogoutReasons.logoutReason)).toBe(LogoutReasons.userNotFound);
    sessionStorage.removeItem(LogoutReasons.logoutReason);
  });
});
