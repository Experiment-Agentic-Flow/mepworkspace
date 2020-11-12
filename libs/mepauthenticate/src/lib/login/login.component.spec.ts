import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { LoginComponent } from './login.component';
import { MepAuthApi } from '../publicapi/mep-auth-api';
import { MepCredentialService } from '../services/credential.service';
import { of } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { WindowToken } from '../config/MepAuthConfigService';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  const authApiMock: MepAuthApi = <any>{
    get validAuthentication$() {
      return of(false);
    },
    login() {},
    navigateToCustomer() {}
  };

  const mockWindow = {
    location: {
      _href: '',
      set href(url: string) {
        this._href = url;
      },
      get href() {
        return this._href;
      }
    }
  };

  const mockCredentialService: MepCredentialService = <any>{
    get tpassUrl() {
      return 'tpassUrl';
    },
    get redirectUrl() {
      return 'redirectUrl';
    },
    get clientIdQ() {
      return 'clientIdQ';
    },
    get consumerKey() {
      return 'consumerKey';
    },
    get productId() {
      return 'productId';
    }
  };

  const mockActivatedRoute: ActivatedRoute = <any>{
    snapshot: {
      queryParams: {
        code: undefined
      }
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [LoginComponent],
      providers: [
        { provide: MepAuthApi, useFactory: () => authApiMock },
        { provide: MepCredentialService, useFactory: () => mockCredentialService },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: WindowToken, useValue: mockWindow },
        { provide: Window, useValue: mockWindow }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should call the login method if the code is valid', () => {
    const activatedRoute = TestBed.inject(ActivatedRoute);
    activatedRoute.snapshot.queryParams.code = <any>{};

    const mepAuthApi: MepAuthApi = TestBed.inject(MepAuthApi);
    const loginSpyOn = spyOn(mepAuthApi, 'login');

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
    expect(loginSpyOn).toHaveBeenCalledTimes(1);
  });

  // below hangs the test.  redirects window
  it('should redirect to tpass login page', () => {
    const activatedRoute = TestBed.inject(ActivatedRoute);
    activatedRoute.snapshot.queryParams.code = undefined;

    const window: Window = TestBed.inject(Window);

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
    expect(window.location.href).toEqual(
      mockCredentialService.tpassUrl +
        mockCredentialService.redirectUrl +
        mockCredentialService.clientIdQ +
        mockCredentialService.consumerKey
    );
  });
});
