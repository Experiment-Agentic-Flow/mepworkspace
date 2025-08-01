import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of } from 'rxjs';

import { CableEffects } from './cable.effects';
import { CableFacade } from './cable.facade';
import { HttpClientModule } from '@angular/common/http';
import { CableDataAccessConfig } from '../config/cable.config';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('CableEffects', () => {
  let actions: Observable<Action> = of();
  let effects: CableEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule
        ,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',   }
        })
      ],
      providers: [CableFacade, CableEffects, provideMockActions(() => actions), provideMockStore(), CableDataAccessConfig],
    });

    effects = TestBed.inject(CableEffects);
  });

  // TODO add tests.
  it('should create', () => {
    expect(effects).toBeDefined();
  });
});
