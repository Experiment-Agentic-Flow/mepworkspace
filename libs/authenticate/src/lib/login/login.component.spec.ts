import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { LoginComponent } from './login.component';
import { CredentialService, AuthState, SessionToken, AuthFacade } from '@hcworkspace/persist';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { ActivatedRoute, Router } from '@angular/router';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let storeStub: Store<{ auth: AuthState }>;

  const authState : AuthState = <any>{
    token: null,
    accessToken: null,
    authenticated: true,
    selectedCustomer: null
  };

  const activatedRouteMock = <any>{
    snapshot: {
      queryParams:{
        code: "test"
      }
    }
  }

  const token : SessionToken = {
    uuid: '',
    expires: '',
    accessToken: '',
    idToken: '',
    name: '',
    email: '',
    roles: null,
    jwt: ''
  }

  const credentialServicewMock =<any> {
    tpassUrl: () => {},
    isSessionValid: () => {},
    loginAuthViaTpass: () => {}
  }
   

  const cookieServiceMock = {
    get: () => { }
  }

  
  const authFacadeMock = {
    authenticateMcaaToken: () => { }
  }
  
  const routerMock = {
    navigate: () => { }
  }

  storeStub = <any>{ select() { return of(authState); }, dispatch() { } };

  beforeEach(async(() => {

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [LoginComponent],
      providers: [
        { provide: CredentialService, useFactory: ()=> credentialServicewMock },
        { provide: Store, useFactory: () => storeStub },
        { provide: CookieService, useFactory :()=> cookieServiceMock},
        { provide: ActivatedRoute, useValue : activatedRouteMock},
        { provide: AuthFacade, useFactory:  () => authFacadeMock },
        { provide: Router, useValue: routerMock }
      ]
    }).compileComponents();
  }));

  
  it('should create', () => {
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('isUserAuthenticated', () => {

    it('should call checkMcaaAuthDetails() when a valid session token is detected', () => {
      spyOn(credentialServicewMock,'isSessionValid').and.returnValue(of(token));
      fixture = TestBed.createComponent(LoginComponent);
      component = fixture.componentInstance;
      const checkMcaaAuthDetailsSpy = spyOn(component, 'checkMcaaAuthDetails');

      component.isUserAuthenticated();

      expect(checkMcaaAuthDetailsSpy).toHaveBeenCalled();
      
    });

    it('should NOT call checkMcaaAuthDetails() when an invalid session token is detected', () => {
      spyOn(credentialServicewMock,'isSessionValid').and.returnValue(of());
      fixture = TestBed.createComponent(LoginComponent);
      component = fixture.componentInstance;
      const checkMcaaAuthDetailsSpy = spyOn(component,'checkMcaaAuthDetails');
       
      component.isUserAuthenticated();

      expect(checkMcaaAuthDetailsSpy).not.toHaveBeenCalled();
    });
   
  });

  describe('ngOnInit', () => {

    it('should call checkMcaaAuthDetails() when a valid session token is detected', () => {
      spyOn(credentialServicewMock, 'isSessionValid').and.returnValue(of());
      spyOn(credentialServicewMock,'loginAuthViaTpass').and.returnValue(of(token));
      fixture = TestBed.createComponent(LoginComponent);
      component = fixture.componentInstance;
      const checkMcaaAuthDetailsSpy = spyOn(component,'checkMcaaAuthDetails');
      
      component.ngOnInit();

      expect(checkMcaaAuthDetailsSpy).toHaveBeenCalled();
    });

    it('should NOT call checkMcaaAuthDetails() when an invalid session token is detected', () => {
      spyOn(credentialServicewMock, 'isSessionValid').and.returnValue(of());
      spyOn(credentialServicewMock,'loginAuthViaTpass').and.returnValue(of());
      fixture = TestBed.createComponent(LoginComponent);
      component = fixture.componentInstance;
      const checkMcaaAuthDetailsSpy = spyOn(component,'checkMcaaAuthDetails');

      component.ngOnInit();

      expect(checkMcaaAuthDetailsSpy).not.toHaveBeenCalled();
    });
  });

  describe('checkMcaaAuthDetails', () => {

    it('should call authFacade.authenticateMcaaToken() when a valid cookie string is parsed', () => {
      spyOn(cookieServiceMock, 'get').and.callFake(() =>  '{"mcaaLinkDate":"01/01/2019", "mcaaTokenExpired":true, "mcaaToken":"ABCDEF"}' );
        
      fixture = TestBed.createComponent(LoginComponent);
      component = fixture.componentInstance;
      const authFacadeSpy = spyOn(authFacadeMock, 'authenticateMcaaToken').and.callThrough();
      component.checkMcaaAuthDetails();

      expect(authFacadeSpy).toHaveBeenCalled();
    });

    it('should NOT call authFacade.authenticateMcaaToken() when an invalid cookie is parsed', () => {
      spyOn(cookieServiceMock, 'get').and.callFake(() => 'notacookie');
      component = fixture.componentInstance;
      
      const authFacadeSpy = spyOn(authFacadeMock, 'authenticateMcaaToken').and.callThrough();
      component.checkMcaaAuthDetails();

      expect(authFacadeSpy).not.toHaveBeenCalled();
    });
  });
});