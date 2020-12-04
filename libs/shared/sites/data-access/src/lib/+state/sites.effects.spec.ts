import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';

import { SitesEffects } from './sites.effects';

describe('SitesEffects', () => {
  let actions$: Observable<any>;
  let effects: SitesEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SitesEffects,
        provideMockActions(() => actions$)
      ]
    });

    effects = TestBed.inject(SitesEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });
});
