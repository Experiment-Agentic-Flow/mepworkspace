import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';

import { IpaddressEffects } from './ipaddress.effects';

describe('IpaddressEffects', () => {
  let actions$: Observable<any>;
  let effects: IpaddressEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        IpaddressEffects,
        provideMockActions(() => actions$)
      ]
    });

    effects = TestBed.get<IpaddressEffects>(IpaddressEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });
});
