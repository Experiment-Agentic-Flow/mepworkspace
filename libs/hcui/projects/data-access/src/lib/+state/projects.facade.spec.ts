import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { HcuiProjectsFacade } from './projects.facade';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import * as HcuiProjectsActions from './projects.actions';
import { projectsQuery } from './projects.selectors';
import { ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';

describe('ProjectsFacade', () => {
  let store: MockStore;
  let actions$: ReplaySubject<any>;
  let projectsService: ProjectsService;
  let projectsFacade: HcuiProjectsFacade;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        HcuiProjectsFacade,
        provideMockStore(),
        provideMockActions(() => actions$),
        { provide: ProjectsService, useValue: projectsService },
      ],
    });

    store = TestBed.inject(MockStore);
    projectsFacade = TestBed.inject(HcuiProjectsFacade);
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    expect(projectsFacade).toBeTruthy();
  });

  [true, false].forEach((hasProjectDeletedError) => {
    it('hasProjectDeletedError$ should return hasProjectDeletedError', () => {
      store.overrideSelector(projectsQuery.getHasProjectDeletedError, hasProjectDeletedError);

      const emits = [];
      projectsFacade.hasProjectDeletedError$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(hasProjectDeletedError);
    });
  });

  [true, false].forEach((isProjectDeleted) => {
    it('isProjectDeleted$ should return isProjectDeleted', () => {
      store.overrideSelector(projectsQuery.getIsProjectDeleted, isProjectDeleted);

      const emits = [];
      projectsFacade.isProjectDeleted$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(isProjectDeleted);
    });
  });

  it('setProjectDeletedError should dispatch a setProjectDeletedError action', () => {
    store.dispatch = jasmine.createSpy('dispatch');

    projectsFacade.setProjectDeletedError(true);

    expect(store.dispatch).toHaveBeenCalledWith(HcuiProjectsActions.setProjectDeletedError(true));
  });
});
