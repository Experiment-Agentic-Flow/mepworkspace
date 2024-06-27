import { TestBed } from '@angular/core/testing';
import * as AnnotationCommands from '@hcworkspace/shared/estimating/annotations/api';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import * as SplitWindowDrawingActions from '../../split-window-drawing.actions';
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

  describe('broadcastLinkAnnotationSuccess$', () => {
    it('should return linkLineItemAnnotationCompleted', () => {
      const linkItem = {
        estimateLineItemId: 'estimateLineItemId1',
        annotationGroupId: 'annotationGroupId1',
        itemDescription: 'itemDescription',
      };

      actions$ = hot('a', {
        a: AnnotationCommands.broadcastLinkAnnotationSuccess(
          linkItem.estimateLineItemId,
          linkItem.annotationGroupId,
          linkItem.itemDescription
        ),
      });

      const expected = hot('a', {
        a: SplitWindowDrawingActions.linkLineItemAnnotationCompleted(),
      });

      expect(effects.broadcastLinkAnnotationSuccess$).toBeObservable(expected);
    });
  });
});
