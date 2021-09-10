import { TestBed } from '@angular/core/testing';
import { EMPTY, Observable, of } from 'rxjs';

import { TheronGuard } from './theronguard.guard';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

describe('TheronGuard', () => {
  const mepAuthenticateFacadeStub = <any>{
    isTrimbleAdmin$: EMPTY
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TheronGuard,
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub }
      ]
    });
  });

  it('should prevent user without role from accessing route', () => {
    const theronguard = TestBed.inject(TheronGuard);
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.isTrimbleAdmin$ = of(false);

    const emits = [];
    (theronguard.canActivate(null, null) as Observable<boolean>).subscribe(result => emits.push(result))

    expect(emits[0]).toBeFalsy()
  })

  it('should allow user access to the route if they have the role', () => {
    const theronguard = TestBed.inject(TheronGuard);
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.isTrimbleAdmin$ = of(true);

    const emits = [];
    (theronguard.canActivate(null, null) as Observable<boolean>).subscribe(result => emits.push(result))

    expect(emits[0]).toBeTruthy();
  })
});
