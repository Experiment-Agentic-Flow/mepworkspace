import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { CustomItemsTakeoffEffects } from './custom-items-takeoff.effects';

describe('HvacTakeoffEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    let initialState = {} as any;

    TestBed.configureTestingModule({
      providers: [CustomItemsTakeoffEffects, provideMockActions(() => actions$), provideMockStore({ initialState })],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(CustomItemsTakeoffEffects);
    expect(subject).toBeTruthy();
  });
});
