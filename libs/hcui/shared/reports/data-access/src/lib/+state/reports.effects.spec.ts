import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { ReportsEffects } from './reports.effects';

describe('ReportsEffects', () => {
  let actions$: Observable<any>;
  let effects: ReportsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ReportsEffects, provideMockActions(() => actions$)],
    });

    effects = TestBed.inject(ReportsEffects);
  });
});
