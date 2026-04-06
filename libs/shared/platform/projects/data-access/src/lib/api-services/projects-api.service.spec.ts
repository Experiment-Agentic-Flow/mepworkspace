import { TestBed } from '@angular/core/testing';
import { FileProcessingStatus, Project } from '@hcworkspace/shared/platform/projects/model';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { firstValueFrom, of } from 'rxjs';
import * as ProjectsActions from '../+state/projects.actions';
import { ProjectsFacade } from '../+state/projects.facade';
import { projectsQuery } from '../+state/projects.selectors';
import { ProjectsService } from '../services/projects.service';
import { ProjectsApiService } from './projects-api.service';

describe('ProjectsApiService', () => {
  let store: MockStore;
  let projectsApiService: ProjectsApiService;
  let projectsFacade: ProjectsFacade;
  const projectsServiceMock = {
    getFileProcessingStatus: jest.fn() as any,
    getFileVersions: jest.fn() as any,
  } as ProjectsService;

  beforeEach(() => {
    projectsFacade = MockService(ProjectsFacade, {
      selectedProject$: of(<any>{ id: 'testId' }),
      filesAndFolders$: of(<any>{ id: 'F1' }),
      allUserProjects$: of([
        { id: '6789', name: 'Project1' },
        { id: '587269', name: 'Project2' },
      ] as Project[]),
    });

    TestBed.configureTestingModule({
      providers: [
        ProjectsApiService,
        provideMockStore(),
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: ProjectsService, useValue: projectsServiceMock },
      ],
    });
    store = TestBed.inject(MockStore);
    projectsApiService = TestBed.inject(ProjectsApiService);

    store.dispatch = jest.fn();
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('deletedProjectsIds$', () => {
    it('should provide the current state for deletedProjectsIds to know which projects associated with opened estimates are deleted in Connect', (done) => {
      const deletedProjectsIds = ['id1', 'id2'];
      store.overrideSelector(projectsQuery.getDeletedProjectsIds, deletedProjectsIds);

      projectsApiService.deletedProjectsIds$.subscribe((result) => {
        expect(result).toEqual(deletedProjectsIds);
        done();
      });
    });
  });

  describe('selectedProject$', () => {
    it('should return the selectedProject from the projects facade', (done) => {
      projectsApiService.selectedProject$.subscribe((result) => {
        expect(result).toEqual({ id: 'testId' });
        done();
      });
    });
  });

  describe('filesAndFolders$', () => {
    it('should return the filesAndFolders from the projects facade', (done) => {
      projectsApiService.filesAndFolders$.subscribe((result) => {
        expect(result).toEqual({ id: 'F1' });
        done();
      });
    });
  });

  describe('permissionDeniedProjectsIds$', () => {
    it('should provide the current state for permissionDeniedProjectsIds', (done) => {
      const permissionDeniedProjectsIds = ['id1', 'id2'];
      store.overrideSelector(projectsQuery.getPermissionDeniedProjectsIds, permissionDeniedProjectsIds);

      projectsApiService.permissionDeniedProjectsIds$.subscribe((result) => {
        expect(result).toEqual(permissionDeniedProjectsIds);
        done();
      });
    });
  });

  describe('getFilesAndFolders', () => {
    it('should call getFilesAndFolders on the projects facade', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      jest.spyOn(projectsFacade, 'getFilesAndFolders').mockImplementation(() => {});

      projectsApiService.getFilesAndFolders();

      expect(projectsFacade.getFilesAndFolders).toHaveBeenCalled();
    });
  });

  describe('resetSelectedProject$', () => {
    it('should reset the selected project', () => {
      projectsApiService.resetSelectedProject();

      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.resetSelectedProject());
    });
  });

  describe('setProjectWithoutAccess', () => {
    it('should set a project without access in state', () => {
      projectsApiService.setProjectWithoutAccess('testId');

      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.setProjectWithoutAccess('testId'));
    });
  });

  describe('loadCustomerProjects', () => {
    it('should call loadCustomerProjects on the projects facade', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      jest.spyOn(projectsFacade, 'loadCustomerProjects').mockImplementation(() => {});

      projectsApiService.loadCustomerProjects();

      expect(projectsFacade.loadCustomerProjects).toHaveBeenCalled();
    });
  });

  describe('selectProject', () => {
    it('should call selectProject on the projects facade', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      jest.spyOn(projectsFacade, 'selectProject').mockImplementation(() => {});

      projectsApiService.selectProject('123456');

      expect(projectsFacade.selectProject).toHaveBeenCalledWith('123456');
    });
  });

  describe('isProjectsLoaded$', () => {
    it('should provide the current state for isProjectsLoaded', (done) => {
      const isProjectsLoaded = true;
      store.overrideSelector(projectsQuery.getLoaded, isProjectsLoaded);

      projectsApiService.isProjectsLoaded$.subscribe((result) => {
        expect(result).toEqual(isProjectsLoaded);
        done();
      });
    });
  });

  describe('allProjects$', () => {
    it('should provide the current state for allProjects', (done) => {
      const allUserProjects = [];
      store.overrideSelector(projectsQuery.getAllProjects, allUserProjects);

      projectsApiService.allProjects$.subscribe((result) => {
        expect(result).toEqual(allUserProjects);
        done();
      });
    });
  });

  describe('allProjects', () => {
    it('should provide the current state for allProjects', () => {
      const allUserProjects = [{ id: '1', name: 'project1' } as Project];
      store.overrideSelector(projectsQuery.getAllProjects, allUserProjects);

      const result = projectsApiService.allProjects();

      expect(result).toEqual(allUserProjects);
    });
  });

  describe('getFileProcessingStatus', () => {
    it('should return the file processing status', async () => {
      const fileId = 'fileId';
      const expectedStatus = 100;
      (projectsServiceMock.getFileProcessingStatus as unknown as jest.SpyInstance).mockReturnValueOnce(
        of({ fileId, status: expectedStatus } as FileProcessingStatus)
      );

      const result = await firstValueFrom(projectsApiService.getFileProcessingStatus(fileId, 'trb'));

      expect(projectsServiceMock.getFileProcessingStatus).toHaveBeenCalledWith(fileId, 'trb');
      expect(result).toEqual({ fileId, status: expectedStatus });
    });
  });

  describe('allUserProjects$', () => {
    it('should provide allUserProjects', (done) => {
      projectsApiService.allUserProjects$.subscribe((result) => {
        expect(result).toEqual([
          { id: '6789', name: 'Project1' },
          { id: '587269', name: 'Project2' },
        ] as Project[]);
        done();
      });
    });
  });

  describe('getFileVersions', () => {
    it('should return the file versions from the projects service', async () => {
      const fileId = 'fileId123';
      const expectedVersions = [
        { id: fileId, versionId: 'v1', name: 'file.ifc', revision: 1 },
        { id: fileId, versionId: 'v2', name: 'file.ifc', revision: 2 },
      ];
      (projectsServiceMock.getFileVersions as unknown as jest.SpyInstance).mockReturnValueOnce(
        of(expectedVersions)
      );

      const result = await firstValueFrom(projectsApiService.getFileVersions(fileId));

      expect(projectsServiceMock.getFileVersions).toHaveBeenCalledWith(fileId);
      expect(result).toEqual(expectedVersions);
    });
  });
});
