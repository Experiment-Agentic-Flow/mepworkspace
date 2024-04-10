import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ProjectsApiService } from './projects-api.service';
import { TestBed } from '@angular/core/testing';
import { projectsQuery } from '../+state/projects.selectors';
import * as ProjectsActions from '../+state/projects.actions';

describe('ProjectsApiService', () => {
  let store: MockStore;
  let projectsApiService: ProjectsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProjectsApiService, provideMockStore()],
    });
    store = TestBed.inject(MockStore);
    projectsApiService = TestBed.inject(ProjectsApiService);
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('deletedProjectsIds$', () => {
    it('should provide the current state for deletedProjectsIds to know which projects associated with opened estimates are deleted in Connect', () => {
      const deletedProjectsIds = ['id1', 'id2'];
      store.overrideSelector(projectsQuery.getDeletedProjectsIds, deletedProjectsIds);

      const emits = [];
      projectsApiService.deletedProjectsIds$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(deletedProjectsIds);
    });
  });

  describe('resetSelectedProject$', () => {
    it('should reset the selected project', () => {
      store.dispatch = jasmine.createSpy('dispatch');

      projectsApiService.resetSelectedProject();

      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.resetSelectedProject());
    });
  });

  describe('setProjectWithoutAccess', () => {
    it('should set a project without access in state', () => {
      store.dispatch = jasmine.createSpy('dispatch');      
  
      projectsApiService.setProjectWithoutAccess('testId');
  
      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.setProjectWithoutAccess('testId'));
    });
  });
});
