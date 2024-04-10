import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { take } from 'rxjs/operators';
import { provideMockStore } from '@ngrx/store/testing';
import { DeletedProjectGuard } from './deleted-project.guard';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';

describe('DeletedProjectGuard', () => {
  let deletedProjectGuard: DeletedProjectGuard;
  let projectsApi: ProjectsApi;
  let estimatesFacade: EstimatesFacade;

  beforeEach(() => {
    projectsApi = MockService(ProjectsApi, {
      deletedProjectsIds$: of([]),
    });

    estimatesFacade = MockService(EstimatesFacade);
    spyOnAllFunctions(estimatesFacade);
    estimatesFacade.selectedEstimateProjectId$ = of(null);

    const routerStub: Router = <any>{
      parseUrl() {
        return of();
      },
    };
    TestBed.configureTestingModule({
      providers: [
        DeletedProjectGuard,
        { provide: ProjectsApi, useValue: projectsApi },
        { provide: Router, useFactory: () => routerStub },
        provideMockStore(),
        { provide: EstimatesFacade, useValue: estimatesFacade },
      ],
    });
    deletedProjectGuard = TestBed.inject(DeletedProjectGuard);
    projectsApi = TestBed.inject(ProjectsApi);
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
    projectsApi.deletedProjectsIds$ = of(['id1', 'id2']);
    estimatesFacade.selectedEstimateProjectId$ = of('id1');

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
    projectsApi.deletedProjectsIds$ = of([]);
    estimatesFacade.selectedEstimateProjectId$ = of('id1');

    deletedProjectGuard.canActivate(next).subscribe((result) => emits.push(result));

    expect(emits).toEqual([true]);
  });
});
