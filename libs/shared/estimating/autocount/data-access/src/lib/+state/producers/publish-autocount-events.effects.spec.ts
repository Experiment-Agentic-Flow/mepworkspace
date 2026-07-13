import { TestBed } from '@angular/core/testing';
import { AutocountEvents } from '@hcworkspace/shared/estimating/autocount/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { Observable } from 'rxjs';
import * as AutocountActions from '../autocount.actions';
import { PublishAutocountEventsEffects } from './publish-autocount-events.effects';

describe('PublishAutocountEventsEffects', () => {
  let actions$: Observable<any>;
  let effects: PublishAutocountEventsEffects;

  beforeEach(() => {
    jest.resetAllMocks();

    TestBed.configureTestingModule({
      providers: [
        PublishAutocountEventsEffects,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(PublishAutocountEventsEffects);
  });

  describe('runAIForSelectedDrawingsV2$', () => {
    it('should dispatch AutocountEvents.runAIForSelectedDrawingsV2 when action is dispatched', () => {
      // Arrange
      actions$ = hot('-a-|', { a: AutocountActions.runAIForSelectedDrawingsV2 });

      // Assert
      expect(effects.runAIForSelectedDrawingsV2$).toBeObservable(
        hot('-a-|', { a: AutocountEvents.runAIForSelectedDrawingsV2() })
      );
    });
  });
});
