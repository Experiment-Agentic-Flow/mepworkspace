import { TestBed } from '@angular/core/testing';
import {
  AddressRequest,
  AddressResponse,
  ProjectStatus,
  SaveProjectConfig,
} from '@hcworkspace/shared/platform/projects/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of, ReplaySubject } from 'rxjs';
import { ProjectsService } from '../services/projects.service';
import * as ProjectsActions from './projects.actions';
import { ProjectsFacade } from './projects.facade';
import { ProjectsPartialState, ProjectsState } from './projects.reducer';
import * as ProjectsSelectors from './projects.selectors';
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
    address: undefined,
    loaded: false,
  };

  let actions$: ReplaySubject<any>;
  let store: MockStore<ProjectsPartialState>;
  let projectsService: ProjectsService;

  beforeEach(() => {
    projectsService = MockService(ProjectsService);
    spyOnAllFunctions(projectsService);

    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [
        ProjectsFacade,
        provideMockStore({ initialState }),
        provideMockActions(() => actions$),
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

  it('setProjectWithoutAccess should dispatch a setProjectWithoutAccess action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);

    subject.setProjectWithoutAccess('123456');

    expect(storeMock.dispatch).toHaveBeenCalledOnceWith(ProjectsActions.setProjectWithoutAccess('123456'));
  });

  it('resetSelectedProject should dispatch a resetSelectedProject action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);

    subject.resetSelectedProject();

    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.resetSelectedProject());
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

  it('createAddress should dispatch a createAddress action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);
    const mockCreateAddress = {
      address: 'address',
      city: 'city',
      country: 'country',
      postalCode: 'postal-code',
    } as AddressRequest;

    subject.createAddress(mockCreateAddress);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ProjectsActions.createAddress({ createAddressRequest: mockCreateAddress })
    );
  });

  it('loadAddress should dispatch a loadAddress action', () => {
    const uuid = 'uuid';
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);

    subject.loadAddress(uuid);

    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.loadAddress({ uuid: uuid }));
  });

  it('updateAddress should dispatch an updateAddress action', () => {
    const uuid = 'uuid';
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);
    const mockUpdateAddress = {
      address: 'address',
      city: 'city',
      country: 'country',
      postalCode: 'postal-code',
    } as AddressRequest;

    subject.updateAddress(uuid, mockUpdateAddress);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ProjectsActions.updateAddress({ uuid: uuid, updateAddressRequest: mockUpdateAddress })
    );
  });

  it('deleteAddress should dispatch an updateAddress action', () => {
    const uuid = 'uuid';
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);

    subject.deleteAddress(uuid);

    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.deleteAddress({ uuid: uuid }));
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

  describe('isCreatedAddressSuccess$', () => {
    it('should capture create address success action', () => {
      const subject = TestBed.inject(ProjectsFacade);
      const emits = [];
      subject.isCreatedAddressSuccess$.subscribe((success) => emits.push(success));

      actions$.next(ProjectsActions.createAddressSuccess({ uuid: '1' }));

      expect(emits[0]).toEqual(ProjectsActions.createAddressSuccess({ uuid: '1' }));
    });
  });

  describe('isCreateOrdersFailure$', () => {
    it('should capture create address failure action', () => {
      const subject = TestBed.inject(ProjectsFacade);
      const emits = [];
      subject.isCreatedAddressFailure$.subscribe((failure) => emits.push(failure));

      actions$.next(ProjectsActions.createAddressFailure({ errorMessage: 'error' }));

      expect(emits[0]).toEqual(ProjectsActions.createAddressFailure({ errorMessage: 'error' }));
    });
  });

  describe('address$', () => {
    it('should return address', () => {
      const store = TestBed.inject(Store);
      const mockAddress = {
        address: 'address',
        city: 'city',
        country: 'country',
        postalCode: 'postalCode',
      } as AddressResponse;

      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === ProjectsSelectors.projectsQuery.getAddress) {
          return of(mockAddress);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(ProjectsFacade);
      const emits = [];
      subject.address$.subscribe((address) => emits.push(address));

      expect(emits[0]).toEqual(mockAddress);
    });
  });
});
