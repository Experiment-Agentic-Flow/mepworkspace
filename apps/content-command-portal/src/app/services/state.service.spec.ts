import { TestBed } from '@angular/core/testing';
import { StateService } from './state.service';
import { ModalModule } from 'ngx-bootstrap/modal';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { OAuthModule } from 'angular-oauth2-oidc';

describe('StateService', () => {
  let service: StateService;
  const testValue = 'a1b2c3d4';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ModalModule.forRoot(), RouterTestingModule.withRoutes([]), HttpClientTestingModule, OAuthModule.forRoot()],
    });
    service = TestBed.inject(StateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('SetIsAuthenticated should set isAuthenticated to true without error.', () => {
    service.setIsAuthenticated(true);
    const result = service.isAuthenticated;
    expect(result).toEqual(true);
  });

  it('SetIsAuthenticated() should set isAuthenticated to false without error.', () => {
    service.setIsAuthenticated(false);
    const result = service.isAuthenticated;
    expect(result).toEqual(false);
  });

  it('setAccessToken() should set the access token without error.', () => {
    service.setAccessToken('testValue');
    const result = service.getAccessToken();
    expect(result).toEqual('testValue');
  })

  it('setIdToken() should set the id token without error.', () => {
    service.setIdToken(testValue);
    const result = service.getIdToken();
    expect(result).toEqual(testValue);
  });

});
