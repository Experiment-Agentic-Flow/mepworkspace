import { TestBed } from '@angular/core/testing';
import { annotationsError, AnnotationsService } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { NxModule } from '@nrwl/angular';
import { cold, hot } from '@nrwl/angular/testing';
import { Observable, of, throwError } from 'rxjs';
import { StateService } from '../application-services/state.service';

import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { GraphicalTakeoffEffects } from './graphical-takeoff.effects';

describe('GraphicalTakeoffEffects', () => {
  let actions: Observable<Action>;
  let effects: GraphicalTakeoffEffects;

  beforeEach(() => {
    const stateServiceStub = {
      userId$: of('user-id'),
      userName$: of('userName'),
    };

    const annotationsServiceStub = {
      saveAnnotationGroup: (group: AnnotationGroup) => {
        return of(group);
      },
    };

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [
        GraphicalTakeoffEffects,
        provideMockActions(() => actions),
        provideMockStore(),
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: AnnotationsService, useFactory: () => annotationsServiceStub },
      ],
    });

    effects = TestBed.inject(GraphicalTakeoffEffects);
  });

  describe('saveAnnotations$', () => {
    it('should call annotationsService and succeed if service returns without error', () => {
      const annotationGroup = <any>{
        drawingId: 'drawing-id',
        estimateId: 'estimate-id',
        estimateLineItemId: 'estimateLineItemId',
        id: 'id',
        annotations: [{}, {}],
      };
      const annotationService = TestBed.inject(AnnotationsService);
      spyOn(annotationService, 'saveAnnotationGroup').and.returnValue(of(annotationGroup));

      actions = hot('-a-|', { a: GraphicalTakeoffActions.saveAnnotations({ annotationGroup: annotationGroup }) });

      const expected = hot('-a-|', {
        a: GraphicalTakeoffActions.saveAnnotationsSuccess(),
      });

      expect(effects.saveAnnotations$).toBeObservable(expected);
      expect(annotationService.saveAnnotationGroup).toHaveBeenCalled();
    });

    it('should fail if called with no annotations', () => {
      const annotationGroup = <any>{
        drawingId: 'drawing-id',
        estimateId: 'estimate-id',
        estimateLineItemId: 'estimateLineItemId',
        id: 'id',
        annotations: [],
      };

      actions = hot('-a-|', { a: GraphicalTakeoffActions.saveAnnotations(annotationGroup) });

      const expected = hot('-a-|', {
        a: GraphicalTakeoffActions.saveAnnotationsFailure(),
      });

      expect(effects.saveAnnotations$).toBeObservable(expected);
    });

    it('should fail on error', () => {
      const annotationGroup = <any>{
        drawingId: 'drawing-id',
        estimateId: 'estimate-id',
        estimateLineItemId: 'estimateLineItemId',
        id: 'id',
        annotations: [{}, {}],
      };
      const annotationService = TestBed.inject(AnnotationsService);
      spyOn(annotationService, 'saveAnnotationGroup').and.returnValue(throwError(''));

      actions = hot('a', { a: GraphicalTakeoffActions.saveAnnotations({ annotationGroup: annotationGroup }) });

      const results = [];
      effects.saveAnnotations$.subscribe((x) => results.push(x));

      const expected = hot('(a|)', {
        a: GraphicalTakeoffActions.saveAnnotationsFailure(),
      });

      expect(effects.saveAnnotations$).toBeObservable(expected);
    });
  });
});
