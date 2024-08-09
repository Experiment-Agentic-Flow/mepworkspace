import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProjectsActions, ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { StateService as ProjectSharedFeatureStateServiceInterface } from '../application-services/state.service';
import { ProjectsResolverService } from './projects-resolver.service';

describe('ProjectsResolverService', () => {
  let actions$: Subject<any>;

  const storeStub = {
    dispatch() {},
  };

  const projectsFacadeStub = <any>{
    loadCustomerProjects() {},
    setCustomersConnectLicenseId() {},
    deleteProject() {},
    selectProject() {},
  };

  const stateServiceStub = {
    license$: of({ accountId: 'ACC_123456', productSku: 'TEST-SKU' }),
  };

  beforeEach(() => {
    actions$ = new Subject();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ProjectsResolverService,
        {
          provide: ProjectSharedFeatureStateServiceInterface,
          useFactory: () => MockService(ProjectSharedFeatureStateServiceInterface, stateServiceStub),
        },
        { provide: Store, useFactory: () => storeStub },
        { provide: ProjectsFacade, useFactory: () => MockService(ProjectsFacade, projectsFacadeStub) },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const service: ProjectsResolverService = TestBed.inject(ProjectsResolverService);
    expect(service).toBeTruthy();
  });

  it('should get the users license then call setCustomersConnectLicenseId and loadCustomerProjects on the projects facade', () => {
    const projectsFacade = TestBed.inject(ProjectsFacade);
    const setCustomersSpy = jest.spyOn(projectsFacade, 'setCustomersConnectLicenseId');
    const loadCustomerSpy = jest.spyOn(projectsFacade, 'loadCustomerProjects');

    const emits = [];
    const service = TestBed.inject(ProjectsResolverService);
    service.resolve().subscribe((projects) => emits.push(projects));

    expect(setCustomersSpy).toHaveBeenCalledWith('ACC_123456', 'TEST-SKU');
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
