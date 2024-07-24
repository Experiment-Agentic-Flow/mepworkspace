import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SxmobileProjectsActions } from '@hcworkspace/sxmobile/projects/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import { ProjectsResolverService } from './projects-resolver.service';
import { SxmobileProjectsFacade } from "@hcworkspace/sxmobile/projects/data-access";
import { Paginated, ProcurementProject } from "@hcworkspace/sxmobile/projects/model";

describe('ProjectsResolverService', () => {
  let actions$: Subject<any>;

  const storeStub = {
    dispatch() {},
  };

  const projectsFacadeStub = <any>{
    loadProjects() {},
  };

  beforeEach(() => {
    actions$ = new Subject();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ProjectsResolverService,
        { provide: Store, useFactory: () => storeStub },
        { provide: SxmobileProjectsFacade, useFactory: () => MockService(SxmobileProjectsFacade, projectsFacadeStub) },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const service: ProjectsResolverService = TestBed.inject(ProjectsResolverService);
    expect(service).toBeTruthy();
  });

  it('should loadProjects on the projects facade', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    const loadProjectsSpy = jest.spyOn(projectsFacade, 'loadProjects');

    const emits = [];
    const service = TestBed.inject(ProjectsResolverService);
    service.resolve().subscribe((projects) => emits.push(projects));

    expect(loadProjectsSpy).toHaveBeenCalled();
  });

  it('should provide true on action loadUserProjectsSuccess', () => {
    // Arrange
    const service = TestBed.inject(ProjectsResolverService);

    const emits = [];
    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));

    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));
    // Act
    actions$.next(SxmobileProjectsActions.loadProjectsSuccess({ projects: {items: []} as Paginated<ProcurementProject>}));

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
    actions$.next(SxmobileProjectsActions.loadProjectsFailure({ errorMessage: '' }));

    // Assert
    expect(emits[0]).toEqual(false);
  });
});
