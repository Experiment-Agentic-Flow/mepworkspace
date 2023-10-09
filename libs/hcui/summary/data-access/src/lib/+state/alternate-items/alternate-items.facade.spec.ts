import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { AlternateItemsFacade } from './alternate-items.facade';
import { Store } from '@ngrx/store';
import { AlternateItemSelected } from '../summary.actions';

describe('AlternateItemsFacade', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [AlternateItemsFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const subject = TestBed.inject(AlternateItemsFacade);
    expect(subject).toBeTruthy();
  });

  it('categoriesUpdated should dispatch categoriesUpdated action', () => {
    const replacedId = '1';
    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(AlternateItemsFacade);

    subject.alternateItemSelected(replacedId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(new AlternateItemSelected(replacedId));
  });
});
