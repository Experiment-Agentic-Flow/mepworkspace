import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { LoginComponent } from './login.component';
import { MepAuthApi } from '../publicapi/MepAuthApi';
import { MepCredentialService } from '../services/credential.service';
import { of } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { ActivatedRoute } from '@angular/router';
import { SessionToken } from '@hcworkspace/data-models/estimate-models';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  const authApiMock: MepAuthApi = <any>{
    get token$() { return of('abc'); },
    setToken(token) { },
    authenticateMcaaToken(x, y) { },
    get validAuthentication$() {return of(false);}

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
});
