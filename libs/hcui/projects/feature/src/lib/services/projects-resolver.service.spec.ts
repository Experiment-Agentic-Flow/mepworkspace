import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { loadProjectsFailure, loadProjectsSuccess, ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { StateService } from '../application-services/state.service';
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
        { provide: StateService, useFactory: () => MockService(StateService, stateServiceStub) },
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
    const setCustomersSpy = spyOn(projectsFacade, 'setCustomersConnectLicenseId');
    const loadCustomerSpy = spyOn(projectsFacade, 'loadCustomerProjects');

    const emits = [];
    const service = TestBed.inject(ProjectsResolverService);
    service.resolve().subscribe((projects) => emits.push(projects));

    expect(setCustomersSpy).toHaveBeenCalledWith('ACC_123456', 'TEST-SKU');
    expect(loadCustomerSpy).toHaveBeenCalledWith('ACC_123456');
  });

  it('should provide true on action loadUserProjectsSuccess', () => {
    // Arrange
    const service = TestBed.inject(ProjectsResolverService);

    const emits = [];
    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));

    service.resolve().subscribe((hasOrphans) => emits.push(hasOrphans));
    // Act
    actions$.next(loadProjectsSuccess({ projects: [] }));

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
    actions$.next(loadProjectsFailure({ errorMessage: '' }));

    // Assert
    expect(emits[0]).toEqual(false);
  });

  it('null license', () => {
    const projectsFacade = TestBed.inject(ProjectsFacade);
    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.license$ = of(null);

    const setCustomersSpy = spyOn(projectsFacade, 'setCustomersConnectLicenseId');
    const loadCustomerSpy = spyOn(projectsFacade, 'loadCustomerProjects');

    const emits = [];
    const service = TestBed.inject(ProjectsResolverService);
    service.resolve().subscribe((projects) => emits.push(projects));

    expect(setCustomersSpy).toHaveBeenCalled();
    expect(loadCustomerSpy).toHaveBeenCalled();
  });
});
