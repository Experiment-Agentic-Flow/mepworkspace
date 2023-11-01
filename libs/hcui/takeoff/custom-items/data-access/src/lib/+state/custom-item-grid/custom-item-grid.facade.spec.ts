import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { CustomItemGridFacade } from './custom-item-grid.facade';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import * as customItemTakeoffActions from '../custom-items-takeoff.actions';

describe('CustomItemGridFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [CustomItemGridFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('refreshCustomItems$ should have been called', () => {
    const subject = TestBed.inject(CustomItemGridFacade);
    const emits = [];

    subject.refreshCustomItems$.subscribe((replaceItem) => emits.push(replaceItem));

    actions$.next(customItemTakeoffActions.refreshCustomItems());

    expect(emits[0]).toEqual({ type: '[Custom Items Takeoff] Refresh Custom Items' });
  });
});
