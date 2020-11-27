import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';

import { WbsEffects } from './wbs.effects';

describe('WbsEffects', () => {
  let actions$: Observable<any>;
  let effects: WbsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        WbsEffects,
        provideMockActions(() => actions$)
      ]
    });

    effects = TestBed.inject(WbsEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });
});
