import { TestBed, inject } from '@angular/core/testing';

import { TheronGuard } from './theronguard.guard';
import { EMPTY, Observable, of } from 'rxjs';
import { AuthFacade } from '@hcworkspace/persist';

describe('TheronGuard', () => {
  const authFacadeStub = <any>{
    isTrimbleAdmin$: EMPTY
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TheronGuard,
        { provide: AuthFacade, useFactory: () => authFacadeStub }
      ]
    });
  });

  it('should prevent user without role from accessing route', () => {
    const theronguard = TestBed.inject(TheronGuard);
    const authFacade = TestBed.inject(AuthFacade);
    authFacade.isTrimbleAdmin$ = of(false);

    const emits = [];
    (theronguard.canActivate(null, null) as Observable<boolean>).subscribe(result => emits.push(result))

    expect(emits[0]).toBeFalsy()
  })

  it('should allow user access to the route if they have the role', () => {
    const theronguard = TestBed.inject(TheronGuard);
    const authFacade = TestBed.inject(AuthFacade);
    authFacade.isTrimbleAdmin$ = of(true);

    const emits = [];
    (theronguard.canActivate(null, null) as Observable<boolean>).subscribe(result => emits.push(result))

    expect(emits[0]).toBeTruthy();
  })
});
