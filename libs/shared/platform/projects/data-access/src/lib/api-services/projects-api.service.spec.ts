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

  describe('isProjectDeleted$', () => {
    [true, false].forEach((isProjectDeleted) => {
      it('should provide the current state for isProjectDeleted to know if the project is deleted in Connect', () => {
        store.overrideSelector(projectsQuery.getIsProjectDeleted, isProjectDeleted);

        const emits = [];
        projectsApiService.isProjectDeleted$.subscribe((result) => emits.push(result));

        expect(emits[0]).toEqual(isProjectDeleted);
      });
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
