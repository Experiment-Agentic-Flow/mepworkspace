import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { LoginComponent } from './login.component';
import { CredentialService, AuthFacade } from '@hcworkspace/persist';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthState, SessionToken } from '@hcworkspace/data-models/estimate-models';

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

});