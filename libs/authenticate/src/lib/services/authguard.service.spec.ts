import { TestBed, inject } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthguardService } from './authguard.service';
import { Store } from '@ngrx/store';
import { AuthState } from '@hcworkspace/persist';
import { of } from 'rxjs';

describe('AuthguardService', () => {

  let storeStub: Store<{ auth: AuthState }>;
  let guard: AuthguardService;
  // let stub: Store<{ auth: AuthState }>;

  const authState : AuthState = <any>{
    token: null,
    accessToken: null,
    authenticated: true,
    selectedCustomer: null
  };


  beforeEach(() => {

    storeStub = <any>{ select() { return of(authState); }, dispatch() { } };

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [AuthguardService,
        { provide: Store, useFactory: () => storeStub }
      ]
    });
  });

  it('should be created', inject([AuthguardService], (service: AuthguardService) => {
    expect(service).toBeTruthy();
  }));

  xit('should return true', () => {
    guard = TestBed.get(AuthguardService);


    // stub = TestBed.get(Store);
    // spyOn(stub, 'select').and.returnValue({ token: '', accessToken: '', authenticated: true, selectedCustomer: '' });

    expect(guard.canActivate(null, null)).toBe( of(true)) ;    

  })
});
