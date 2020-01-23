import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';

import { LuckinsEffects } from './luckins.effects';

describe('LuckinsEffects', () => {
  let actions$: Observable<any>;
  let effects: LuckinsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        LuckinsEffects,
        provideMockActions(() => actions$)
      ]
    });

    effects = TestBed.get<LuckinsEffects>(LuckinsEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });
});
