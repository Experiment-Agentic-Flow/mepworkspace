import { HttpClientModule } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of } from 'rxjs';
import { DbDataAccessConfig } from '../config/db.config';
import { DistributionBoardEffects } from './distributionboard.effects';
import { DistributionBoardFacade } from './distributionboard.facade';

describe('DistributionboardEffects', () => {
  let actions: Observable<Action> = of();
  let effects: DistributionBoardEffects;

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
      providers: [DistributionBoardFacade, DistributionBoardEffects, provideMockActions(() => actions), provideMockStore(), DbDataAccessConfig],
    });

    effects = TestBed.inject(DistributionBoardEffects);
  });

  // TODO add tests.
  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
