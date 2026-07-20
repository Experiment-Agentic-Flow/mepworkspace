import { HttpClientModule } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { Observable, of } from 'rxjs';
import { DbDataAccessConfig } from '../config/db.config';
import { DistributionBoardEffects } from './distributionboard.effects';
import { DistributionBoardFacade } from './distributionboard.facade';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';
import * as DistributionBoardActions from './distributionboard.actions';

describe('DistributionboardEffects', () => {
  let actions$: Observable<Action>;
  let effects: DistributionBoardEffects;
  let applyService: jest.Mocked<ApplyStateService>;
  let dbFacadeStub = {
    projectId$: of('projectId'),
    dbId$: of('dbId'),
    distributionBoard$: of({ id: 'dbId', name: 'Distribution Board 1' }),
  } as Partial<DistributionBoardFacade>;

  beforeEach(() => {
    applyService = { applyAfterChangeState: true } as unknown as jest.Mocked<ApplyStateService>;
    TestBed.configureTestingModule({
      imports: [
        HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        DistributionBoardFacade,
        DistributionBoardEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        DbDataAccessConfig,
        { provide: ApplyStateService, useValue: applyService },
        { provide: DistributionBoardFacade, useFactory: () => dbFacadeStub },
      ],
    });

    effects = TestBed.inject(DistributionBoardEffects);
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });

  describe('applyAfterUpdateDbOptionsSuccess$', () => {
    it('should NOT dispatch applyDbChanges if applyAfterChangeState is false', () => {
      applyService.applyAfterChangeState = false;
      const action = DistributionBoardActions.updateDbOptionsSuccess({
        distributionBoard: { currentState: {}, options: {} },
      });
      actions$ = hot('-a', { a: action });
      const expected = cold('---'); // no emissions
      expect(effects.applyAfterUpdateDbOptionsSuccess$).toBeObservable(expected);
    });

    it('should dispatch applyDbChanges when applyAfterChangeState is true', () => {
      applyService.applyAfterChangeState = true;
      const action = DistributionBoardActions.updateDbOptionsSuccess({
        distributionBoard: { currentState: {}, options: {} },
      });
      actions$ = hot('-a', { a: action });
      const expected = cold('-a', {
        a: {
          projectId: 'projectId',
          dbId: 'dbId',
          distributionBoard: { id: 'dbId', name: 'Distribution Board 1' },
          type: '[Apply Db Changes]',
        },
      });
      expect(effects.applyAfterUpdateDbOptionsSuccess$).toBeObservable(expected);
      expect(applyService.applyAfterChangeState).toBe(false);
    });
  });
});
