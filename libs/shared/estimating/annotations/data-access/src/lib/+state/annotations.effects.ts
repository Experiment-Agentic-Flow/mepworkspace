import { Injectable } from '@angular/core';
import { CanvasCommandBuilder } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand, CanvasCommandRequest, COMMAND } from '@hcworkspace/shared/canvas-framework/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import {
  AnnotationGroup,
  AnnotationPropertiesToUpdate,
  TakeoffAnnotation,
  TakeOffIdsByDrawingIdAndMultiPageId,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { LinePatternProvider } from '@hcworkspace/shared/estimating/annotations/util';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { retryRequestWithIncrementalDelay } from '@hcworkspace/shared/utilities/retry-strategy';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { format } from 'date-fns';
import cloneDeep from 'lodash/cloneDeep';
import { combineLatest, EMPTY, of } from 'rxjs';
import { catchError, concatMap, filter, map, mergeMap, switchMap, take, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { AnnotationsService } from '../services/annotations.service';
import { DrawingCompareService } from '../services/drawing-compare.service';
import { MeasurementReportService } from '../services/measurement-report.service';
import * as AnnotationActions from './annotations.actions';
import { AnnotationsFacade } from './annotations.facade';

@Injectable()
export class AnnotationsEffects {
  constructor(
    private actions$: Actions<AnnotationActions.AnnotationActionsUnion>,
    private store: Store<any>,
    private annotationsService: AnnotationsService,
    private annotationsFacade: AnnotationsFacade,
    private translocoService: TranslocoService,
    private canvasCommandBuilder: CanvasCommandBuilder,
    private stateService: StateService,
    private stylesFacade: StylesFacade,
    private drawingCompareService: DrawingCompareService,
    private measurementReportService: MeasurementReportService,
    private drawingsFacade: DrawingsFacade,
    private toastService: MepToastService
  ) {}

  createAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.createAnnotationGroup),
      withLatestFrom(this.stylesFacade.activeStyle$),
      concatMap(([action, activeStyle]) => {
        const {
          lineColor: stroke,
          fillColor: fill,
          strokeWidth,
          pointStyle: circleStyle,
          pointColor: vertexStroke,
          pointSize: radius,
          highlighterColor,
          highlighterWidth,
          pointText,
          id: styleId,
          opacity,
        } = activeStyle;

        const commandRequest: CanvasCommandRequest = {
          command: COMMAND.startRun,
          commandArgs: {
            type: action.payload.measureType,
            id: action.payload.id,
            style: {
              stroke,
              strokeWidth,
              fill,
              circleStyle,
              vertexStroke,
              radius,
              highlighterColor,
              highlighterWidth,
              pointText,
              styleId,
              opacity,
            },
          },
          message: '',
        };
        return this.canvasCommandBuilder.buildCommand(commandRequest).pipe(
          map((data: CanvasCommand) => {
            return AnnotationActions.setActiveCanvasCommand(data);
          })
        );
      })
    )
  );

  cancelTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.cancelTakeoff.type),
      concatMap(() => {
        const commandRequest: CanvasCommandRequest = {
          command: COMMAND.cancelRun,
          commandArgs: null,
          message: null,
        };
        return this.canvasCommandBuilder.buildCommand(commandRequest).pipe(
          map((data: CanvasCommand) => {
            return AnnotationActions.setActiveCanvasCommand(data);
          })
        );
      })
    )
  );

  resetCurrentTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.resetCurrentTakeoff),
      concatMap(() => {
        const cancelCommandRequest: CanvasCommandRequest = {
          command: COMMAND.cancelRun,
          commandArgs: null,
          message: null,
        };
        return this.canvasCommandBuilder.buildCommand(cancelCommandRequest).pipe(
          mergeMap((data: CanvasCommand) => {
            return [AnnotationActions.setActiveCanvasCommand(data)];
          })
        );
      })
    )
  );

  endRun$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.saveAnnotationGroupSuccess.type),
      concatMap(() => {
        const commandRequest: CanvasCommandRequest = {
          command: COMMAND.endRun,
          commandArgs: null,
          message: null,
        };
        return this.canvasCommandBuilder.buildCommand(commandRequest).pipe(
          map((data: CanvasCommand) => {
            return AnnotationActions.setActiveCanvasCommand(data);
          })
        );
      })
    )
  );

  loadAnnotationsForDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.loadDrawingAnnotations),
      switchMap((action) => {
        return this.annotationsService.loadAnnotationsForDrawing(action.payload).pipe(
          map((annotations: AnnotationGroup[]) => {
            return AnnotationActions.loadDrawingAnnotationsSuccess(annotations);
          }),
          catchError((_) => {
            return of(AnnotationActions.loadDrawingAnnotationsError());
          })
        );
      })
    )
  );

  deleteAnnotationGroupByEstimateLineItemId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.deleteAnnotationGroupByEstimateLineItemId),
      concatMap((action) => {
        return this.annotationsService.deleteAnnotationGroupByEstimateLineItemId(action.payload).pipe(
          map(() => {
            return AnnotationActions.deleteAnnotationGroupByEstimateLineItemIdSuccess(action.payload);
          }),
          catchError((_) => {
            return of(AnnotationActions.deleteAnnotationGroupByEstimateLineItemIdError());
          })
        );
      })
    )
  );

  deleteAnnotationGroupById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.deleteAnnotationGroupById),
      concatMap((action) => {
        return this.annotationsService.deleteAnnotationGroupById(action.payload).pipe(
          map(() => {
            this.stateService.notifyActiveAnnotationsUpdated();
            this.toastService.success(
              this.translocoService.translate('estimateTakeoff.deleteItem.successDeleteGeneric'),
              'success'
            );
            return AnnotationActions.deleteAnnotationGroupByIdSuccess(action.payload);
          }),
          catchError((_) => {
            this.toastService.error(
              this.translocoService.translate('estimateTakeoff.deleteItem.failureDelete'),
              'error'
            );
            return of(AnnotationActions.deleteAnnotationGroupByIdError());
          })
        );
      })
    )
  );

  updateAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.updateAnnotationGroup),
      withLatestFrom(this.stateService.userId$, this.stateService.userName$),
      concatMap(([action, userId, userName]) => {
        if (!action.payload.user) {
          action.payload.user = {
            id: userId,
            name: userName,
          };
        }

        return this.annotationsService.saveAnnotationGroup(action.payload).pipe(
          map(() => {
            this.stateService.notifyActiveAnnotationsUpdated();
            return AnnotationActions.updateAnnotationGroupSuccess(action.payload);
          }),
          catchError((_) => {
            return of(AnnotationActions.annotationsError());
          })
        );
      })
    )
  );

  updateLinkedViewAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.updateLinkedViewAnnotation),
      withLatestFrom(this.stateService.userId$, this.stateService.userName$),
      concatMap(([action, userId, userName]) => {
        if (!action.linkedView.user) {
          action.linkedView.user = {
            id: userId,
            name: userName,
          };
        }

        return this.annotationsService.updateLinkedViewAnnotation(action.linkedView, action.viewport).pipe(
          map((linkedViewAnnotationGroups) => {
            this.stateService.notifyActiveAnnotationsUpdated();
            return AnnotationActions.updateLinkedViewAnnotationSuccess(linkedViewAnnotationGroups);
          }),
          catchError((_) => {
            return of(AnnotationActions.updateLinkedViewAnnotationError());
          })
        );
      })
    )
  );

  saveLinkedViewAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.saveLinkedViewAnnotations),
      withLatestFrom(this.stateService.userId$, this.stateService.userName$),
      concatMap(([action, userId, userName]) => {
        action.payload.forEach((saveObject) => {
          if (!saveObject.annotationGroup.user) {
            saveObject.annotationGroup.user = {
              id: userId,
              name: userName,
            };
          }
        });

        return this.annotationsService.saveAnnotationGroups(action.payload).pipe(
          map((_) => {
            this.stateService.notifyActiveAnnotationsUpdated();
            return AnnotationActions.saveLinkedViewAnnotationsSuccess(action.payload);
          }),
          catchError((_) => {
            return of(AnnotationActions.saveLinkedViewAnnotationsError());
          })
        );
      })
    )
  );

  deleteLinkedViewAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.deleteLinkedViewAnnotations),
      concatMap((action) => {
        return this.annotationsService.saveAnnotationGroups(action.payload).pipe(
          map((_) => {
            this.stateService.notifyActiveAnnotationsUpdated();
            return AnnotationActions.deleteLinkedViewAnnotationsSuccess(action.payload);
          }),
          catchError((_) => {
            return of(AnnotationActions.deleteLinkedViewAnnotationsError());
          })
        );
      })
    )
  );

  saveNonTakeoffAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.saveNonTakeoffAnnotations),
      withLatestFrom(this.stateService.userId$, this.stateService.userName$),
      // for HTTP requests, we use concatMap to dispatch them in sequence so that the latest annotation state reflects the latest saveAnnotations request
      concatMap(([action, userId, userName]) => {
        if (!action.payload.user) {
          action.payload.user = {
            id: userId,
            name: userName,
          };
        }

        return this.annotationsService.saveNonTakeoffAnnotationGroup(action.payload).pipe(
          retryRequestWithIncrementalDelay(5, 500),
          map((_) => {
            this.stateService.notifyActiveAnnotationsUpdated();
            return AnnotationActions.saveNonTakeoffAnnotationsSuccess(action.payload);
          }),
          catchError((_) => {
            this.toastService.error(
              this.translocoService.translate('sharedAnnotationsDataAccess.failedToSaveAnnotations')
            );
            return of(AnnotationActions.saveNonTakeoffAnnotationsError());
          })
        );
      })
    )
  );

  saveAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.saveAnnotationGroups),
      withLatestFrom(this.stateService.userId$, this.stateService.userName$),
      concatMap(([action, userId, userName]) => {
        action.payload.forEach((saveObject) => {
          if (!saveObject.annotationGroup.user) {
            saveObject.annotationGroup.user = {
              id: userId,
              name: userName,
            };
          }
        });

        return this.annotationsService.saveAnnotationGroups(action.payload).pipe(
          map((_) => {
            this.stateService.notifyActiveAnnotationsUpdated();
            return AnnotationActions.saveAnnotationGroupsSuccess(action.payload);
          }),
          catchError((_) => {
            return of(AnnotationActions.saveAnnotationGroupsError());
          })
        );
      })
    )
  );

  splitSaveAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.splitSaveAnnotationGroups),
      withLatestFrom(this.stateService.userId$, this.stateService.userName$),
      concatMap(([action, userId, userName]) => {
        action.payload.forEach((saveObject) => {
          if (!saveObject.annotationGroup.user) {
            saveObject.annotationGroup.user = {
              id: userId,
              name: userName,
            };
          }
        });

        return this.annotationsService.saveAnnotationGroups(action.payload).pipe(
          map((_) => {
            this.stateService.notifyActiveAnnotationsUpdated();

            if (action.payload.length > 0) {
              this.toastService.success(this.translocoService.translate('sharedAnnotationsDataAccess.split.success'));
            }
            return AnnotationActions.splitSaveAnnotationGroupsSuccess(action.payload);
          }),
          catchError((_) => {
            if (action.payload.length > 0) {
              this.toastService.error(this.translocoService.translate('sharedAnnotationsDataAccess.split.failure'));
            }
            return of(AnnotationActions.saveAnnotationGroupsError());
          })
        );
      })
    )
  );

  mergeSaveAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.mergeSaveAnnotationGroups),
      withLatestFrom(this.stateService.userId$, this.stateService.userName$),
      concatMap(([action, userId, userName]) => {
        action.payload.forEach((saveObject) => {
          if (!saveObject.annotationGroup.user) {
            saveObject.annotationGroup.user = {
              id: userId,
              name: userName,
            };
          }
        });

        return this.annotationsService.saveAnnotationGroups(action.payload).pipe(
          map((_) => {
            this.stateService.notifyActiveAnnotationsUpdated();

            if (action.payload.length > 0) {
              this.toastService.success(this.translocoService.translate('sharedAnnotationsDataAccess.merge.success'));
            }
            return AnnotationActions.mergeSaveAnnotationGroupsSuccess(action.payload);
          }),
          catchError((_) => {
            if (action.payload.length > 0) {
              this.toastService.error(this.translocoService.translate('sharedAnnotationsDataAccess.merge.failure'));
            }
            return of(AnnotationActions.saveAnnotationGroupsError());
          })
        );
      })
    )
  );

  updateAnnotationsForScaleChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.updateAnnotationScale),
      concatMap((action) => {
        return this.annotationsService
          .updateAnnotationsOnScaleChange(action.drawingId, action.scaleMultiplierRatio)
          .pipe(
            map((_) => {
              return AnnotationActions.updateAnnotationScaleSuccess(action.drawingId, action.scaleMultiplierRatio);
            }),
            catchError((_) => {
              this.toastService.error(
                this.translocoService.translate('graphicalTakeoff.takeoff.failedScaleChangeLengthUpdateOnAnnotations')
              );
              return of(AnnotationActions.updateAnnotationScaleFailure({ message: null }));
            })
          );
      })
    )
  );

  updateAnnotationsScaleSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.updateAnnotationScaleSuccess),
      concatMap((action) => {
        return of(AnnotationActions.loadDrawingAnnotations(action.drawingId));
      })
    )
  );

  annotationNoteTextChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.annotationNoteTextChanged),
      withLatestFrom(this.annotationsFacade.selectedAnnotationGroup$),
      concatMap(([action, selectedAnnotation]) => {
        const commandArgs = {
          groupId: selectedAnnotation?.id,
          text: action.text,
        };
        const command = this.canvasCommandBuilder.buildSimpleCommand(COMMAND.updateObjectNoteText, commandArgs);
        command.executeImmediately = true;
        return of(AnnotationActions.setActiveCanvasCommand(command));
      })
    )
  );

  annotationPointTextChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.annotationPointTextChanged),
      withLatestFrom(this.annotationsFacade.selectedAnnotationGroup$, this.annotationsFacade.selectedAnnotationIds$),
      concatMap(([action, selectedAnnotation, selectedAnnotationIds]) => {
        const commandArgs = {
          groupId: selectedAnnotation?.id,
          pointText: action.pointText,
          selectedAnnotationIds,
        };
        const command = this.canvasCommandBuilder.buildSimpleCommand(COMMAND.updateObjectPointText, commandArgs);
        command.executeImmediately = true;
        return of(AnnotationActions.setActiveCanvasCommand(command));
      })
    )
  );

  updateAnnotationProperties$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.updateAnnotationProperties),
      concatMap((action) => {
        const command = this.canvasCommandBuilder.buildSimpleCommand(
          COMMAND.updateAnnotationProperties,
          action.payload
        );
        command.executeImmediately = true;
        return of(AnnotationActions.setActiveCanvasCommand(command));
      })
    )
  );

  annotationCompanyStyleChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.annotationCompanyStyleChanged),
      withLatestFrom(this.stylesFacade.companyStyles$, this.annotationsFacade.selectedAnnotationGroup$),
      concatMap(([action, styles, selectedAnnotation]) => {
        const selectedStyle = styles.find((s) => s.id === action.selectedStyleId);
        const {
          lineColor: baseStroke,
          fillColor: baseFill,
          strokeWidth,
          pointStyle: circleStyle,
          pointColor: baseVertexStroke,
          pointSize: radius,
          pointText,
          opacity,
        } = selectedStyle;

        const baseStrokeDashArray = LinePatternProvider.getStrokeDashArrayFromLinePatternType(
          selectedStyle.linePattern
        );
        const commandArgs: AnnotationPropertiesToUpdate = {
          groupId: selectedAnnotation.id,
          strokeWidth,
          baseVertexStroke,
          baseFill,
          baseStrokeDashArray,
          baseStroke,
          styleId: action.selectedStyleId,
          circleStyle,
          radius,
          opacity,
          pointText,
          symbolPointId: selectedStyle.symbolPointId,
        };

        return of(AnnotationActions.updateAnnotationProperties(commandArgs));
      })
    )
  );

  annotationJobStyleChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.annotationJobStyleChanged),
      withLatestFrom(this.stylesFacade.jobStyles$, this.annotationsFacade.selectedAnnotationGroup$),
      concatMap(([action, styles, selectedAnnotation]) => {
        const selectedStyle = styles.find((s) => s.id === action.selectedStyleId);
        const {
          lineColor: baseStroke,
          fillColor: baseFill,
          strokeWidth,
          pointStyle: circleStyle,
          pointColor: baseVertexStroke,
          pointSize: radius,
          pointText,
          opacity,
        } = selectedStyle;

        const baseStrokeDashArray = LinePatternProvider.getStrokeDashArrayFromLinePatternType(
          selectedStyle.linePattern
        );
        const commandArgs: AnnotationPropertiesToUpdate = {
          groupId: selectedAnnotation.id,
          strokeWidth,
          baseVertexStroke,
          baseFill,
          baseStrokeDashArray,
          baseStroke,
          styleId: action.selectedStyleId,
          circleStyle,
          radius,
          opacity,
          pointText,
          symbolPointId: selectedStyle.symbolPointId,
        };

        return of(AnnotationActions.updateAnnotationProperties(commandArgs));
      })
    )
  );

  annotationWorkspaceLabelChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.annotationWorkspaceLabelChanged),
      withLatestFrom(this.annotationsFacade.selectedAnnotationGroup$),
      concatMap(([action, selectedAnnotation]) => {
        const commandArgs = {
          groupId: selectedAnnotation.id,
          label: action.label,
        };
        const command = this.canvasCommandBuilder.buildSimpleCommand(COMMAND.updateObjectLabel, commandArgs);
        command.executeImmediately = true;
        return of(AnnotationActions.setActiveCanvasCommand(command));
      })
    )
  );

  annotationWorkspaceDetailScaleChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.annotationWorkspaceDetailScaleChanged),
      withLatestFrom(this.annotationsFacade.selectedAnnotationGroup$),
      concatMap(([action, selectedAnnotation]) => {
        const commandArgs = {
          groupId: selectedAnnotation.id,
          detailScale: action.detailScale,
        };
        const command = this.canvasCommandBuilder.buildSimpleCommand(COMMAND.updateObjectDetailScale, commandArgs);
        command.executeImmediately = true;
        return of(AnnotationActions.setActiveCanvasCommand(command));
      })
    )
  );

  includeInCountChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.includeInCount),
      withLatestFrom(this.annotationsFacade.selectedAnnotationGroup$, this.annotationsFacade.selectedAnnotationId$),
      concatMap(([action, selectedAnnotationGroup, selectedAnnotationId]) => {
        const commandArgs = {
          groupId: selectedAnnotationGroup.id,
          id: selectedAnnotationId,
          counted: action.counted,
        };
        const command = this.canvasCommandBuilder.buildSimpleCommand(COMMAND.updateObjectCountById, commandArgs);
        command.executeImmediately = true;
        return of(AnnotationActions.setActiveCanvasCommand(command));
      })
    )
  );

  includeInLengthChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.includeInLength),
      withLatestFrom(this.annotationsFacade.selectedAnnotationGroup$, this.annotationsFacade.selectedAnnotationId$),
      concatMap(([action, selectedAnnotationGroup, selectedAnnotationId]) => {
        const commandArgs = {
          groupId: selectedAnnotationGroup.id,
          id: selectedAnnotationId,
          counted: action.counted,
        };
        const command = this.canvasCommandBuilder.buildSimpleCommand(COMMAND.updateObjectLengthById, commandArgs);
        command.executeImmediately = true;
        return of(AnnotationActions.setActiveCanvasCommand(command));
      })
    )
  );

  annotationLayerChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.annotationLayerChanged),
      withLatestFrom(this.annotationsFacade.selectedAnnotationGroup$),
      concatMap(([action, selectedAnnotationGroup]) => {
        const annotation = selectedAnnotationGroup.annotations[0];
        const linkedView = annotation && 'linkedView' in annotation ? annotation.linkedView : undefined;
        const commandArgs = {
          groupId: selectedAnnotationGroup.id,
          layerId: action.selectedLayerId,
          linkedView,
        };
        const command = this.canvasCommandBuilder.buildSimpleCommand(COMMAND.updateObjectLayer, commandArgs);
        command.executeImmediately = true;
        return of(AnnotationActions.setActiveCanvasCommand(command));
      })
    )
  );

  annotationAdderElevationValueChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.annotationAdderElevationValueChanged),
      withLatestFrom(this.annotationsFacade.selectedAnnotationGroup$, this.annotationsFacade.selectedAnnotationIds$),
      concatMap(([action, selectedAnnotationGroup, selectedAnnotationIds]) => {
        const commandArgs = {
          groupId: selectedAnnotationGroup.id,
          selectedAnnotationIds,
          adderOrElevation: action.adderOrElevation,
          adderElevationValue: action.value,
        };
        const command = this.canvasCommandBuilder.buildSimpleCommand(
          COMMAND.updateObjectAdderElevationValue,
          commandArgs
        );
        command.executeImmediately = true;
        return of(AnnotationActions.setActiveCanvasCommand(command));
      })
    )
  );

  setAnnotationsVisibilityByTakeoffId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.setAnnotationsVisibilityByTakeoffId),
      concatMap((action) => {
        const isVisible = action.isVisible;
        return this.annotationsService
          .setAnnotationsVisibilityByTakeoffId(action.takeOffIdsByDrawingIds, action.isVisible)
          .pipe(
            map((takeOffIdsByDrawingIds: TakeOffIdsByDrawingIdAndMultiPageId[]) => {
              this.stateService.notifyActiveAnnotationsUpdated();
              return AnnotationActions.setAnnotationsVisibilityByTakeoffIdSuccess({
                takeOffIdsByDrawingIds,
                isVisible,
              });
            }),
            catchError((_) => {
              this.toastService.error(
                this.translocoService.translate('sharedAnnotationsDataAccess.failedSoftDeleteAnnotations')
              );
              return of(AnnotationActions.setAnnotationsVisibilityByTakeoffIdError());
            })
          );
      })
    )
  );

  setAnnotationsVisibilityByGroupIds$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.setAnnotationsVisibilityByGroupIds),
      concatMap((action) => {
        const isVisible = action.isVisible;
        return this.annotationsService.setAnnotationsVisibilityByGroupIds(action.groupIds, action.isVisible).pipe(
          map((groupIds: string[]) => {
            this.stateService.notifyActiveAnnotationsUpdated();
            return AnnotationActions.setAnnotationsVisibilityByGroupIdsSuccess({
              groupIds,
              isVisible,
            });
          }),
          catchError((_) => {
            this.toastService.error(
              this.translocoService.translate('sharedAnnotationsDataAccess.failedSoftDeleteAnnotations')
            );
            return of(AnnotationActions.setAnnotationsVisibilityByGroupIdsError());
          })
        );
      })
    )
  );

  manualAlignDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.manuallyAlignDrawings),
      concatMap((action) => {
        return this.drawingCompareService.manuallyAlignDrawings(action.drawingPoints).pipe(
          map((matrix: []) => {
            return AnnotationActions.manuallyAlignDrawingsSuccess(matrix);
          }),
          catchError((_) => {
            this.toastService.error(
              this.translocoService.translate('sharedAnnotationsDataAccess.drawingCompare.drawingCompareFailed')
            );
            return of(AnnotationActions.manuallyAlignDrawingsError());
          })
        );
      })
    )
  );

  automaticAlignDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.automaticallyAlignDrawings),
      concatMap((action) => {
        return this.drawingCompareService
          .automaticallyAlignDrawings(
            action.image1Url,
            action.image2Url,
            action.features,
            action.percent,
            action.baseMatrix,
            action.rotation
          )
          .pipe(
            map((matrix: []) => {
              return AnnotationActions.automaticallyAlignDrawingsSuccess(matrix);
            }),
            catchError((_) => {
              this.toastService.error(
                this.translocoService.translate('sharedAnnotationsDataAccess.drawingCompare.drawingCompareFailed')
              );
              return of(AnnotationActions.automaticallyAlignDrawingsError());
            })
          );
      })
    )
  );

  cloneAndUnlinkAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.cloneAndUnlinkAnnotations),
      concatMap((action) => {
        const { isDrawingSwapComplete$, isDrawingSwapError$ } = this.drawingsFacade;

        const drawingSwapSuccess$ = combineLatest([isDrawingSwapComplete$, isDrawingSwapError$]).pipe(
          filter(([isComplete, isError]) => isComplete || isError),
          take(1),
          map(([isComplete, isError]) => isComplete || !isError)
        );

        return drawingSwapSuccess$.pipe(
          take(1),
          concatMap((swapDrawingsSuccess) => {
            if (swapDrawingsSuccess) {
              // At this point the IDs for the original and revised drawings have been swapped in the drawings DB
              // So the annotations that referenced the old/original drawing now reference the new/revised drawing
              const newDrawingId = action.originalDrawingId;
              const oldDrawingId = action.revisedDrawingId;
              return this.annotationsService.cloneAndUnlinkAnnotations(newDrawingId, oldDrawingId).pipe(
                map(() => {
                  this.stateService.notifyActiveAnnotationsUpdated();
                  return AnnotationActions.cloneAndUnlinkAnnotationsSuccess();
                }),
                catchError((_) => {
                  return of(AnnotationActions.cloneAndUnlinkAnnotationsError());
                })
              );
            } else {
              return EMPTY;
            }
          })
        );
      })
    )
  );

  linkAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.linkAnnotationGroup),
      withLatestFrom(this.annotationsFacade.annotationGroups$),
      concatMap(([action, annotationGroups]) => {
        const group: AnnotationGroup<TakeoffAnnotation> = cloneDeep(
          annotationGroups.find((g) => g.id === action.groupId)
        );
        if (!group) {
          return of(AnnotationActions.annotationsError());
        }

        group.estimateLineItemId = action.takeoffId;
        group.annotations.forEach((annotation) => {
          annotation.takeoffId = action.takeoffId;
        });

        return of(AnnotationActions.updateAnnotationGroup(group));
      })
    )
  );

  unlinkTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.unlinkTakeoffs),
      concatMap((action) => {
        return this.annotationsService.unlinkTakeoffs(action.unlinkTakeoffIds).pipe(
          map((unlinkTakeoffIds: UnlinkTakeoffId[]) => {
            this.stateService.notifyActiveAnnotationsUpdated();
            return AnnotationActions.unlinkTakeoffsSuccess({ unlinkTakeoffIds });
          }),
          catchError((_) => {
            return of(AnnotationActions.unlinkTakeoffsError());
          })
        );
      })
    )
  );

  updateDescriptionsByTakeoffIds$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.updateDescriptionsByTakeoffIds),
      concatMap((action) => {
        return this.annotationsService.updateDescriptionByTakeoffIds(action.payload).pipe(
          map((success: Boolean) => {
            if (success) {
              this.stateService.notifyActiveAnnotationsUpdated();
              return AnnotationActions.updateDescriptionsByTakeoffIdsSuccess(action.payload);
            } else {
              return AnnotationActions.updateDescriptionsByTakeoffIdsError();
            }
          }),
          catchError((_) => {
            return of(AnnotationActions.updateDescriptionsByTakeoffIdsError());
          })
        );
      })
    )
  );

  reloadAnnotationsAfterStyleMigration$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.updateAnnotationStylesSuccess),
      withLatestFrom(this.drawingsFacade.selectedDrawing$),
      map(([_, selectedDrawing]) => AnnotationActions.loadDrawingAnnotations(selectedDrawing.id))
    )
  );

  updateAnnotationsStyles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.updateAnnotationStyles),
      switchMap((action) => {
        return this.annotationsService.updateAnnotationStyles(action.jobId, action.stylesMap).pipe(
          retryRequestWithIncrementalDelay(3, 300),
          map((data: any) => {
            return AnnotationActions.updateAnnotationStylesSuccess({
              updatedAnnotationGroupIds: data.annotationGroupIds,
              stylesMap: action.stylesMap,
            });
          }),
          catchError((_) => {
            return of(AnnotationActions.updateAnnotationStylesFailure());
          })
        );
      })
    )
  );

  getMeasurementReportData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.getMeasurementReportData),
      concatMap((action) => {
        return this.measurementReportService.getMeasurementReportData(action.measurementReportRequestObject).pipe(
          map((data: Blob) => {
            var filename = this.buildExcelFileName(action.estimateName);
            this.downloadExcelBlob(data, filename);
            this.toastService.success(
              this.translocoService.translate('sharedAnnotations.measurementSummary.toast.completeMsg'),
              'success'
            );
            return AnnotationActions.getMeasurementReportDataSuccess(filename);
          }),
          catchError((_) => {
            this.toastService.error(
              this.translocoService.translate('sharedAnnotations.measurementSummary.toast.errorNotification')
            );
            return of(AnnotationActions.getMeasurementReportDataError());
          })
        );
      })
    )
  );

  private buildExcelFileName(estimateName: string) {
    var currentDate = format(new Date(), 'yyyyMMdd');
    var fileName = estimateName + '_' + currentDate + '.xlsx';
    return fileName;
  }

  private downloadExcelBlob(response, fileName) {
    // Doing it this way allows you to name the file
    var link = document.createElement('a');
    link.href = window.URL.createObjectURL(response);
    link.download = fileName;
    link.click();
  }
}
