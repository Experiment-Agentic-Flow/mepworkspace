import { Injectable, OnDestroy } from '@angular/core';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationEvents, AnnotationGroupPersistenceData } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  AnnotationFilterState,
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
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { retryRequestWithIncrementalDelay } from '@hcworkspace/shared/utilities/retry-strategy';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, OnInitEffects, createEffect, ofType } from '@ngrx/effects';
import { Action, Store } from '@ngrx/store';
import { cloneDeep } from 'lodash';
import { EMPTY, Subject, of, zip } from 'rxjs';
import {
  catchError,
  concatMap,
  distinctUntilChanged,
  map,
  mergeMap,
  switchMap,
  takeUntil,
  withLatestFrom,
} from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { AnnotationsService } from '../services/annotations.service';
import { DrawingCompareService } from '../services/drawing-compare.service';
import * as AnnotationActions from './annotations.actions';
import { AnnotationsFacade } from './annotations.facade';
import { AnnotationsPartialState } from './annotations.reducer';

@Injectable()
export class AnnotationsEffects implements OnInitEffects, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private actions$: Actions<AnnotationActions.AnnotationActionsUnion>,
    private annotationsFacade: AnnotationsFacade,
    private annotationsService: AnnotationsService,
    private drawingCompareService: DrawingCompareService,
    private drawingsFacade: DrawingsFacade,
    private estimatesApi: EstimatesApi,
    private stateService: StateService,
    private stylesFacade: StylesFacade,
    private translocoService: TranslocoService,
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

  updateAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.updateAnnotationGroups),
      withLatestFrom(this.stateService.userId$, this.stateService.userName$),
      switchMap(([action, userId, userName]) => {
        // Map each annotation group to an observable that saves it individually
        const saveObservables = action.payload.map((annotationGroup) => {
          // Clone the annotation group to avoid modifying the original
          const groupToSave = { ...annotationGroup };

          // Add user information if not present
          if (!groupToSave.user) {
            groupToSave.user = {
              id: userId,
              name: userName,
            };
          }

          // Return an observable for saving this specific annotation group
          return this.annotationsService.saveAnnotationGroup(groupToSave).pipe(
            map(() => groupToSave), // Return the saved group on success
            catchError((error) => {
              console.error(`Error saving annotation group ${groupToSave.id}:`, error);
              // Return null to indicate failure but allow other saves to continue
              return of(null);
            })
          );
        });

        // Use zip to process all saves in parallel but wait for all to complete
        return zip(...saveObservables).pipe(
          map((savedGroups) => {
            // Filter out null values (failed saves)
            const successfulGroups = savedGroups.filter((group) => group !== null);
            const failedCount = savedGroups.length - successfulGroups.length;

            this.stateService.notifyActiveAnnotationsUpdated();

            if (failedCount > 0) {
              return AnnotationActions.annotationsError();
            }

            return AnnotationActions.updateAnnotationGroupsSuccess(successfulGroups);
          }),
          catchError(() => {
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

  commitPendingAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.commitPendingAnnotationGroups),
      withLatestFrom(this.stateService.userId$, this.stateService.userName$),
      // for HTTP requests, we use concatMap to dispatch them in sequence so that the latest annotation state reflects the latest saveAnnotations request
      concatMap(([action, userId, userName]) => {
        const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [];
        action.groups.forEach((annotationGroup) => {
          const group = { ...annotationGroup };
          if (!group.user) {
            group.user = {
              id: userId,
              name: userName,
            };
          }

          annotationGroupSaveObjects.push({
            annotationGroup: group,
            actionType: undefined,
            crudOperation: CrudOperation.save,
          });
        });

        if (annotationGroupSaveObjects.some((group) => group.annotationGroup.estimateLineItemId)) {
          const payload: AnnotationGroupPersistenceData = {
            groupsToCreate: annotationGroupSaveObjects.map((obj) => obj.annotationGroup),
            actionType: ActionType.createGroup,
            groupsToUpdate: [],
            groupIdsToDelete: [],
            takeoffIdsToDelete: [],
          };
          return of(AnnotationActions.linkedAnnotationGroupsPersistenceRequiresHandling(payload));
        } else {
          return this.annotationsService.saveAnnotationGroups(annotationGroupSaveObjects).pipe(
            retryRequestWithIncrementalDelay(5, 500),
            map((_) => {
              this.stateService.notifyActiveAnnotationsUpdated();
              return AnnotationActions.commitPendingAnnotationGroupsSuccess(
                annotationGroupSaveObjects.map((obj) => obj.annotationGroup)
              );
            }),
            catchError((error) => {
              this.toastService.error(
                this.translocoService.translate('sharedAnnotationsDataAccess.failedToSaveAnnotations')
              );
              return of(AnnotationActions.commitPendingAnnotationGroupsError(error));
            })
          );
        }
      })
    )
  );

  commitPendingAnnotationGroupById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.commitPendingAnnotationGroupById),
      withLatestFrom(this.annotationsFacade.pendingAnnotationGroupsById$),
      concatMap(([action, pendingGroupsById]) => {
        const pendingGroup = pendingGroupsById[action.groupId];
        if (!pendingGroup) {
          console.error(`Failed to find pending annotation group by id: ${action.groupId}`);
          return EMPTY;
        }

        const group: AnnotationGroup = cloneDeep(pendingGroup);
        action.patch(group);

        return of(AnnotationActions.commitPendingAnnotationGroups([group]));
      })
    )
  );

  commitPendingAnnotationGroupsByMultiPageId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.commitPendingAnnotationGroupsByMultiPageId),
      withLatestFrom(this.annotationsFacade.pendingAnnotationGroupsById$),
      concatMap(([action, pendingGroupsById]) => {
        const pendingGroups = Object.values(pendingGroupsById);
        const pendingMultiPageRunGroups = pendingGroups?.filter((group) => group.multiPageId === action.multiPageId);
        if (pendingMultiPageRunGroups?.length === 0) {
          console.error(`Failed to find pending annotation group by multi page id: ${action.multiPageId}`);
          return EMPTY;
        }

        return of(AnnotationActions.commitPendingAnnotationGroups(pendingMultiPageRunGroups));
      })
    )
  );

  saveAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.saveAnnotationGroups),
      withLatestFrom(
        this.stateService.userId$,
        this.stateService.userName$,
        this.annotationsFacade.pendingAnnotationGroupsById$
      ),
      // for HTTP requests, we use concatMap to dispatch them in sequence so that the latest annotation state reflects the latest saveAnnotations request
      concatMap(([action, userId, userName, pendingAnnotationGroupsById]) => {
        const pendingAnnotationGroups = action.payload
          .filter((saveObject) => pendingAnnotationGroupsById[saveObject.annotationGroup.id])
          .map((saveObject) => saveObject.annotationGroup);

        action.payload.forEach((saveObject) => {
          if (!saveObject.annotationGroup.user) {
            saveObject.annotationGroup.user = {
              id: userId,
              name: userName,
            };
          }
        });

        const nonPendingAnnotationGroups = action.payload.filter(
          (saveObject) => !pendingAnnotationGroupsById[saveObject.annotationGroup.id]
        );

        const result: Action[] = [];
        if (pendingAnnotationGroups.length) {
          result.push(AnnotationActions.setPendingAnnotationGroups(pendingAnnotationGroups));
        }
        if (nonPendingAnnotationGroups.length) {
          result.push(AnnotationActions.saveNonPendingAnnotationGroups(nonPendingAnnotationGroups));
        }
        return result;
      })
    )
  );

  saveNonPendingAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.saveNonPendingAnnotationGroups),
      concatMap((action) => {
        return this.annotationsService.saveAnnotationGroups(action.payload).pipe(
          retryRequestWithIncrementalDelay(5, 500),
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

        return of(AnnotationActions.updateAnnotationGroups([group]));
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

  deleteAnnotationGroupsByItemIdsFromTypical$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.deleteAnnotationGroupsByItemIdsFromTypical),
      concatMap((action) => {
        return this.annotationsService.deleteAnnotationGroupsByItemIds(action.payload).pipe(
          mergeMap(() => [
            AnnotationActions.deleteAnnotationGroupsByItemIdsFromTypicalSuccess(action.payload),
            AnnotationEvents.deleteAnnotationGroupsByItemIdsFromTypicalSuccess(action.payload),
          ]),
          catchError((_) => {
            return of(
              AnnotationActions.deleteAnnotationGroupsByItemIdsFromTypicalError(),
              AnnotationEvents.deleteAnnotationGroupsByItemIdsFromTypicalError()
            );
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
        //ensures that each object in the new array is a separate clone of the original object, allowing the modifying of the order property without violating immutability.
        const annotationGroupsClone = annotationGroups.map((group) => ({ ...group }));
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
    this.resetBaseFiltersOnEstimateChange();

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

  private resetBaseFiltersOnEstimateChange() {
    this.estimatesApi.selectedEstimateId$.pipe(takeUntil(this.unsubscribe$), distinctUntilChanged()).subscribe(() => {
      this.store.dispatch(AnnotationActions.updateAnnotationBaseFilters(new AnnotationFilterState()));
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
