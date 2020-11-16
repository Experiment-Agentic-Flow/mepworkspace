import { TestBed, inject } from '@angular/core/testing';

import { TheronGuard } from './theronguard.guard';
import { of } from 'rxjs';
import { AuthFacade } from '@hcworkspace/persist';

describe('TheronGuard', () => {

  let authServiceStub: AuthFacade;
  let ronguard: TheronGuard;

  authServiceStub = <any> {
    isTrimbleAdmin$: of([])
  }
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TheronGuard,
        {provide: AuthFacade, useFactory: () => authServiceStub}
      ]
    });
  });

  it('should ...', inject([TheronGuard], (guard: TheronGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should prevent user without role from accessing route', () => {
    ronguard = TestBed.inject(TheronGuard);

    authServiceStub = TestBed.inject(AuthFacade);
    authServiceStub.isTrimbleAdmin$ = of(false);

    expect(ronguard.canActivate(null, null)).toBe(false);
  })

  it('should allow user access to the route if they have the role', () => {
    ronguard = TestBed.inject(TheronGuard);

    authServiceStub = TestBed.inject(AuthFacade);
    authServiceStub.isTrimbleAdmin$ = of(true);

    expect(ronguard.canActivate(null, null)).toBe(true);

  })
});
