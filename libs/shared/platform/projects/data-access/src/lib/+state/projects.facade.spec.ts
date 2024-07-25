import { TestBed } from '@angular/core/testing';
import {
  AddressRequest,
  AddressResponse,
  ProjectStatus,
  SaveProjectConfig,
} from '@hcworkspace/shared/platform/projects/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { ReplaySubject } from 'rxjs';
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
    address: undefined,
    loaded: false,
    deletedProjectsIds: [],
    permissionDeniedProjectsIds: [],
  };

  let actions$: ReplaySubject<Action>;
  let store: MockStore<ProjectsPartialState>;
  let projectsService: ProjectsService;
  let projectsFacade: ProjectsFacade;

  beforeEach(() => {
    projectsService = MockService(ProjectsService);

    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [
        ProjectsFacade,
        provideMockStore({ initialState }),
        provideMockActions(() => actions$),
        { provide: ProjectsService, useValue: projectsService },
      ],
    });

    projectsFacade = TestBed.inject(ProjectsFacade);
    store = TestBed.inject(Store) as MockStore<ProjectsPartialState>;
    store.dispatch = jest.fn(() => 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    expect(projectsFacade).toBeTruthy();
  });

  it('loadCustomerProjects should dispatch a loadProjects action', () => {
    projectsFacade.loadCustomerProjects();

    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.loadProjects());
  });

  it('setCustomersConnectLicenseId should dispatch a setCustomersConnectLicenseId action', () => {
    projectsFacade.setCustomersConnectLicenseId('ACC_123', 'SKU_TEST');

    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectsActions.setCustomersConnectLicenseId({ accountId: 'ACC_123', productSku: 'SKU_TEST' })
    );
  });

  it('createProject should dispatch a createProject action', () => {
    const mockPayload: SaveProjectConfig = { project: <any>{ name: 'New Project' }, usersToAdd: null };

    projectsFacade.createProject(mockPayload);

    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.createProject(mockPayload));
  });

  it('editProject should dispatch an editProject action', () => {
    const mockPayload: SaveProjectConfig = {
      project: <any>{ name: 'Edit Project' },
      usersToAdd: null,
      usersToRemove: null,
    };

    projectsFacade.editProject(mockPayload);

    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.editProject(mockPayload));
  });

  it('deleteProject should dispatch a deleteProject action', () => {
    projectsFacade.deleteProject('123456');

    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.deleteProject('123456'));
  });

  it('getProject should dispatch a getProject action', () => {
    const projectId = 'projectId';

    projectsFacade.getProject(projectId);

    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.getProject(projectId));
  });

  it('selectProject should dispatch a selectProject action', () => {
    projectsFacade.selectProject('123456');

    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.selectProject('123456'));
  });

  it('resetSelectedProject should dispatch a resetSelectedProject action', () => {
    projectsFacade.resetSelectedProject();

    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.resetSelectedProject());
  });

  it('loadUsersForProject should dispatch a loadUsersForProject action', () => {
    projectsFacade.loadUsersForProject('123456');

    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.loadUsersForProject({ projectId: '123456' }));
  });

  it('clearSelectedProjectUsers should dispatch a clearSelectedProjectUsers action', () => {
    projectsFacade.clearSelectedProjectUsers();

    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.clearSelectedProjectUsers());
  });

  it('createAddress should dispatch a createAddress action', () => {
    const mockCreateAddress = {
      address: 'address',
      city: 'city',
      country: 'country',
      postalCode: 'postal-code',
      stateProvince: 'state-province',
    } as AddressRequest;

    projectsFacade.createAddress(mockCreateAddress, 'testId');

    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectsActions.createAddress({ createAddressRequest: mockCreateAddress, projectId: 'testId' })
    );
  });

  it('createAddress should dispatch a createAddress action but project id should be autogenerated', () => {
    jest.spyOn(projectsFacade, 'generateUniqueId');
    const mockCreateAddress = {
      address: 'address',
      city: 'city',
      country: 'country',
      postalCode: 'postal-code',
      stateProvince: 'state-province',
    } as AddressRequest;

    projectsFacade.createAddress(mockCreateAddress);

    expect(projectsFacade.generateUniqueId).toHaveBeenCalledWith(12);
  });

  it('loadAddress should dispatch a loadAddress action', () => {
    const uuid = 'uuid';

    projectsFacade.loadAddress(uuid);

    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.loadAddress({ addressId: uuid }));
  });

  it('updateAddress should dispatch an updateAddress action', () => {
    const uuid = 'uuid';
    const mockUpdateAddress = {
      address: 'address',
      city: 'city',
      country: 'country',
      postalCode: 'postal-code',
      stateProvince: 'state-province',
    } as AddressRequest;

    projectsFacade.updateAddress(uuid, mockUpdateAddress, 'testProjId');

    expect(store.dispatch).toHaveBeenCalledWith(
      ProjectsActions.updateAddress({ uuid: uuid, updateAddressRequest: mockUpdateAddress, projectId: 'testProjId' })
    );
  });

  it('deleteAddress should dispatch an updateAddress action', () => {
    const uuid = 'uuid';

    projectsFacade.deleteAddress(uuid);

    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.deleteAddress({ uuid: uuid }));
  });

  describe('getFilesAndFolders', () => {
    it('should dispatch a getFilesAndFolders action', () => {
      projectsFacade.getFilesAndFolders();

      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.getFilesAndFolders());
    });
  });

  describe('getConnectLicenses', () => {
    it('should call getConnectLicenses method from projects service', () => {
      jest.spyOn(projectsService, 'getConnectLicenses');

      projectsFacade.getConnectLicenses();

      expect(projectsService.getConnectLicenses).toHaveBeenCalled();
    });
  });

  describe('ProjectsFacade Observables', () => {
    it('selectProject$ should return the selected projected', () => {
      const expectedProject = { id: 'expectedProject', rootId: 'expectedProjectRoot', name: 'expectedProjectName' };
      store.overrideSelector(projectsQuery.getSelectedProject, expectedProject);

      const emits = [];
      projectsFacade.selectedProject$.subscribe((project) => emits.push(project));

      expect(emits[0]).toEqual(expectedProject);
    });
  });

  describe('address$', () => {
    it('should return address', () => {
      const mockAddress = {
        address: {
          address1: 'address',
          city: 'city',
          country: 'country',
          postalCode: 'postalCode',
          address2: 'address2',
          stateProvince: 'stateProvince',
        },
      } as AddressResponse;
      store.overrideSelector(projectsQuery.getAddress, mockAddress);

      const emits = [];
      projectsFacade.address$.subscribe((address) => emits.push(address));

      expect(emits[0]).toEqual(mockAddress);
    });
  });

  describe('isCreatedAddressSuccess$', () => {
    it('should capture create address success action', () => {
      const emits = [];
      projectsFacade.isCreatedAddressSuccess$.subscribe((success) => emits.push(success));

      actions$.next(ProjectsActions.createAddressSuccess({ addressId: '1' }));

      expect(emits[0]).toEqual(ProjectsActions.createAddressSuccess({ addressId: '1' }));
    });
  });

  describe('isCreatedAddressFailure$', () => {
    it('should capture create address failure action', () => {
      const emits = [];
      projectsFacade.isCreatedAddressFailure$.subscribe((failure) => emits.push(failure));

      actions$.next(ProjectsActions.createAddressFailure({ errorMessage: 'error' }));

      expect(emits[0]).toEqual(ProjectsActions.createAddressFailure({ errorMessage: 'error' }));
    });
  });

  describe('generateUniqueId', () => {
    it('should generate an ID of the specified length', () => {
      const length = 10;
      const id = projectsFacade.generateUniqueId(length);
      expect(id.length).toBe(length);
    });

    it('should only contain valid characters', () => {
      const length = 15;
      const id = projectsFacade.generateUniqueId(length);
      const validCharacters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

      for (let i = 0; i < id.length; i++) {
        expect(validCharacters).toContain(id.charAt(i));
      }
    });

    it('should generate different IDs for consecutive calls', () => {
      const length = 8;
      const id1 = projectsFacade.generateUniqueId(length);
      const id2 = projectsFacade.generateUniqueId(length);
      expect(id1).not.toBe(id2);
    });
  });
});
