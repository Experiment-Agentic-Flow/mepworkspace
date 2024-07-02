import { TestBed } from '@angular/core/testing';
import { AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { SplitWindowActions } from '../../split-window-drawing.actions';
import { SplitWindowDrawingLinkUnlinkOrchestratorEffects } from './split-window-drawing-link-unlink.orchestrator.effects';

describe('SplitWindowDrawingLinkUnlinkOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowDrawingLinkUnlinkOrchestratorEffects;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [SplitWindowDrawingLinkUnlinkOrchestratorEffects, provideMockActions(() => actions$)],
    });

    effects = TestBed.inject(SplitWindowDrawingLinkUnlinkOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('annotationGroupLinked$', () => {
    it('should return linkLineItemAnnotationCompleted', () => {
      actions$ = hot('a', {
        a: AnnotationEvents.annotationGroupLinked(),          
      });

      const expected = hot('a', {
        a: SplitWindowActions.linkLineItemAnnotationCompleted(),
      });

      expect(effects.annotationGroupLinked$).toBeObservable(expected);
    });
  });
});
