import { Injectable } from '@angular/core';
import { ToolsService } from '@hcworkspace/canvas';
import { CanvasCommandRequest, COMMAND } from '@hcworkspace/data-models/estimate-models';
import { AddTakeoffCanvasCommand } from '@hcworkspace/hcui/takeoff/data-access';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as AnnotationActions from './annotations.actions';
import { map, catchError, concatMap, mergeMap, switchMap, take} from 'rxjs/operators';
import { of} from 'rxjs';
import { AnnotationsService } from '../services/annotations.service';
import { AnnotationGroup } from '../models/annotation-group.model';

@Injectable()
export class AnnotationsEffects {
  constructor(
    private actions$: Actions<AnnotationActions.AnnotationActionsUnion>,
    private annotationsService: AnnotationsService,
    private toolsService: ToolsService,

  ) {}

   createAnnotationGroup$ = createEffect(() => this.actions$.pipe(
     ofType(AnnotationActions.createAnnotationGroup),
     concatMap(action => {
       const commandRequest: CanvasCommandRequest = {
         command: COMMAND.startRun,
         commandArgs: {type: action.payload.measureType},
         message: ''
       };
       return this.toolsService.buildCommand(commandRequest).pipe(
         map(data => {
           return new AddTakeoffCanvasCommand(data);
         })
       );
     })
   ));

  cancelTakeoff$ = createEffect(() => this.actions$.pipe(
    ofType(AnnotationActions.cancelTakeoff.type),
    concatMap(() => {
      const commandRequest: CanvasCommandRequest = {
        command: COMMAND.cancelRun,
        commandArgs: null,
        message: null
      };
      return this.toolsService.buildCommand(commandRequest).pipe(
        map(data => {
          return new AddTakeoffCanvasCommand(data);
        }));
   })
  ));


  resetCurrentTakeoff$ = createEffect(() => this.actions$.pipe(
    ofType(AnnotationActions.resetCurrentTakeoff),
    concatMap(() => {
      const cancelCommandRequest: CanvasCommandRequest = {
        command: COMMAND.cancelRun,
        commandArgs: null,
        message: null
      };
      return this.toolsService.buildCommand(cancelCommandRequest).pipe(
        mergeMap(data => {
          return [new AddTakeoffCanvasCommand(data)];
        }));
    })
  ));

  loadAnnotationsTemplate$ = createEffect(() => this.actions$.pipe(
    ofType(AnnotationActions.loadAnnotationsTemplate.type),
    concatMap(action => {
      return this.annotationsService.getAnnotationsTemplate().pipe(
        map(retrievedTemplates => {
          return AnnotationActions.loadAnnotationsTemplateSuccess(retrievedTemplates);
        }),
        catchError(_ => {
          return of(
            AnnotationActions.loadAnnotationsTemplateError("")
          );
        })
      )
    })
  ));

  saveAnnotationGroup$ = createEffect(() => this.actions$.pipe(
    ofType(AnnotationActions.saveAnnotationGroup),
    switchMap((action) =>
      this.annotationsService.saveAnnotationGroup(action.payload).pipe(
        map((group: AnnotationGroup) => {
          return AnnotationActions.saveAnnotationGroupSuccess(group);
        }),
        catchError(_ => {
          return of(AnnotationActions.annotationsError());
        })
      )
    )
  ));

  loadAnnotationsForDrawing$ = createEffect(() => this.actions$.pipe(
    ofType(AnnotationActions.loadDrawingAnnotations),
    concatMap(action => {
      return this.annotationsService.loadAnnotationsForDrawing(action.payload).pipe(
        map((annotations: AnnotationGroup[]) => {
          return AnnotationActions.loadDrawingAnnotationsSuccess(annotations);
        }),
        catchError(_ => {
          return of(
            AnnotationActions.loadDrawingAnnotationsError()
          );
        })
      )
    })
  ));
}