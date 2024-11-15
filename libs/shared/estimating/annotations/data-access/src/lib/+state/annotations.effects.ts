import { Injectable, OnDestroy } from '@angular/core';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationPropertiesToUpdate,
  CrudOperation,
  TakeOffIdsByDrawingIdAndMultiPageId,
  TakeoffAnnotation,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { LinePatternProvider } from '@hcworkspace/shared/estimating/annotations/util';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { retryRequestWithIncrementalDelay } from '@hcworkspace/shared/utilities/retry-strategy';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, OnInitEffects, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { format } from 'date-fns';
import { cloneDeep } from 'lodash';
import { EMPTY, Subject, combineLatest, of } from 'rxjs';
import { catchError, concatMap, filter, map, switchMap, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { AnnotationsService } from '../services/annotations.service';
import { DrawingCompareService } from '../services/drawing-compare.service';
import { MeasurementReportService } from '../services/measurement-report.service';
import * as AnnotationActions from './annotations.actions';
import { AnnotationsFacade } from './annotations.facade';
import { AnnotationsPartialState } from './annotations.reducer';

@Injectable()
export class AnnotationsEffects implements OnInitEffects, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private actions$: Actions<AnnotationActions.AnnotationActionsUnion>,
    private annotationsService: AnnotationsService,
    private annotationsFacade: AnnotationsFacade,
    private translocoService: TranslocoService,
    private stateService: StateService,
    private stylesFacade: StylesFacade,
    private drawingCompareService: DrawingCompareService,
    private measurementReportService: MeasurementReportService,
    private drawingsFacade: DrawingsFacade,
    private store: Store<AnnotationsPartialState>,
    private toastService: MepToastService
  ) {}

  loadAnnotationsForDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.loadDrawingAnnotations),
      switchMap((action) => {
        return this.annotationsService.loadAnnotationsForDrawing(action.drawingId).pipe(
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
        // Known issue: if the payload is a pending annotation group it will be sent to the server to be deleted; this
        // will fail because it was never persistently saved.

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
            return of(AnnotationActions.deleteAnnotationGroupByIdError(action.payload));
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
      withLatestFrom(
        this.stateService.userId$,
        this.stateService.userName$,
        this.annotationsFacade.pendingAnnotationGroupsById$
      ),
      // for HTTP requests, we use concatMap to dispatch them in sequence so that the latest annotation state reflects the latest saveAnnotations request
      concatMap(([action, userId, userName, pendingAnnotationGroupsById]) => {
        if (pendingAnnotationGroupsById[action.payload.id]) {
          return of(AnnotationActions.setPendingAnnotationGroup(action.payload));
        }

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

  commitPendingAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.commitPendingAnnotationGroup),
      withLatestFrom(this.stateService.userId$, this.stateService.userName$),
      // for HTTP requests, we use concatMap to dispatch them in sequence so that the latest annotation state reflects the latest saveAnnotations request
      concatMap(([action, userId, userName]) => {
        const group = { ...action.group };
        if (!group.user) {
          group.user = {
            id: userId,
            name: userName,
          };
        }

        return this.annotationsService.saveNonTakeoffAnnotationGroup(group).pipe(
          retryRequestWithIncrementalDelay(5, 500),
          map((_) => {
            this.stateService.notifyActiveAnnotationsUpdated();
            return AnnotationActions.commitPendingAnnotationGroupSuccess(group);
          }),
          catchError((error) => {
            this.toastService.error(
              this.translocoService.translate('sharedAnnotationsDataAccess.failedToSaveAnnotations')
            );
            return of(AnnotationActions.commitPendingAnnotationGroupError(error));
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
        // Known issue: if the payload includes pending annotation groups they will be sent to the server instead of
        // being updated as pending, resulting in duplicated annotations until the pending one is committed.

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
              this.stateService.notifyActiveAnnotationsUpdated();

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

  annotationJobStyleChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.annotationJobStyleChanged),
      withLatestFrom(this.stylesFacade.jobStyles$, this.annotationsFacade.selectedAnnotationGroup$),
      concatMap(([action, styles, selectedAnnotation]) => {
        if (!selectedAnnotation) {
          return EMPTY;
        }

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
        const group = cloneDeep(
          annotationGroups.find((g) => g.id === action.groupId)
        ) as AnnotationGroup<TakeoffAnnotation>;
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

  deleteAnnotationGroupsByItemIds$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.deleteAnnotationGroupsByItemIds),
      concatMap((action) => {
        return this.annotationsService.deleteAnnotationGroupsByItemIds(action.payload).pipe(
          map(() => {
            return AnnotationActions.deleteAnnotationGroupsByItemIdsSuccess(action.payload);
          }),
          catchError((_) => {
            return of(AnnotationActions.deleteAnnotationGroupsByItemIdsError());
          })
        );
      })
    )
  );

  setOrderAndSaveAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.setOrderAndSaveAnnotationGroups),
      withLatestFrom(
        this.annotationsFacade.annotationGroups$,
        this.annotationsFacade.maxOrder$,
        this.annotationsFacade.minOrder$
      ),
      concatMap(([action, annotationGroups, maxOrder, minOrder]) => {
        const annotationGroupsClone = [...annotationGroups];
        const annotationGroupsToChange = action.groupIds
          .map((gId) => annotationGroupsClone.find((g) => g.id === gId))
          .filter((g) => g);

        if (annotationGroupsToChange.length === 0) {
          return EMPTY;
        }

        const updatedAnnotationGroupIds: Set<string> = new Set<string>();

        annotationGroupsToChange.forEach((annotationGroup, index) => {
          switch (action.orderDirection) {
            case 'front':
              annotationGroup.order = maxOrder + index + 1;
              break;
            case 'back':
              annotationGroup.order = minOrder - index - 1;
              break;
            case 'backward': {
              const groupIndex = annotationGroupsClone
                .sort((a, b) => a.order - b.order)
                .findIndex((g) => g.id === annotationGroup.id);
              if (groupIndex > 0) {
                const previousGroup = annotationGroupsClone[groupIndex - 1];
                const currentGroupOrder = annotationGroup.order;
                annotationGroup.order = previousGroup.order;
                previousGroup.order = currentGroupOrder;

                updatedAnnotationGroupIds.add(previousGroup.id);
              }
              break;
            }
            case 'forward': {
              const groupIndex = annotationGroupsClone
                .sort((a, b) => a.order - b.order)
                .findIndex((g) => g.id === annotationGroup.id);

              if (groupIndex < annotationGroupsClone.length - 1) {
                const nextGroup = annotationGroupsClone[groupIndex + 1];
                const currentGroupOrder = annotationGroup.order;
                annotationGroup.order = nextGroup.order;
                nextGroup.order = currentGroupOrder;

                updatedAnnotationGroupIds.add(nextGroup.id);
              }
              break;
            }
          }

          updatedAnnotationGroupIds.add(annotationGroup.id);
        });

        const saveAnnotationGroups: AnnotationGroupSaveObject[] = annotationGroupsClone
          .filter((g) => updatedAnnotationGroupIds.has(g.id))
          .map((group) => ({
            annotationGroup: group,
            crudOperation: CrudOperation.save,
            actionType: ActionType.setOrder,
          }));

        return of(AnnotationActions.saveAnnotationGroups(saveAnnotationGroups));
      })
    )
  );

  ngrxOnInitEffects() {
    this.updateAnnotationFilterCategories();

    return AnnotationActions.initAnnotations();
  }

  /**
   * Updates the annotation filter categories in the store.
   */
  private updateAnnotationFilterCategories() {
    this.annotationsFacade.filterableAnnotationGroups$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((annotationGroups) => {
        this.store.dispatch(AnnotationActions.updateAnnotationFilterCategories(annotationGroups));
      });
  }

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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
