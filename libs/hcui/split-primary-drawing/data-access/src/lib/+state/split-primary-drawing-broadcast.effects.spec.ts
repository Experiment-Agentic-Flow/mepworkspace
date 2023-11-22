import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';

import { SplitPrimaryDrawingBroadcastEffects } from './split-primary-drawing-broadcast.effects';

describe('SplitPrimaryDrawingBroadcastEffects', () => {
  let actions$: Observable<any>;
  let effects: SplitPrimaryDrawingBroadcastEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SplitPrimaryDrawingBroadcastEffects,
        provideMockActions(() => actions$)
      ]
    });

    effects = TestBed.inject(SplitPrimaryDrawingBroadcastEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });
});
