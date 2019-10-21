import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { LoginComponent } from './login.component';
import { CredentialService, AuthState, SessionToken, AuthFacade } from '@hcworkspace/persist';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { ActivatedRoute } from '@angular/router';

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

  const mockCredentialService = jasmine.createSpyObj('CredentialService',
  [
    'tpassUrl',
    'isSessionValid',
    'loginAuthViaTpass'
  ]
); 

  const cookieServiceMock =  jasmine.createSpyObj('CookieService',
  [
    'get'
  ]
); 

const authFacadeMock =  jasmine.createSpyObj('AuthFacade',
  [
    'authenticateMcaaToken'
  ]
); 

  storeStub = <any>{ select() { return of(authState); }, dispatch() { } };

  beforeEach(async(() => {

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [LoginComponent],
      providers: [
        { provide: CredentialService, useValue: mockCredentialService },
        { provide: Store, useFactory: () => storeStub },
        { provide: CookieService, useValue : cookieServiceMock},
        { provide: ActivatedRoute, useValue : activatedRouteMock},
        { provide: AuthFacade, useValue : authFacadeMock}
      ]
    }).compileComponents();
  }));

  
  it('should create', () => {
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

});