import { TestBed } from '@angular/core/testing';
import { ProjectStatus, SaveProjectConfig } from '@hcworkspace/shared/platform/projects/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ProjectsService } from '../services/projects.service';
import * as ProjectsActions from './projects.actions';
import { ProjectsFacade } from './projects.facade';
import { ProjectsPartialState, ProjectsState } from './projects.reducer';
import { projectsQuery } from './projects.selectors';

describe('ProjectsFacade', () => {
  const initialState: ProjectsState = {
    projects: [],
    projectStatus: ProjectStatus.Undefined,
    selectedProjectId: undefined,
    connectLicenseId: '',
    selectedProjectUsers: undefined,
    selectedProject: undefined,
    filesAndFolders: [],
  };

  let store: MockStore<ProjectsPartialState>;
  let projectsService: ProjectsService;

  beforeEach(() => {
    projectsService = MockService(ProjectsService);
    spyOnAllFunctions(projectsService);

    TestBed.configureTestingModule({
      providers: [
        ProjectsFacade,
        provideMockStore({ initialState }),
        { provide: ProjectsService, useValue: projectsService },
      ],
    });

    store = TestBed.inject(Store) as MockStore<ProjectsPartialState>;
  });

  it('should be created', () => {
    const subject = TestBed.inject(ProjectsFacade);
    expect(subject).toBeTruthy();
  });

  it('loadCustomerProjects should dispatch a loadProjects action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);

    subject.loadCustomerProjects();

    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.loadProjects());
  });

  it('setCustomersConnectLicenseId should dispatch a setCustomersConnectLicenseId action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);

    subject.setCustomersConnectLicenseId('ACC_123', 'SKU_TEST');

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ProjectsActions.setCustomersConnectLicenseId({ accountId: 'ACC_123', productSku: 'SKU_TEST' })
    );
  });

  it('createProject should dispatch a createProject action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);
    const mockPayload: SaveProjectConfig = { project: <any>{ name: 'New Project' }, usersToAdd: null };

    subject.createProject(mockPayload);

    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.createProject(mockPayload));
  });

  it('editProject should dispatch an editProject action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);
    const mockPayload: SaveProjectConfig = {
      project: <any>{ name: 'Edit Project' },
      usersToAdd: null,
      usersToRemove: null,
    };

    subject.editProject(mockPayload);

    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.editProject(mockPayload));
  });

  it('deleteProject should dispatch a deleteProject action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);

    subject.deleteProject('123456');

    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.deleteProject('123456'));
  });

  it('getProject should dispatch a getProject action', () => {
    const projectId = 'projectId';
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);

    subject.getProject(projectId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.getProject(projectId));
  });

  it('selectProject should dispatch a selectProject action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);

    subject.selectProject('123456');

    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.selectProject('123456'));
  });

  it('loadUsersForProject should dispatch a loadUsersForProject action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);

    subject.loadUsersForProject('123456');

    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.loadUsersForProject({ projectId: '123456' }));
  });

  it('clearSelectedProjectUsers should dispatch a clearSelectedProjectUsers action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);

    subject.clearSelectedProjectUsers();

    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.clearSelectedProjectUsers());
  });

  describe('getFilesAndFolders', () => {
    it('should dispatch a getFilesAndFolders action', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(ProjectsFacade);

      subject.getFilesAndFolders();

      expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.getFilesAndFolders());
    });
  });

  describe('getConnectLicenses', () => {
    it('should call getConnectLicenses method from projects service', () => {
      const subject = TestBed.inject(ProjectsFacade);

      subject.getConnectLicenses();

      expect(projectsService.getConnectLicenses).toHaveBeenCalled();
    });
  });

  describe('ProjectsFacade Observables', () => {
    it('selectProject$ should return the selected projected', () => {
      const expectedProject = { id: 'expectedProject', rootId: 'expectedProjectRoot', name: 'expectedProjectName' };
      const storeMock = TestBed.inject(Store);
      spyOn(storeMock, 'select').and.callFake((selector) => {
        if (selector === projectsQuery.getSelectedProject) {
          return of(expectedProject);
        }
      });
      const subject = TestBed.inject(ProjectsFacade);

      const emits = [];
      subject.selectedProject$.subscribe((project) => emits.push(project));
      expect(emits[0]).toEqual(expectedProject);
    });
  });
});
