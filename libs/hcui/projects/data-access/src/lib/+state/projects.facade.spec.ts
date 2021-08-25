import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as ProjectsActions from './projects.actions';
import { ProjectsPartialState, ProjectsState } from './projects.reducer';
import { ProjectsFacade } from './projects.facade';

describe('ProjectsFacade', () => {
  const initialState: ProjectsState = {
    projects: []
  };

  let store: MockStore<ProjectsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProjectsFacade, provideMockStore({ initialState })],
    });

    store = TestBed.inject(Store) as MockStore<ProjectsPartialState>;
  });

  it('should be created', () => {
    const subject = TestBed.inject(ProjectsFacade);
    expect(subject).toBeTruthy();
  });

  it('loadCustomerProjects should dispatch a loadUserProjects action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(ProjectsFacade);

    subject.loadCustomerProjects();

    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsActions.loadUserProjects());
  });
});
