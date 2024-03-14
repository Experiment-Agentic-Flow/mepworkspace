import { TestBed } from '@angular/core/testing';
import { ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { HcuiProjectsFacade } from './projects.facade';
import { projectsQuery } from './projects.selectors';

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

  [true, false].forEach((isProjectDeleted) => {
    it('isProjectDeleted$ should return isProjectDeleted', () => {
      store.overrideSelector(projectsQuery.getHasProjectDeletedError, isProjectDeleted);

      const emits = [];
      projectsFacade.isProjectDeleted$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(isProjectDeleted);
    });
  });
});
