import { TestBed } from '@angular/core/testing';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { AllEstimatesResolverService } from './all-estimates-resolver.service';

describe('AllEstimatesResolverService', () => {
  let service: AllEstimatesResolverService;
  let actions$: Observable<Action>;
  let projectsApi: ProjectsApi;

  beforeEach(() => {
    const estimatesFacade = MockService(EstimatesFacade);
    spyOnAllFunctions(estimatesFacade);


    projectsApi = MockService(ProjectsApi, {
      get permissionDeniedProjectsIds$() {
        return of([]);
      },
      get isProjectsLoaded$(){
        return of(true);
      },
      get allProjects$(){
        return of([]);
      }
    });


    TestBed.configureTestingModule({
      providers: [
        AllEstimatesResolverService,
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: ProjectsApi, useFactory: () => projectsApi },
        provideMockActions(() => actions$),
      ],
    });
    service = TestBed.inject(AllEstimatesResolverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should emit an error if there is an error when load customer estimates', () => {
    jest.spyOn(projectsApi, 'isProjectsLoaded$', 'get').mockReturnValue(of(false));
    jest.spyOn(projectsApi, 'allProjects$', 'get').mockReturnValue(of([]));

    const checkEstimatesError = EstimateActions.loadAllEstimatesInfoFailure({ error: 'error' });
    actions$ = hot('a', { a: checkEstimatesError });

    const expected$ = hot('#', null, checkEstimatesError);

    expect(service.resolve()).toBeObservable(expected$);

  });

  it('should emit success when customer estimates are loaded successful ', () => {
    const estimateFacade = TestBed.inject(EstimatesFacade);
    actions$ = hot('-a', { a: EstimateActions.loadAllEstimatesInfoSuccess({ estimates: [] }) });
    const expected$ = hot('-(b|)', { b: true });

    expect(service.resolve()).toBeObservable(expected$);
    expect(estimateFacade.loadAllEstimatesInfo).toHaveBeenCalled();
  });

  it('should call loadCustomerEstimates from the estimate facade when user projects are loaded', () => {
    const userProjects = [
      {
        id: 'test1',
        name: 'Test 1',
      },
      {
        id: 'test2',
        name: 'Test 2',
      },
    ];

    jest.spyOn(projectsApi, 'isProjectsLoaded$', 'get').mockReturnValue(of(true));
    jest.spyOn(projectsApi, 'allProjects$', 'get').mockReturnValue(of(userProjects as ProjectResponse[]));
    const estimateFacade = TestBed.inject(EstimatesFacade);
    service.resolve();

    expect(estimateFacade.loadAllEstimatesInfo).toHaveBeenCalledWith(userProjects);
  });

  it('should not call loadCustomerEstimates from the estimate facade when user projects are not loaded', () => {
    const userProjects = [
      {
        id: 'test1',
        name: 'Test 1',
      },
      {
        id: 'test2',
        name: 'Test 2',
      },
    ];

    jest.spyOn(projectsApi, 'isProjectsLoaded$', 'get').mockReturnValue(of(false));
    jest.spyOn(projectsApi, 'allProjects$', 'get').mockReturnValue(of(userProjects as ProjectResponse[]));
    const estimateFacade = TestBed.inject(EstimatesFacade);
    service.resolve();

    expect(estimateFacade.loadAllEstimatesInfo).not.toHaveBeenCalled();
  });

});
