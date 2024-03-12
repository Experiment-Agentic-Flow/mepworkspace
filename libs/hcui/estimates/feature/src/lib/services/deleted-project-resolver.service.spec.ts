import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { hot } from 'jasmine-marbles';
import { DeletedProjectResolverService } from './deleted-project-resolver.service';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { HcuiProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Router } from '@angular/router';

describe('DeletedProjectResolverService', () => {
  let service: DeletedProjectResolverService;
  let estimatesFacade: EstimatesFacade;
  let projectsFacade: HcuiProjectsFacade;
  let router: Router;

  beforeEach(() => {
    estimatesFacade = MockService(EstimatesFacade);
    estimatesFacade.selectedEstimateProjectId$ = of(null);

    projectsFacade = MockService(HcuiProjectsFacade);
    spyOnAllFunctions(projectsFacade);
    projectsFacade.allUserProjects$ = of([]);
    projectsFacade.hasProjectDeletedError$ = of(false);

    router = MockService(Router, {
      navigate: jasmine.createSpy('router.navigate'),
    });
    TestBed.configureTestingModule({
      providers: [
        DeletedProjectResolverService,
        provideMockStore({}),
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: HcuiProjectsFacade, useFactory: () => projectsFacade },
        { provide: Router, useValue: router },
      ],
    });
    service = TestBed.inject(DeletedProjectResolverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  [null, NO_PROJECT].forEach((selectedProjectId) => {
    it('should return true if the selected estimate has no project associated', (done) => {
      estimatesFacade.selectedEstimateProjectId$ = of(selectedProjectId);
      const expected$ = hot('(a|)', { a: true });

      service.resolve().subscribe((result) => {
        expect(result).toBeObservable(expected$);
        done();
      });
    });
  });

  it('should return true if the selected estimate has a project associated which belongs to the projects of the user', (done) => {
    projectsFacade.allUserProjects$ = of([
      { id: 'id1', name: 'project1' },
      { id: 'id2', name: 'project2' },
    ] as ProjectResponse[]);
    estimatesFacade.selectedEstimateProjectId$ = of('id1');
    const expected$ = hot('(a|)', { a: true });

    service.resolve().subscribe((result) => {
      expect(result).toBeObservable(expected$);
      done();
    });
  });

  it('should not open the estimate, navigate to all-estimates page and setProjectDeletedError in state so the user gets notified that the project has been deleted in Connect', (done) => {
    projectsFacade.allUserProjects$ = of([
      { id: 'id1', name: 'project1' },
      { id: 'id2', name: 'project2' },
    ] as ProjectResponse[]);
    projectsFacade.hasProjectDeletedError$ = of(true);
    estimatesFacade.selectedEstimateProjectId$ = of('id3');
    const expected$ = hot('(a|)', { a: false });

    service.resolve().subscribe((result) => {
      expect(result).toBeObservable(expected$);
      expect(router.navigate).toHaveBeenCalledWith(['all-estimates']);
      expect(projectsFacade.setProjectDeletedError).toHaveBeenCalledWith(true);
      done();
    });
  });
});
