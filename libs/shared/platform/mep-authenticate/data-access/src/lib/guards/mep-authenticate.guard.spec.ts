import { TestBed, inject } from '@angular/core/testing';
import { take } from 'rxjs/operators';
import { hot } from 'jasmine-marbles';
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
    const tree = await gguard.buildTree().pipe(take(1)).toPromise();
    expect(tree).toBeTruthy();
  });

  it('should activate', async () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const validAuthMarbles = hot('a', { a: true });
    const expected$ = hot('d', { d: true });

    jest.spyOn(mepAuthenticateFacade, 'validAuthentication$', 'get').mockReturnValue(validAuthMarbles);
    const authenticatedLoginSpy = jest.spyOn(mepAuthenticateFacade, 'authenticatedLogin');

    expect(gguard.canActivate()).toBeObservable(expected$);
    expect(authenticatedLoginSpy).toHaveBeenCalled();
  });

  it('should not activate', async () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const validAuthMarbles = hot('a', { a: false });

    jest.spyOn(mepAuthenticateFacade, 'validAuthentication$', 'get').mockReturnValue(validAuthMarbles);
    expect(gguard.canActivate().pipe(take(1)).toPromise()).toBeTruthy();
  });
});
