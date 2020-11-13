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

  beforeEach(async(() => {
    const authState: AuthState = <any>{
      token: {
        uuid: '',
        expires: '',
        accessToken: '',
        idToken: '',
        name: '',
        email: '',
        roles: null,
        jwt: ''
      },
      authenticated: true,
      selectedCustomer: null
    };

    const activatedRouteMock = <any>{
      snapshot: {
        queryParams: {
          code: 'test'
        }
      }
    };

    const credentialServiceMock = <CredentialService>{
      isSessionValid(authToken: string) {},
      loginAuthViaTpass(code: string, product: string) {}
    };

    const cookieServiceMock = {
      get: () => {}
    };

    const authFacadeMock = {
      authenticateMcaaToken: () => {}
    };

    const routerMock = {
      navigate: () => {}
    };

    storeStub = <any>{
      select() {
        return of(authState);
      },
      dispatch() {}
    };

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [LoginComponent],
      providers: [
        { provide: CredentialService, useValue: credentialServiceMock },
        { provide: Store, useFactory: () => storeStub },
        { provide: CookieService, useFactory: () => cookieServiceMock },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: AuthFacade, useFactory: () => authFacadeMock },
        { provide: Router, useValue: routerMock }
      ]
    }).compileComponents();
  }));

  it('should create', () => {
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should navigate to "" when user is not authenticated', () => {
    const credServiceStub = TestBed.inject(CredentialService);
    const sessionToken: SessionToken = null;
    spyOn(credServiceStub, 'isSessionValid').and.returnValue(of(sessionToken));
    spyOn(credServiceStub, 'loginAuthViaTpass').and.returnValue(of(<any>{ tpaasdata: 'data' }));

    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(routerSpy).toHaveBeenCalledWith(['']);
  });

  it('isUserAuthenticated() should return true if sessionToken is not null', () => {
    // Arrange
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    const sessionToken: SessionToken = {
      uuid: '',
      expires: '',
      accessToken: '',
      idToken: '',
      name: '',
      email: '',
      roles: null,
      jwt: ''
    };
    const credServiceStub = TestBed.inject(CredentialService);
    spyOn(credServiceStub, 'isSessionValid').and.returnValue(of(sessionToken));

    // Act
    const result = component.isUserAuthenticated();
    fixture.detectChanges();

    // Assert
    expect(credServiceStub.isSessionValid).toHaveBeenCalled();
    expect(result).toBeTruthy();
  });

  it('isUserAuthenticated() should return false if sessionToken is null', () => {
    // Arrange
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    const sessionToken: SessionToken = null;
    const credServiceStub = TestBed.inject(CredentialService);
    spyOn(credServiceStub, 'isSessionValid').and.returnValue(of(sessionToken));
    spyOn(credServiceStub, 'loginAuthViaTpass').and.returnValue(of(sessionToken));

    // Act
    const result = component.isUserAuthenticated();
    fixture.detectChanges();

    // Assert
    expect(credServiceStub.isSessionValid).toHaveBeenCalled();
    expect(credServiceStub.loginAuthViaTpass).toHaveBeenCalled();
    expect(result).toBeFalsy();
  });
});
