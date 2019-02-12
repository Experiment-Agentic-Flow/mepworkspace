import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { LoginComponent } from './login.component';
import { CredentialService, AuthState, SessionToken } from '@hcworkspace/persist';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';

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


  beforeEach(async(() => {

    storeStub = <any>{ select() { return of(authState); }, dispatch() { } };

    const mockCredentialService = jasmine.createSpyObj('CredentialService',
      [
        'tpassUrl',
        'isSessionValid'
      ]
    );

    mockCredentialService.isSessionValid.and.returnValue(of(token));

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [LoginComponent],
      providers: [
        { provide: CredentialService, useValue: mockCredentialService },
        { provide: Store, useFactory: () => storeStub }
      ]
    }).compileComponents();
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
