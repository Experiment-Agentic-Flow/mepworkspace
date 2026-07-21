import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { MaterialsGptHomePageFacade } from './home-page.facade';
import { provideMockActions } from '@ngrx/effects/testing';

describe('MaterialsGptHomePageFacade', () => {
  let actions$: ReplaySubject<any>;
  let facade: MaterialsGptHomePageFacade;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [MaterialsGptHomePageFacade, provideMockStore(), provideMockActions(() => actions$)],
    });
    facade = TestBed.inject(MaterialsGptHomePageFacade);
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });
});
