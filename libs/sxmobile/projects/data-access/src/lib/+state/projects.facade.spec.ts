import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { SxmobileProjectsFacade } from './projects.facade';
import { ProjectsPartialState } from './projects.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ProjectsActions from "./projects.actions";

describe('ProjectsFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<ProjectsPartialState>;
  let projectsFacade: SxmobileProjectsFacade;

  beforeEach(() => {

    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [
        SxmobileProjectsFacade,
        provideMockStore(),
        provideMockActions(() => actions$)
      ],
    });

    store = TestBed.inject(Store) as MockStore<ProjectsPartialState>;
    projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    expect(projectsFacade).toBeTruthy();
  });

  it('loadProjects should dispatch a loadProjects action', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.loadProjects(1,1);

    expect(store.dispatch).toHaveBeenCalledWith(ProjectsActions.loadProjects({pageNumber: 1, pageSize: 1}));
  });

  it('should dispatch an action to refresh projects from state', () => {
    const storeMock = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

    const subject = TestBed.inject(SxmobileProjectsFacade);
    subject.refreshProjects();

    expect(dispatchSpy).toHaveBeenCalledWith(ProjectsActions.refreshProjects());
  });
});
