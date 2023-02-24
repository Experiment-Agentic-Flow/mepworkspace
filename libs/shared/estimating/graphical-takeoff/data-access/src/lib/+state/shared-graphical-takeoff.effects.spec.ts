import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  DrawingsFacade,
  GetDrawingsWithAnnotations,
  SetDrawingHasAnnotations,
  SetDrawingHasNoAnnotations,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { getMockStore, provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { from, NEVER, Observable, of } from 'rxjs';
import * as SharedGraphicalTakeoffActions from './shared-graphical-takeoff.actions';
import { SharedGraphicalTakeoffEffects } from './shared-graphical-takeoff.effects';

describe('SharedGraphicalTakeoffEffects', () => {
  let actions: Observable<Action>;
  let effects: SharedGraphicalTakeoffEffects;

  let annotationsFacade: AnnotationsFacade;
  let drawingsFacade: DrawingsFacade;

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade, {
      annotationsSaved$: NEVER,
      annotationsDeleted$: NEVER,
    });

    drawingsFacade = MockService(DrawingsFacade, {
      allDrawings$: NEVER,
    });

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        SharedGraphicalTakeoffEffects,
        provideMockActions(() => actions),
        provideMockStore(),
      ],
    });
  });

  describe('init$', () => {
    it('success', () => {
      actions = hot('-a-|', { a: SharedGraphicalTakeoffActions.initSharedGraphicalTakeoff() });

      effects = TestBed.inject(SharedGraphicalTakeoffEffects);

      expect(effects.init$).toBeObservable(
        hot('-a-|', {
          a: SharedGraphicalTakeoffActions.loadSharedGraphicalTakeoffSuccess({ sharedGraphicalTakeoff: [] }),
        })
      );
    });
  });

  describe('ngrxOnInitEffects', () => {
    let store: Store<any>;

    beforeEach(() => {
      store = TestBed.inject(Store);
      spyOn(store, 'dispatch');
    });

    describe('updateDrawingHasAnnotationsOnAnnotationsSaved', () => {
      it('should dispatch SetDrawingHasAnnotations when annotations are saved on a specific drawing', () => {
        annotationsFacade.annotationsSaved$ = from([
          null,
          {
            annotationGroupIds: ['test-groupId'],
            drawingId: 'test-drawingId',
            replacedAnnotationGroups: [],
            correlationId: 'test-correlationId',
          },
        ]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).toHaveBeenCalledWith(new SetDrawingHasAnnotations('test-drawingId'));
      });

      it('should dispatch GetDrawingsWithAnnotations when annotations are saved, but drawing is not known', () => {
        annotationsFacade.annotationsSaved$ = from([
          null,
          {
            annotationGroupIds: ['test-groupId'],
            drawingId: undefined,
            replacedAnnotationGroups: [],
            correlationId: 'test-correlationId',
          },
        ]);
        drawingsFacade.allDrawings$ = of([
          {
            estimateId: 'test-estimateId',
          },
        ] as Drawing[]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).toHaveBeenCalledWith(new GetDrawingsWithAnnotations('test-estimateId'));
      });

      it('should not dispatch anything when annotations are saved, but drawing is not known and there are no drawings', () => {
        annotationsFacade.annotationsSaved$ = from([
          null,
          {
            annotationGroupIds: ['test-groupId'],
            drawingId: undefined,
            replacedAnnotationGroups: [],
            correlationId: 'test-correlationId',
          },
        ]);
        drawingsFacade.allDrawings$ = of([] as Drawing[]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).not.toHaveBeenCalled();
      });
    });

    describe('updateDrawingHasAnnotationsOnAnnotationsDeleted', () => {
      it('should dispatch SetDrawingHasNoAnnotations when annotations are deleted on a specific drawing and it is emptied', () => {
        annotationsFacade.annotationsDeleted$ = from([
          null,
          {
            drawingId: 'test-drawingId',
            drawingEmptied: true,
            correlationId: 'test-correlationId',
          },
        ]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).toHaveBeenCalledWith(new SetDrawingHasNoAnnotations('test-drawingId'));
      });

      it('should not dispatch anything if annotations are deleted on a specific drawing, but drawing is not emptied', () => {
        annotationsFacade.annotationsDeleted$ = from([
          null,
          {
            drawingId: 'test-drawingId',
            drawingEmptied: false,
            correlationId: 'test-correlationId',
          },
        ]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).not.toHaveBeenCalled();
      });

      it('should dispatch GetDrawingsWithAnnotations when annotations are deleted, but drawing is not known', () => {
        annotationsFacade.annotationsDeleted$ = from([
          null,
          {
            drawingId: undefined,
            drawingEmptied: false,
            correlationId: 'test-correlationId',
          },
        ]);
        drawingsFacade.allDrawings$ = of([
          {
            estimateId: 'test-estimateId',
          },
        ] as Drawing[]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).toHaveBeenCalledWith(new GetDrawingsWithAnnotations('test-estimateId'));
      });

      it('should not dispatch anything when annotations are deleted, but drawing is not known and there are no drawings', () => {
        annotationsFacade.annotationsDeleted$ = from([
          null,
          {
            drawingId: undefined,
            drawingEmptied: false,
            correlationId: 'test-correlationId',
          },
        ]);
        drawingsFacade.allDrawings$ = of([] as Drawing[]);

        effects = TestBed.inject(SharedGraphicalTakeoffEffects);
        effects.ngrxOnInitEffects();

        expect(store.dispatch).not.toHaveBeenCalled();
      });
    });
  });
});
