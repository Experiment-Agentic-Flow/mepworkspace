import { TestBed } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NavigationEffects } from './navigation.effects';

describe('NavigationEffects', () => {
  let actions: Observable<any>;
  let effects: NavigationEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [NavigationEffects, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.inject(NavigationEffects);
  });

  it('should be created', () => {
    effects = TestBed.inject(NavigationEffects);
    expect(effects).toBeTruthy();
  });
});
