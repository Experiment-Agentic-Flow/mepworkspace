import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';

import * as DistributionboardActions from './distributionboard.actions';
import { HttpClientModule } from '@angular/common/http';
import { DistributionBoardEffects } from './distributionboard.effects';
import { DbDataAccessConfig } from '../config/db.config';
import {DistributionBoardFacade } from './distributionboard.facade';

describe('DistributionboardEffects', () => {
  let actions: Observable<Action>;
  let effects: DistributionBoardEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [DistributionBoardFacade, DistributionBoardEffects, provideMockActions(() => actions), provideMockStore(), DbDataAccessConfig],
    });

    effects = TestBed.inject(DistributionBoardEffects);
  });

  // TODO add tests.
  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
