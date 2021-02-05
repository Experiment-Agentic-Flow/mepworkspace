import { ToastService } from '@hcworkspace/utils-common';
import { MepFeatureApi } from '@hcworkspace/mepfeature';

import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import * as AnnotationActions from './annotations.actions';
import { TranslocoService } from '@ngneat/transloco';
import { map, catchError, concatMap, withLatestFrom, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { AnnotationsService } from '../services/annotations.service';

@Injectable()
export class AnnotationEffects {
  constructor(
    private actions$: Actions<AnnotationActions.AnnotationActionsUnion>,
    private annotationsService: AnnotationsService
  ) {}

  loadAnnotations$ = createEffect(() => this.actions$.pipe(
    ofType(AnnotationActions.loadAnnotations.type),
    concatMap(action => {
      return this.annotationsService.getAnnotations(action.estimateId,action.drawingId).pipe(
        map(retrievedAnnotations => {
          return AnnotationActions.loadAnnotationsSuccess(retrievedAnnotations);
        }),
        catchError(_ => {
          return of(
            AnnotationActions.loadAnnotationsError("")
          );
        })
      )
    })
  ));

  loadAnnotationTemplates$ = createEffect(() => this.actions$.pipe(
    ofType(AnnotationActions.loadAnnotationTemplates.type),
    concatMap(action => {
      return this.annotationsService.getAnnotationTemplates().pipe(
        map(retrievedTemplates => {
          return AnnotationActions.loadAnnotationTemplatesSuccess(retrievedTemplates);
        }),
        catchError(_ => {
          return of(
            AnnotationActions.loadAnnotationTemplatesError("")
          );
        })
      )
    })
  ));
}