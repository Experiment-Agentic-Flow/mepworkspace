import { TestBed, inject } from '@angular/core/testing';
import { hot } from 'jasmine-marbles';
import { readFirst } from '@nrwl/angular/testing/src/testing-utils';
import { RouterTestingModule } from '@angular/router/testing';
import { MepAuthenticateFacade } from '../+state/mep-authenticate.facade';
import { MepAuthenticateGuard } from '../guards/mep-authenticate.guard';

describe('MepAuthGuard', () => {
  let gguard: MepAuthenticateGuard;

  const mepAuthenticateFacadeStub = <any>{
    get validAuthentication$() {
      return;
    },
    authenticatedLogin() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        MepAuthenticateGuard,
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
      ],
    });

    gguard = TestBed.inject(MepAuthenticateGuard);
  });

  it('should ...', inject([MepAuthenticateGuard], (guard: MepAuthenticateGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await readFirst(gguard.buildTree());
    expect(tree).toBeTruthy();
  });

  it('should activate', async () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const validAuthMarbles = hot('a', { a: true });
    const expected$ = hot('d', { d: true });

    spyOnProperty(mepAuthenticateFacade, 'validAuthentication$').and.returnValue(validAuthMarbles);
    const authenticatedLoginSpy = spyOn(mepAuthenticateFacade, 'authenticatedLogin');

    expect(gguard.canActivate()).toBeObservable(expected$);
    expect(authenticatedLoginSpy).toHaveBeenCalled();
  });

  it('should not activate', async () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const validAuthMarbles = hot('a', { a: false });

    spyOnProperty(mepAuthenticateFacade, 'validAuthentication$').and.returnValue(validAuthMarbles);
    expect(readFirst(gguard.canActivate())).toBeTruthy();
  });
});
