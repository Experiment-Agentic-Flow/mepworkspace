import { Injectable } from '@angular/core';
import { ToolsService } from '@hcworkspace/canvas';
import { CanvasCommandRequest, COMMAND } from '@hcworkspace/data-models/estimate-models';
import { AddTakeoffCanvasCommand } from '@hcworkspace/hcui/takeoff/data-access';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as AnnotationActions from './annotations.actions';
import { map, catchError, concatMap, mergeMap } from 'rxjs/operators';
import { of} from 'rxjs';
import { AnnotationsService } from '../services/annotations.service';
import { AnnotationGroup } from '../models/annotation-group.model';

@Injectable()
export class AnnotationsEffects {
  constructor(
    private actions$: Actions<AnnotationActions.AnnotationActionsUnion>,
    private annotationsService: AnnotationsService,
    private toolsService: ToolsService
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

  endRun$ = createEffect(() => this.actions$.pipe(
    ofType(AnnotationActions.saveAnnotationGroupSuccess.type),
    concatMap(() => {
      const commandRequest: CanvasCommandRequest = {
        command: COMMAND.endRun,
        commandArgs: null,
        message: null
      };
      return this.toolsService.buildCommand(commandRequest).pipe(
        map(data => {
          return new AddTakeoffCanvasCommand(data);
        }));
    })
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

  updateAnnotationsOnScaleChange$ = createEffect( () => this.actions$.pipe(
    ofType(AnnotationActions.updateAnnotationsOnScaleChange),
    concatMap(action => {
      return this.annotationsService.updateAnnotationsOnScaleChange(action.selectedScale, action.drawingId).pipe(
        map((annotations: AnnotationGroup[]) => AnnotationActions.loadDrawingAnnotationsSuccess(annotations)),
        catchError( _ => of(AnnotationActions.annotationsError()))
      )
    })
  ));
}
