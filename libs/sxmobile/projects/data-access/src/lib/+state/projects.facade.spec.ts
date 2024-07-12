import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { SxmobileProjectsFacade } from './projects.facade';
import { ProjectsPartialState } from './projects.reducer';
import { provideMockActions } from '@ngrx/effects/testing';

describe('ProjectsFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<ProjectsPartialState>;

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
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    expect(projectsFacade).toBeTruthy();
  });
});
