import { Injectable } from '@angular/core';
import { ToolsService } from '@hcworkspace/canvas';
import { CanvasCommandRequest, COMMAND } from '@hcworkspace/data-models/estimate-models';
import { AddTakeoffCanvasCommand } from '@hcworkspace/hcui/takeoff/data-access';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import * as AnnotationActions from './annotations.actions';
import { map, catchError, concatMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { AnnotationsService } from '../services/annotations.service';

@Injectable()
export class AnnotationsEffects {
  constructor(
    private actions$: Actions<AnnotationActions.AnnotationActionsUnion>,
    private annotationsService: AnnotationsService,
    private toolsService: ToolsService,

  ) {}

   createAnnotationGroup$ = createEffect(() => this.actions$.pipe(
       ofType(AnnotationActions.createAnnotationGroup),
       concatMap(_ => {
         const commandRequest: CanvasCommandRequest = {
           command: COMMAND.startRun,
           commandArgs: {type: 'count'},
           message: 'Get your run on'
         };
         console.log('AddTakeoffCanvasCommand');
         return this.toolsService.buildCommand(commandRequest).pipe(
           map(data => {
             return new AddTakeoffCanvasCommand(data);
           })
         );
       })
   ));
  //Required for HON-7266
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
}