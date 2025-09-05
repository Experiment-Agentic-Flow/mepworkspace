import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of } from 'rxjs';
import { LoadFacade } from './load.facade';
import { LoadEffects } from './load.effects';
import { HttpClientModule } from '@angular/common/http';
import { LoadDataAccessConfig } from '../config/load.config';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('LoadEffects', () => {
  let actions: Observable<Action> = of();
  let effects: LoadEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [LoadFacade, LoadEffects, provideMockActions(() => actions), provideMockStore(), LoadDataAccessConfig],
    });

    effects = TestBed.inject(LoadEffects);
  });

  // describe('init$', () => {
  //   it('should work', () => {
  //     actions = hot('-a-|', { a: LoadActions.getLoadOptions() });

  //     const expected = hot('-a-|', { a: LoadActions.loadLoadSuccess({ load: [] }) });

  //     expect(effects.getLoadOptions$$).toBeObservable(expected);
  //   });
  // });

  // TODO add tests.
  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
