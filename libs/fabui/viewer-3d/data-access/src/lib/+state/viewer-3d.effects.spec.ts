import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';

import { Viewer3DEffects } from './viewer-3d.effects';

describe('Viewer3DEffects', () => {
  let actions$: ReplaySubject<unknown>;

  beforeEach(() => {
    jest.resetAllMocks();
    actions$ = new ReplaySubject<unknown>(1);

    TestBed.configureTestingModule({
      providers: [Viewer3DEffects, provideMockActions(() => actions$)],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(Viewer3DEffects);

    expect(effects).toBeTruthy();
  });
});
