import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { SxmobileProjectsFacade } from './projects.facade';
import { ProjectsPartialState } from './projects.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ProjectsActions from './project.actions';

describe('ProjectsFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<ProjectsPartialState>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [SxmobileProjectsFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<ProjectsPartialState>;
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    expect(projectsFacade).toBeTruthy();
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
});
