import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';

import { TermsOfServiceEffects } from './terms-of-service.effects';

describe('TermsOfServiceEffects', () => {
  let actions$: Observable<any>;
  let effects: TermsOfServiceEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TermsOfServiceEffects,
        provideMockActions(() => actions$)
      ]
    });

    effects = TestBed.get<TermsOfServiceEffects>(TermsOfServiceEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });
});
