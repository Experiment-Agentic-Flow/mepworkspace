import { TestBed } from '@angular/core/testing';
import { DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';
import { createDrawingVersionSuccess, selectDrawing } from '../drawings.actions';
import { PublishDrawingsEventsEffects } from './publish-drawings-events.effects';

describe('PublishAnnotationEventsEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PublishDrawingsEventsEffects, provideMockActions(() => actions$)],
    });
  });

  describe('drawingVersionCreated$', () => {
    it('should dispatch drawingVersionCreated on createDrawingVersionSuccess', () => {
      const activeVersionId = 'activeId';
      const inactiveVersionId = 'inactiveId';
      actions$ = hot('a', { a: createDrawingVersionSuccess({ activeVersionId, inactiveVersionId }) });

      const effects = TestBed.inject(PublishDrawingsEventsEffects);

      expect(effects.drawingVersionCreated$).toBeObservable(
        hot('a', {
          a: DrawingsEvents.drawingVersionCreated({ activeVersionId, inactiveVersionId }),
        })
      );
    });
  });

  describe('drawingSelected$', () => {
    it('should dispatch drawingSelected on selectDrawing', () => {
      const drawingId = 'drawingId';
      actions$ = hot('a', { a: selectDrawing({ drawingId }) });

      const effects = TestBed.inject(PublishDrawingsEventsEffects);

      expect(effects.drawingSelected$).toBeObservable(
        hot('a', {
          a: DrawingsEvents.drawingSelected({ drawingId }),
        })
      );
    });
  });
});
