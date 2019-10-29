import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { LoginComponent } from './login.component';
import { MepAuthApi } from '../publicapi/MepAuthApi';
import { MepCredentialService } from '../services/credential.service';
import { of } from 'rxjs';
import { SessionToken } from '../models/sessionToken.model';
import { CookieService } from 'ngx-cookie-service';
import { ActivatedRoute } from '@angular/router';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  const authApiMock: MepAuthApi = <any>{
    get token$() { return of('abc'); },
    setToken(token) { },
    authenticateMcaaToken(x, y) { }

  }

  const activatedRouteMock = <any>{
    snapshot: {
      queryParams: {
        code: "test"
      }
    }
  }

  const token: SessionToken = <any>{ 'accessToken': 'abc' };

  const cookieServiceMock = jasmine.createSpyObj('CookieService',
    [
      'get'
    ]
  );

  const mockCredentialService: MepCredentialService = <any>{
    get tpassUrl() { return; },
    get redirectUrl() { return; },
    get clientIdQ() { return; },
    get consumerKey() { return; },
    get productId() { return; },
    loginAuthViaTpass(a, b) { return of('ab') },
    isSessionValid(x) { return of() }
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [LoginComponent],
      providers: [
        { provide: MepAuthApi, useFactory: () => authApiMock },
        { provide: MepCredentialService, useFactory: () => mockCredentialService },
        { provide: CookieService, useValue: cookieServiceMock },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('isUserAuthenticated', () => {

    it('should call checkMcaaAuthDetails() when a valid session token is detected', () => {
      fixture = TestBed.createComponent(LoginComponent);
      component = fixture.componentInstance;
      const checkMcaaAuthDetailsSpy = spyOn(component, 'checkMcaaAuthDetails');

      const credentialStub = TestBed.get(MepCredentialService);
      spyOn(credentialStub, 'isSessionValid').and.returnValue(of(token));

      component.isUserAuthenticated();

      expect(checkMcaaAuthDetailsSpy).toHaveBeenCalled();
    });

    it('should NOT call checkMcaaAuthDetails() when an invalid session token is detected', () => {
      fixture = TestBed.createComponent(LoginComponent);
      component = fixture.componentInstance;
      const checkMcaaAuthDetailsSpy = spyOn(component, 'checkMcaaAuthDetails');

      const credentialStub = TestBed.get(MepCredentialService);
      spyOn(credentialStub, 'isSessionValid').and.returnValue(of());

      component.isUserAuthenticated();

      expect(checkMcaaAuthDetailsSpy).not.toHaveBeenCalled();
    });

  });

  describe('ngOnInit', () => {

    it('should call checkMcaaAuthDetails() when a valid session token is detected', () => {
      fixture = TestBed.createComponent(LoginComponent);
      component = fixture.componentInstance;
      const checkMcaaAuthDetailsSpy = spyOn(component, 'checkMcaaAuthDetails');
      const credentialStub = TestBed.get(MepCredentialService);
      spyOn(credentialStub, 'isSessionValid').and.returnValue(of());
      spyOn(credentialStub, 'loginAuthViaTpass').and.returnValue(of(token));

      component.ngOnInit();

      expect(checkMcaaAuthDetailsSpy).toHaveBeenCalled();
    });

    it('should NOT call checkMcaaAuthDetails() when an invalid session token is detected', () => {
      fixture = TestBed.createComponent(LoginComponent);
      component = fixture.componentInstance;
      const checkMcaaAuthDetailsSpy = spyOn(component, 'checkMcaaAuthDetails');

      const credentialStub = TestBed.get(MepCredentialService);
      spyOn(credentialStub, 'isSessionValid').and.returnValue(of());
      spyOn(credentialStub, 'loginAuthViaTpass').and.returnValue(of());

      component.ngOnInit();

      expect(checkMcaaAuthDetailsSpy).not.toHaveBeenCalled();
    });
  });

  describe('checkMcaaAuthDetails', () => {

    it('should call authFacade.authenticateMcaaToken() when a valid cookie string is parsed', () => {
      fixture = TestBed.createComponent(LoginComponent);
      component = fixture.componentInstance;
      cookieServiceMock.get.and.returnValue('{"mcaaLinkDate":"01/01/2019", "mcaaTokenExpired":true, "mcaaToken":"ABCDEF"}');

      const mockApi = TestBed.get(MepAuthApi);
      const spy = spyOn(mockApi, 'authenticateMcaaToken');

      component.checkMcaaAuthDetails();

      expect(spy).toHaveBeenCalled();
    });

    it('should NOT call .authenticateMcaaToken() when an invalid cookie is parsed', () => {
      fixture = TestBed.createComponent(LoginComponent);
      component = fixture.componentInstance;
      cookieServiceMock.get.and.returnValue('');

      const mockApi = TestBed.get(MepAuthApi);
      const spy = spyOn(mockApi, 'authenticateMcaaToken');

      component.checkMcaaAuthDetails();

      expect(spy).not.toHaveBeenCalled();
    });
  });

});
