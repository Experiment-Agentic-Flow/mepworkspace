import { ProjectsActions } from '@hcworkspace/shared/projects/data-access';
import { TestBed } from '@angular/core/testing';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as SharedProjectsDesktopUiProjectsActions from './projects.actions';
import { SharedProjectsDesktopUiProjectsFacade } from './projects.facade';
import { ProjectsPartialState } from './projects.reducer';
import { projectsQuery } from './projects.selectors';

describe('ProjectsFacade', () => {
  let store: MockStore<ProjectsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SharedProjectsDesktopUiProjectsFacade, provideMockStore()],
    });
    store = TestBed.inject(Store) as MockStore<ProjectsPartialState>;
  });

  it('should be created', () => {
    const projectsFacade = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
    expect(projectsFacade).toBeTruthy();
  });

  describe('myDistributors$', () => {
    it('should return list of my distributors', () => {
      const dummyDistributors: Distributor[] = [
        {
          distributorId: '1',
          distributorName: 'Distributor one',
        },
        {
          distributorId: '2',
          distributorName: 'Distributor two',
        },
      ] as any[];

      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === projectsQuery.getMyDistributors) {
          return of(dummyDistributors);
        }
        return EMPTY;
      });

      const facade = new SharedProjectsDesktopUiProjectsFacade(store);
      let myDistributors = [];
      facade.myDistributors$.subscribe((distributors) => (myDistributors = distributors));

      expect(myDistributors).toEqual(dummyDistributors);
    });
  });

  describe('loadMyDistributors', () => {
    it('should dispatch an action to load my distributors', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      subject.loadProjectDistributors([]);

      expect(storeMock.dispatch).toHaveBeenCalledWith(SharedProjectsDesktopUiProjectsActions.loadProjectDistributors([]));
    });
  });

  describe('distributorDeleted', () => {
    it('should dispatch an action to projectDistributorDeleted', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      subject.deleteProjectDistributor('relationshipId');

      expect(storeMock.dispatch).toHaveBeenCalledWith(SharedProjectsDesktopUiProjectsActions.deleteProjectDistributor('relationshipId'));
    });
  });

  describe('getProject', () => {
    it('should dispatch an action to getProject', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      subject.getProject('projectId');

      expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.getProject('projectId'));
    });
  });
});
