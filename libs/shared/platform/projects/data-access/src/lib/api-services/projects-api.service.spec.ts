import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as ProjectsActions from '../+state/projects.actions';
import { projectsQuery } from '../+state/projects.selectors';
import { ProjectsApiService } from './projects-api.service';

describe('ProjectsApiService', () => {
  let store: MockStore;
  let projectsApiService: ProjectsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProjectsApiService, provideMockStore()],
    });
    store = TestBed.inject(MockStore);
    projectsApiService = TestBed.inject(ProjectsApiService);

    store.dispatch = jest.fn(() => 'dispatch');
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

  describe('allUserProjects$', () => {
    it('should provide the current state for allUserProjects', (done) => {
      const allUserProjects = [];
      store.overrideSelector(projectsQuery.getAllProjects, allUserProjects);

      projectsApiService.allUserProjects$.subscribe((result) => {
        expect(result).toEqual(allUserProjects);
        done();
      });
    });
  });
});
