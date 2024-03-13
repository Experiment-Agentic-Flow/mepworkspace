import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { HcuiProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { DeletedProjectGuard } from './deleted-project.guard';

describe('DeletedProjectGuard', () => {
  let deletedProjectGuard: DeletedProjectGuard;
  let projectsFacade: HcuiProjectsFacade;

  beforeEach(() => {
    projectsFacade = MockService(HcuiProjectsFacade, {
      hasProjectDeletedError$: EMPTY,
    });

    const routerStub: Router = <any>{
      parseUrl() {
        return of();
      },
    };

    TestBed.configureTestingModule({
      providers: [
        DeletedProjectGuard,
        { provide: HcuiProjectsFacade, useValue: projectsFacade },
        { provide: Router, useFactory: () => routerStub },
      ],
    });
    deletedProjectGuard = TestBed.inject(DeletedProjectGuard);
    projectsFacade = TestBed.inject(HcuiProjectsFacade);
  });

  it('should be created', () => {
    expect(deletedProjectGuard).toBeTruthy();
  });

  it('should build a tree', async () => {
    const tree = await deletedProjectGuard.buildTree('url').pipe(take(1)).toPromise();
    expect(tree).toBeTruthy();
  });

  it('should not activate when user opens an estimate whose project has been deleted in Connect', () => {
    const emits = [];
    const expected$ = hot('d|', { d: 'all-estimates' });
    spyOn(deletedProjectGuard, 'buildTree').and.callFake(() => expected$);
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        deletedProjectGuard: { redirectTo: 'all-estimates' },
      },
    };
    projectsFacade.hasProjectDeletedError$ = of(true);

    deletedProjectGuard.canActivate(next).subscribe((result) => emits.push(result));

    expect(deletedProjectGuard.canActivate(next)).toBeObservable(expected$);
    expect(deletedProjectGuard.buildTree).toHaveBeenCalledWith('all-estimates');
  });

  it('should activate when user opens an estimate whose project has not been deleted in Connect', async () => {
    const emits = [];
    const next: ActivatedRouteSnapshot = <any>{
      data: {
        deletedProjectGuard: { redirectTo: 'all-estimates' },
      },
    };
    projectsFacade.hasProjectDeletedError$ = of(false);

    deletedProjectGuard.canActivate(next).subscribe((result) => emits.push(result));

    expect(emits).toEqual([true]);
  });
});
