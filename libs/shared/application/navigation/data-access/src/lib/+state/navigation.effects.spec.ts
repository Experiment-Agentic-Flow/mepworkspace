import { TestBed } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';

import { NavigationEffects } from './navigation.effects';

describe('NavigationEffects', () => {
  let actions: Observable<any>;
  let effects: NavigationEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [NavigationEffects, DataPersistence, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.get(NavigationEffects);
  });

  it('should be created', () => {
    effects = TestBed.inject(NavigationEffects);
    expect(effects).toBeTruthy();
  });
});
