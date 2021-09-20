import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as ProjectsActions from './projects.actions';
import { ProjectsPartialState, ProjectsState } from './projects.reducer';
import { ProjectsFacade } from './projects.facade';
import { ProjectStatus } from '@hcworkspace/hcui/projects/model';
import { projectsQuery } from './projects.selectors';
import { of } from 'rxjs';

describe('ProjectsFacade', () => {
  const initialState: ProjectsState = {
    projects: [],
    projectStatus: ProjectStatus.Undefined,
    selectedProjectId: undefined,
    connectLicenseId: '',
  };

  let store: MockStore<ProjectsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProjectsFacade, provideMockStore({ initialState })],
    });

    store = TestBed.inject(Store) as MockStore<ProjectsPartialState>;
  });

  it('should be created', () => {
    const subject = TestBed.inject(ProjectsFacade);
    expect(subject).toBeTruthy();
  });

  it('loadCustomerProjects should dispatch a loadUserProjects action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);

    subject.loadCustomerProjects('asdf');

    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.loadUserProjects({ accountId: 'asdf' }));
  });

  it('setCustomersConnectLicenseId should dispatch a setCustomersConnectLicenseId action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);

    subject.setCustomersConnectLicenseId('ACC_123');

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ProjectsActions.setCustomersConnectLicenseId({ accountId: 'ACC_123' })
    );
  });

  it('createProject should dispatch a createProject action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);

    subject.createProject({ name: 'New Project' });

    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.createProject(<any>{ name: 'New Project' }));
  });

  it('editProject should dispatch an editProject action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);

    subject.editProject({ name: 'New Project' });

    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.editProject(<any>{ name: 'New Project' }));
  });

  it('deleteProject should dispatch a deleteProject action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);

    subject.deleteProject('123456');

    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.deleteProject('123456'));
  });

  it('selectProject should dispatch a selectProject action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);

    subject.selectProject('123456');

    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.selectProject('123456'));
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
