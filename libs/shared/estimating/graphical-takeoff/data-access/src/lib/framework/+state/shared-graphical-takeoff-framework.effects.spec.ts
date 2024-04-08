import { TestBed } from '@angular/core/testing';
import * as SharedGraphicalTakeoffActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable } from 'rxjs';
import { AnnotationSelectionManager } from '../core/annotation-selection.manager';
import { SharedGraphicalTakeoffFrameworkEffects } from './shared-graphical-takeoff-framework.effects';

describe('SharedGraphicalTakeoffFrameworkEffects', () => {
  let actions$: Observable<Action>;
  let effects: SharedGraphicalTakeoffFrameworkEffects;
  let annotationSelectionManager: AnnotationSelectionManager;

  beforeEach(() => {
    annotationSelectionManager = MockService(AnnotationSelectionManager);
    spyOnAllFunctions(annotationSelectionManager);

    TestBed.configureTestingModule({
      providers: [
        SharedGraphicalTakeoffFrameworkEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: AnnotationSelectionManager, useValue: annotationSelectionManager },
      ],
    });
  });

  it('should be created', () => {
    effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
    expect(effects).toBeTruthy();
  });

  describe('selectAnnotationsByTakeoffIds$', () => {
    it('should select annotations by takeoff ids', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds({ takeoffIds: ['1', '2'], isExternal: false }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.selectAnnotationsByTakeoffIds$.subscribe();

      getTestScheduler().flush();

      expect(annotationSelectionManager.selectAnnotationsByTakeoffIds).toHaveBeenCalledWith(['1', '2'], false);
    });
  });

  describe('selectAnnotationsByGroupIds$', () => {
    it('should select annotations by group ids', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.selectAnnotationsByGroupIds({ groupIds: ['1', '2'], isExternal: false }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      effects.selectAnnotationsByGroupIds$.subscribe();

      getTestScheduler().flush();

      expect(annotationSelectionManager.selectAnnotationsByGroupIds).toHaveBeenCalledWith(['1', '2'], false);
    });
  });
});
