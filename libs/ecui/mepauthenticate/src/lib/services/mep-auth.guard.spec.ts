import { TestBed, inject } from '@angular/core/testing';
import { MepAuthGuard } from './mep-auth.guard';
import { hot, readFirst } from '@nrwl/angular/testing';
import { MepAuthApi } from '../publicapi/MepAuthApi';
import { RouterTestingModule } from '@angular/router/testing';
import { Observable } from 'rxjs';

describe('MepAuthGuard', () => {
  let gguard: MepAuthGuard;

  const appApi: MepAuthApi = <any>{
    get validAuthentication$() {
      return;
    },
    authenticatedLogin() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [MepAuthGuard, { provide: MepAuthApi, useFactory: () => appApi }],
    });

    gguard = TestBed.get(MepAuthGuard);
  });

  it('should ...', inject([MepAuthGuard], (guard: MepAuthGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should build a tree', async () => {
    const tree = await readFirst(gguard.buildTree());
    expect(tree).toBeTruthy();
  });

  it('should activate', async () => {
    const testFacade = TestBed.get(MepAuthApi);
    const validAuthMarbles = hot('a', { a: true });
    const expected$ = hot('d', { d: true });

    spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(validAuthMarbles as Observable<boolean>);
    const authenticatedLoginSpy = spyOn(testFacade, 'authenticatedLogin');

    expect(gguard.canActivate()).toBeObservable(expected$);
    expect(authenticatedLoginSpy).toHaveBeenCalled();
  });

  it('should not activate', async () => {
    const testFacade = TestBed.get(MepAuthApi);
    const validAuthMarbles = hot('a', { a: false });

    spyOnProperty(testFacade, 'validAuthentication$').and.returnValue(validAuthMarbles as Observable<boolean>);
    expect(readFirst(gguard.canActivate())).toBeTruthy();
  });
});
