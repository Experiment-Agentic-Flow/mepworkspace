import { ProjectsActions } from '@hcworkspace/shared/projects/data-access';
import { TestBed } from '@angular/core/testing';
import { BomModel } from '@hcworkspace/cxui/procurement-projects/model';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as CxuiProjectsActions from './projects.actions';
import { CxuiProjectsFacade } from './projects.facade';
import { ProjectsPartialState } from './projects.reducer';
import { projectsQuery } from './projects.selectors';

describe('ProjectsFacade', () => {
  let store: MockStore<ProjectsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CxuiProjectsFacade, provideMockStore()],
    });
    store = TestBed.inject(Store) as MockStore<ProjectsPartialState>;
  });

  it('should be created', () => {
    const projectsFacade = TestBed.inject(CxuiProjectsFacade);
    expect(projectsFacade).toBeTruthy();
  });

  describe('myDistributors$', () => {
    it('should return list of my distributors', () => {
      const dummyDistributors: Distributor[] = <any>[
        {
          distributorId: '1',
          distributorName: 'Distributor one',
        },
        {
          distributorId: '2',
          distributorName: 'Distributor two',
        },
      ];

      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === projectsQuery.getMyDistributors) {
          return of(dummyDistributors);
        }
        return EMPTY;
      });

      const facade = new CxuiProjectsFacade(store);
      let myDistributors = [];
      facade.myDistributors$.subscribe((distributors) => (myDistributors = distributors));

      expect(myDistributors).toEqual(dummyDistributors);
    });
  });

  describe('loadMyDistributors', () => {
    it('should dispatch an action to load my distributors', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(CxuiProjectsFacade);
      subject.loadProjectDistributors([]);

      expect(storeMock.dispatch).toHaveBeenCalledWith(CxuiProjectsActions.loadProjectDistributors([]));
    });
  });

  describe('boms', () => {
    it('should dispatch an action to load boms', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(CxuiProjectsFacade);

      subject.loadBoms("id");

      expect(storeMock.dispatch).toHaveBeenCalledWith(CxuiProjectsActions.loadBoms("id"));
    });

    it('should return list of boms', () => {
      const bomList: BomModel[] = [
        {
          bomName: 'test BOM',
          bomDescription: 'Description of the test BOM',
          sourceType: 'Estimation MEP',
          createDate: new Date(),
          createdBy: 'John',
          lastUpdatedDate: new Date(),
          projectId: null,
        },
        {
          bomName: 'BOM 1234',
          bomDescription: 'wonderful serenity',
          sourceType: 'Estimation MEP',
          createDate: new Date(),
          createdBy: 'Caroline',
          lastUpdatedDate: new Date(),
          projectId: null,
        },
      ];
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === projectsQuery.getBoms) {
          return of(bomList);
        }
        return EMPTY;
      });
      const facade = new CxuiProjectsFacade(store);
      let expectedBoms = [];

      facade.boms$.subscribe((boms) => (expectedBoms = boms));

      expect(expectedBoms).toEqual(bomList);
    });
  });

  describe('distributorDeleted', () => {
    it('should dispatch an action to projectDistributorDeleted', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(CxuiProjectsFacade);
      subject.deleteProjectDistributor('relationshipId');

      expect(storeMock.dispatch).toHaveBeenCalledWith(CxuiProjectsActions.deleteProjectDistributor('relationshipId'));
    });
  });

  describe('getProject', () => {
    it('should dispatch an action to getProject', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(CxuiProjectsFacade);
      subject.getProject('projectId');

      expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.getProject('projectId'));
    });
  });
});
