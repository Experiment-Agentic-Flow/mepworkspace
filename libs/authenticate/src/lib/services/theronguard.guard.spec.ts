import { TestBed, async, inject } from '@angular/core/testing';

import { TheronGuard } from './theronguard.guard';
import { AuthFacade } from '../+ngstate/auth.facade';
import { of } from 'rxjs';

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
    ronguard = TestBed.get(TheronGuard);

    authServiceStub = TestBed.get(AuthFacade);
    authServiceStub.isTrimbleAdmin$ = of(false);

    expect(ronguard.canActivate(null, null)).toBe(false);
  })

  it('should allow user access to the route if they have the role', () => {
    ronguard = TestBed.get(TheronGuard);

    authServiceStub = TestBed.get(AuthFacade);
    authServiceStub.isTrimbleAdmin$ = of(true);

    expect(ronguard.canActivate(null, null)).toBe(true);

  })
});
