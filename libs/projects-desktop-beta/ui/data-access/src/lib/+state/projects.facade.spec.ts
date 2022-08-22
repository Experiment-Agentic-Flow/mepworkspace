import { ProjectsActions } from '@hcworkspace/shared/projects/data-access';
import { TestBed } from '@angular/core/testing';
import { BomModel } from '@hcworkspace/projects-desktop-beta/ui/model';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as projects-desktop-betaProjectsActions from './projects.actions';
import { projects-desktop-betaProjectsFacade } from './projects.facade';
import { ProjectsPartialState } from './projects.reducer';
import { projectsQuery } from './projects.selectors';

describe('ProjectsFacade', () => {
  let store: MockStore<ProjectsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [projects-desktop-betaProjectsFacade, provideMockStore()],
    });
    store = TestBed.inject(Store) as MockStore<ProjectsPartialState>;
  });

  it('should be created', () => {
    const projectsFacade = TestBed.inject(projects-desktop-betaProjectsFacade);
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

      const facade = new projects-desktop-betaProjectsFacade(store);
      let myDistributors = [];
      facade.myDistributors$.subscribe((distributors) => (myDistributors = distributors));

      expect(myDistributors).toEqual(dummyDistributors);
    });
  });

  describe('loadMyDistributors', () => {
    it('should dispatch an action to load my distributors', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(projects-desktop-betaProjectsFacade);
      subject.loadProjectDistributors([]);

      expect(storeMock.dispatch).toHaveBeenCalledWith(projects-desktop-betaProjectsActions.loadProjectDistributors([]));
    });
  });

  describe('BOMs', () => {
    it('should dispatch an action to load BOMs', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(projects-desktop-betaProjectsFacade);

      subject.loadBoms('id');

      expect(storeMock.dispatch).toHaveBeenCalledWith(projects-desktop-betaProjectsActions.loadBoms('id'));
    });

    it('should return list of BOMs', () => {
      const bomList: BomModel[] = [
        {
          name: 'test BOM',
          description: 'Description of the test BOM',
          applicationName: 'MEP',
          createDate: new Date(),
          createdBy: 'John',
          lastUpdatedDate: new Date(),
          projectId: null,
        },
        {
          name: 'BOM 1234',
          description: 'wonderful serenity',
          applicationName: 'MEP',
          createDate: new Date(),
          createdBy: 'Caroline',
          lastUpdatedDate: new Date(),
          projectId: null,
        },
      ] as any[];
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === projectsQuery.getBoms) {
          return of(bomList);
        }
        return EMPTY;
      });
      const facade = new projects-desktop-betaProjectsFacade(store);
      let expectedBoms = [];

      facade.boms$.subscribe((boms) => (expectedBoms = boms));

      expect(expectedBoms).toEqual(bomList);
    });
  });

  describe('distributorDeleted', () => {
    it('should dispatch an action to projectDistributorDeleted', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(projects-desktop-betaProjectsFacade);
      subject.deleteProjectDistributor('relationshipId');

      expect(storeMock.dispatch).toHaveBeenCalledWith(projects-desktop-betaProjectsActions.deleteProjectDistributor('relationshipId'));
    });
  });

  describe('getProject', () => {
    it('should dispatch an action to getProject', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(projects-desktop-betaProjectsFacade);
      subject.getProject('projectId');

      expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.getProject('projectId'));
    });
  });

  describe('Selected BOM', () => {
    it('should dispatch an action that BOM was selected', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(projects-desktop-betaProjectsFacade);
      const selectedBom = { name: 'selectedBom' } as any;
      subject.bomSelected(selectedBom);

      expect(storeMock.dispatch).toHaveBeenCalledWith(projects-desktop-betaProjectsActions.bomSelected(selectedBom));
    });

    it('should expose the currently selected BOM state', () => {
      const selectedBom = { name: 'selectedBom' } as any;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(projectsQuery.getSelectedBom, selectedBom);

      const subject = TestBed.inject(projects-desktop-betaProjectsFacade);

      const emits = [];
      subject.selectedBom$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(selectedBom);
    });
  });

  describe('BOM unloaded', () => {
    it('should dispatch an action that BOM was unloaded', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(projects-desktop-betaProjectsFacade);

      subject.bomUnloaded();

      expect(storeMock.dispatch).toHaveBeenCalledWith(projects-desktop-betaProjectsActions.bomUnloaded());
    });
  });
});
