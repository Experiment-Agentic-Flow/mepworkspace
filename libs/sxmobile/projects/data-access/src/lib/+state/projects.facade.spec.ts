import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { SxmobileProjectsFacade } from './projects.facade';
import { ProjectsPartialState } from './projects.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ProjectsActions from './projects.actions';

describe('ProjectsFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<ProjectsPartialState>;
  let projectsFacade: SxmobileProjectsFacade;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [SxmobileProjectsFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<ProjectsPartialState>;
    projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    expect(projectsFacade).toBeTruthy();
  });

  it('loadProjects should dispatch a loadProjects action', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.loadProjects(1, 1);

    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.loadProjects({ pageNumber: 1, pageSize: 1 }));
  });

  it('should dispatch an action to refresh projects from state', () => {
    const storeMock = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

    const subject = TestBed.inject(SxmobileProjectsFacade);
    subject.refreshProjects();

    expect(dispatchSpy).toHaveBeenCalledWith(ProjectsActions.refreshProjects());
  });

  describe('setProjectBreadcrumbs', () => {
    it('should dispatch an action to set projects breadcrumbs', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn(() => 'dispatch');

      const subject = TestBed.inject(SxmobileProjectsFacade);
      subject.setProjectBreadcrumbs([{ name: 'project', path: '/project' }]);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ProjectsActions.setProjectsBreadcrumbs({ projectBreadcrumbs: [{ name: 'project', path: '/project' }] })
      );
    });
  });

  describe('addNewBreadcrumb', () => {
    it('should dispatch an action to add new breadcrumb', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn(() => 'dispatch');
      const subject = TestBed.inject(SxmobileProjectsFacade);
      subject.addNewBreadcrumb({ name: 'projects', path: '/projects' });

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        ProjectsActions.addNewBreadcrumb({ projectBreadcrumb: { name: 'projects', path: '/projects' } })
      );
    });
  });

  describe('projectBreadcrumbsChanged', () => {
    it('should dispatch an action to change breadcrumbs', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn(() => 'dispatch');

      const subject = TestBed.inject(SxmobileProjectsFacade);
      subject.projectBreadcrumbsChanged(2);

      expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.projectsBreadcrumbsChanged({ index: 2 }));
    });
  });

  describe('refreshPresetLists', () => {
    it('should dispatch an action to refresh preset lists from state', () => {
      const storeMock = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(SxmobileProjectsFacade);
      subject.refreshPresetLists();

      expect(dispatchSpy).toHaveBeenCalledWith(ProjectsActions.refreshPresetLists());
    });
  });

  describe('refreshPurchaseLists', () => {
    it('should dispatch an action to refresh purchase lists from state', () => {
      const storeMock = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(SxmobileProjectsFacade);
      subject.refreshPurchaseLists();

      expect(dispatchSpy).toHaveBeenCalledWith(ProjectsActions.refreshPurchaseLists());
    });
  });

  describe('loadPresetLists', () => {
    it('should dispatch a loadPresetLists action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.loadPresetLists(1, 1);

      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.loadPresetLists({ pageNumber: 1, pageSize: 1 }));
    });
  });

  describe('loadPurchaseLists', () => {
    it('should dispatch a loadPurchaseLists action', () => {
      const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
      projectsFacade.loadPurchaseLists(1, 1);

      expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.loadPurchaseLists({ pageNumber: 1, pageSize: 1 }));
    });
  });
});
