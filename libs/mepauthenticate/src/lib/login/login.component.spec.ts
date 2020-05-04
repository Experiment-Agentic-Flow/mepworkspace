import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { LoginComponent } from './login.component';
import { MepAuthApi } from '../publicapi/MepAuthApi';
import { MepCredentialService } from '../services/credential.service';
import { of, Observable } from 'rxjs';
import { ActivatedRoute, Params } from '@angular/router';
import { WindowToken } from '../config/MepAuthConfigService';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  const authApiMock: MepAuthApi = <any>{
    get token$() { return of('abc'); },
    setToken(token) { },
    authenticateMcaaToken(x, y) { },
    logout() { },
    get validAuthentication$() { return of(false); }
  }

  class MockActivatedRoute {
    useUndefined: boolean;

    get snapshot() {
      if (this.useUndefined) {
        return { queryParams: { } };
      }
      else {
        return { queryParams: {code: "test"} };
      }
    }
  }

  const mockWindow = {
    location: {
      _href: '',
      set href(url: string) { this._href = url },
      get href() { return this._href }
    }
  };
  
  const mockCredentialService: MepCredentialService = <any>{
    get tpassUrl() { return ; },
    get redirectUrl() { return; },
    get clientIdQ() { return; },
    get consumerKey() { return; },
    get productId() { return; },
    loginAuthViaTpass(a, b) { return of('ab') },
    isSessionValid(x) { return of( {'accesstoken': 'token'} ) }
  }

  beforeEach(async(() => {
    let mockActivatedRoute: MockActivatedRoute;
    mockActivatedRoute = new MockActivatedRoute();

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [LoginComponent],
      providers: [
        { provide: MepAuthApi, useFactory: () => authApiMock },
        { provide: MepCredentialService, useFactory: () => mockCredentialService },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: WindowToken, useValue: mockWindow }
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

  it('should create with a valid token', () => {
    const apiFake = TestBed.get(MepAuthApi);
    spyOnProperty(apiFake, 'validAuthentication$').and.returnValue( of(true));
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  // below hangs the test.  redirects window
  it('should create without a token and without a code', () => {
    const apiFake = TestBed.get(MepAuthApi);
    spyOnProperty(apiFake, 'validAuthentication$').and.returnValue( of(false));

    const routeFake = TestBed.get(ActivatedRoute);
    routeFake.useUndefined = true;

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();

  });

});
