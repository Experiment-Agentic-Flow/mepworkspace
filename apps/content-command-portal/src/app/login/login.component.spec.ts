import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoginComponent } from './login.component';
import { ModalModule } from 'ngx-bootstrap/modal';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { OAuthModule } from 'angular-oauth2-oidc';
import { DataSharingConfig } from '@hcworkspace/analytics-portal/data-sharing';
import { StateService } from '../services/state.service';
import { Router } from '@angular/router';
import { IdentityService } from '../services/identity.service';
import { MockIdentityService } from '../mocks/mock-identity.service';
import { AuthExchangeResponseModel } from '../models/auth-exchange-response-model.model';
import { of } from 'rxjs';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LoginComponent],
      providers: [
        // put mock-identiy-service here
        { provide: IdentityService, useClass: MockIdentityService },
      ],
      imports: [ModalModule.forRoot(), RouterTestingModule.withRoutes([]), HttpClientTestingModule, OAuthModule.forRoot()],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it ('state.isValidUser should equal false after initSubscription is called.', async () => {
    await component.initSubscriptions('testCode');
    expect(component.stateService.isValidUser).toBeFalse();
  });


  it ('state.isValidUser should equal true after initSubscription is called.', async () => {
    // spy on the exchangeAuthCode method in the MockIdentityService and return an Observable with the specified email property
    spyOn(MockIdentityService.prototype, 'exchangeAuthCode').and.returnValue(of({
      uuid: 'testUUID',
      expires: 'testExpires',
      accessToken: 'testAccessToken',
      idToken: 'testIdToken',
      name: 'testName',
      email: 'testEmail.trimble.com',
      roles: ['testRole1', 'testRole2'],
      jwt: 'testJWT'
    })
    );
    await component.initSubscriptions('testCode');
    expect(component.stateService.isValidUser).toBeTrue();
  });


});
