import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { SharedProjectsDesktopUiProjectsFacade as ProjectsFacade } from '@hcworkspace/spdui/projects/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import { ProjectsResolverService } from './projects-resolver.service';

describe('ProjectsResolverService', () => {
  let actions$: Subject<any>;

  const storeStub = {
    dispatch() {},
  };

  const projectsFacadeStub = <any>{
    loadCustomerProjects() {},
    deleteProject() {},
    selectProject() {},
  };

  beforeEach(() => {
    actions$ = new Subject();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ProjectsResolverService,
        { provide: Store, useFactory: () => storeStub },
        {
          provide: ProjectsFacade,
          useFactory: () => MockService(ProjectsFacade, projectsFacadeStub),
        },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const service: ProjectsResolverService = TestBed.inject(ProjectsResolverService);
    expect(service).toBeTruthy();
  });

  it('should call loadCustomerProjects on the projects facade', () => {
    const projectsFacade = TestBed.inject(ProjectsFacade);
    const loadCustomerSpy = spyOn(projectsFacade, 'loadCustomerProjects');

    const emits = [];
    const service = TestBed.inject(ProjectsResolverService);
    service.resolve().subscribe((projects) => emits.push(projects));

    expect(loadCustomerSpy).toHaveBeenCalled();
  });

  it('should provide true on action loadUserProjectsSuccess', () => {
    // Arrange
    const service = TestBed.inject(ProjectsResolverService);

    const emits = [];
    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));

    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));
    // Act
    actions$.next(ProjectsActions.loadProjectsSuccess({ projects: [] }));

    // Assert
    expect(emits[0]).toEqual(true);
  });

  it('should provide false on action loadProjectsFailure', () => {
    // Arrange
    const service = TestBed.inject(ProjectsResolverService);

    const emits = [];
    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));

    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));
    // Act
    actions$.next(ProjectsActions.loadProjectsFailure({ errorMessage: '' }));

    // Assert
    expect(emits[0]).toEqual(false);
  });
});
