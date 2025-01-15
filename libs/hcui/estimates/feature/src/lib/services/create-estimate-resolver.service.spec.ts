import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EMPTY, of, Subject } from 'rxjs';
import { CreateEstimateResolverService } from './create-estimate-resolver.service';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';

describe('CreateEstimateResolverService', () => {
  let actions$: Subject<any>;

  const storeStub = {
    dispatch() {},
  };

  const projectsApi = <any>{
    get isProjectsLoaded$(){
      return of(true);
    },
    selectedProject$: EMPTY,
    loadCustomerProjects() {},
    selectProject() {},  
  };

  beforeEach(() => {
    actions$ = new Subject();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        CreateEstimateResolverService,
        { provide: ProjectsApi, useFactory: () => projectsApi},
      ],
    });
  });

  it('should be created', () => {
    const service: CreateEstimateResolverService = TestBed.inject(CreateEstimateResolverService);
    expect(service).toBeTruthy();
  });

  it('should load the customers projects if projects not already loaded', () => {
    const projectsApi = TestBed.inject(ProjectsApi);   
    projectsApi.selectedProject$ = of(<any>{id: 'ACC_123456'});
    jest.spyOn(projectsApi, 'isProjectsLoaded$', 'get').mockReturnValue(of(false));
    const loadCustomerSpy = jest.spyOn(projectsApi, 'loadCustomerProjects');

    const emits = [];
    const service = TestBed.inject(CreateEstimateResolverService);
    service.resolve(<any>{params: {projectId: 'ACC_123456'}}).subscribe((selectedProject) => {
      expect(loadCustomerSpy).toHaveBeenCalled();   
    });
  });

  it('should not load the customers projects if projects already loaded and select the project from the id passed in', () => {
    const projectsApi = TestBed.inject(ProjectsApi);   
    projectsApi.selectedProject$ = of(<any>{id: 'ACC_123456'});
    jest.spyOn(projectsApi, 'isProjectsLoaded$', 'get').mockReturnValue(of(true));
    jest.spyOn(projectsApi, 'loadCustomerProjects');
    jest.spyOn(projectsApi, 'selectProject');

    const service = TestBed.inject(CreateEstimateResolverService);
    service.resolve(<any>{params: {projectId: 'ACC_123456'}}).subscribe((selectedProject) => {
      expect(projectsApi.loadCustomerProjects).not.toHaveBeenCalled();
      expect(projectsApi.selectProject).toHaveBeenCalledWith('ACC_123456');
    });
  });
 
});
