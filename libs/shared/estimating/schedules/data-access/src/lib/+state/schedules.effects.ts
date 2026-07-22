import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  HubAction,
  createSignalRHub,
  findHub,
  signalrConnected,
  signalrDisconnected,
  signalrError,
  signalrHubUnstarted,
  startSignalRHub,
  stopSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { catchError, concatMap, filter, from, map, merge, of, reduce, switchMap, take, takeUntil } from 'rxjs';
import { AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/schedules/tokens';
import { Guid } from 'guid-typescript';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import * as SchedulesActions from './schedules.actions';
import { TranslocoService } from '@jsverse/transloco';
import {
  ContentListManagementEvents,
  ContentListManagementCommands,
} from '@hcworkspace/shared/content/list-management/api';
import { Store } from '@ngrx/store';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SchedulesFacade } from './schedules.facade';
import { SchedulesPartialState } from './schedules.reducer';
import { SchedulesService } from '../services/schedules.service';
import { AiDesignationsOrchestrationRequest, AISchedule } from '@hcworkspace/shared/estimating/schedules/model';
import { AssembliesActions } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { AutocountEvents } from '@hcworkspace/shared/estimating/autocount/api';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrHubUnstarted,
  signalrConnected,
  signalrDisconnected,
  signalrError,
  findHub,
};

@Injectable()
export class SchedulesEffects {
  constructor(
    private actions$: Actions,
    private actionsHub$: Actions<HubAction>,
    private toastService: MepToastService,
    private schedulesService: SchedulesService,
    private translocoService: TranslocoService,
    protected store: Store<SchedulesPartialState>,
    private estimatesApi: EstimatesApi,
    private schedulesFacade: SchedulesFacade,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    @Inject(AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE) private aiDesignationsSagaHub
  ) {}

  getAiDesignations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SchedulesActions.getAiDesignations),
      switchMap((action) => {
        const aiDesignationsRequest: AiDesignationsOrchestrationRequest = {
          correlationId: Guid.create().toString(),
          snapshotImageUrl: action.aiDesignationsRequest.snapshotImageUrl,
          drawingId: action.aiDesignationsRequest.drawingId,
          estimateId: action.aiDesignationsRequest.estimateId,
        };

        return this.schedulesService.getAiSchedules(aiDesignationsRequest).pipe(
          map((_) => {
            return SchedulesActions.getAiDesignationsStarted();
          }),
          catchError((error) => {
            this.toastService.error(
              this.translocoService.translate('schedules.scheduleReader.getAiDesignationsFailed')
            );
            return of(
              SchedulesActions.getAiDesignationsFailed({
                aiSchedule: {
                  id: '',
                  drawingId: action.aiDesignationsRequest.drawingId,
                  name: '',
                  designations: [],
                },
              })
            );
          })
        );
      })
    )
  );

  createAiDesignationsAndContentList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SchedulesActions.createAiDesignationsAndContentList),
      switchMap((action) => {
        const requests = action.schedules.map((schedule) => ({
          estimateId: action.estimateId,
          entityId: action.estimateId,
          designations: schedule.designations,
          description: schedule.contentList.description,
          categories: [action.listCategories],
          correlationId: Guid.create().toString(),
          parentId: schedule.contentList.parentId,
          drawingId: schedule.drawingId,
        }));

        return this.schedulesService.createAiDesignationsAndContentList(requests).pipe(
          map(() => {
            return SchedulesActions.createAiDesignationsAndContentListStarted();
          })
        );
      })
    )
  );

  listenToAiDesignationsEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName === this.aiDesignationsSagaHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onGetAiDesignationsSuccess$ = hub
          .on<{
            schedules;
          }>('GetAIDesignationsSuccess')
          .pipe(
            map((result) => {
              //Only show messages if schedule is in the list of schedules in progress
              //This is to avoid showing messages for old requests that are no longer relevant
              const schedulesInProgress = this.schedulesFacade.aiSchedulesInProgress();
              const ScheduleInProgress = schedulesInProgress?.find(
                (schedule) => schedule.drawingId == result.schedules[0].drawingId
              );
              if (!ScheduleInProgress) {
                return { type: 'NO_ACTION' };
              }

              if (!result.schedules[0].designations || result.schedules[0].designations.length == 0) {
                this.toastService.error(
                  this.translocoService.translate('schedules.scheduleReader.getAiDesignationsNoResultsFound')
                );
                return SchedulesActions.getAiDesignationsNoResultsFound({ aiSchedule: result.schedules[0] });
              } else {
                this.toastService.success(
                  this.translocoService.translate('schedules.scheduleReader.getAiDesignationsSuccess')
                );
                return SchedulesActions.getAiDesignationsReturned({
                  aiSchedule: this.getSchedule(result.schedules),
                  listCategories: ScheduleInProgress.listCategories,
                });
              }
            })
          );

        const onCreateAiDesignationsAndContentListSuccess$ = hub
          .on<{
            drawingId;
            correlationId;
            listId;
            description;
            hasChildren;
            isSeeded;
            orderKey;
            entityId;
          }>('CreateAiDesignationsAndContentListSuccess')
          .pipe(
            switchMap((result) => {
              const actions = [];
              if (result.listId != null) {
                const contentList = {
                  id: result.listId,
                  description: result.description,
                  parentId: null,
                  hasChildren: result.hasChildren,
                  isSeeded: result.isSeeded,
                  orderKey: result.orderKey,
                  entityId: result.entityId,
                };
                actions.push(ContentListManagementCommands.listAdded({ list: contentList }));
              }
              actions.push(
                SchedulesActions.createAiDesignationsSuccess({
                  drawingId: result.drawingId,
                  description: result.description,
                  listId: result.listId,
                })
              );
              return actions;
            })
          );

        const onCreateAiDesignationsAndContentListFailed$ = hub
          .on<{
            correlationId;
            description;
            errorMessage;
          }>('CreateAiDesignationsAndContentListFailed')
          .pipe(
            switchMap((result) => {
              return [
                SchedulesActions.createAiDesignationsFailed({
                  correlationId: result.correlationId,
                  description: result.description,
                  errorMessage: result.errorMessage,
                }),
              ];
            })
          );

        const onGetAiDesignationsFailed$ = hub
          .on<{
            drawingId;
          }>('GetAiDesignationsFailed')
          .pipe(
            map((result) => {
              //Only show messages if schedule is in the list of schedules in progress
              //This is to avoid showing messages for old requests that are no longer relevant
              const schedulesInProgress = this.schedulesFacade.aiSchedulesInProgress();
              if (
                !schedulesInProgress ||
                !schedulesInProgress.find((schedule) => schedule.drawingId == result.drawingId)
              ) {
                return { type: 'NO_ACTION' };
              }

              this.toastService.error(
                this.translocoService.translate('schedules.scheduleReader.getAiDesignationsFailed')
              );
              return SchedulesActions.getAiDesignationsFailed({
                aiSchedule: {
                  id: '',
                  drawingId: result.drawingId,
                  name: '',
                  designations: [],
                },
              });
            })
          );
        return merge(
          onGetAiDesignationsSuccess$,
          onCreateAiDesignationsAndContentListSuccess$,
          onCreateAiDesignationsAndContentListFailed$,
          onGetAiDesignationsFailed$,
          of(ngrxSignalr.startSignalRHub(hub)) // this dispatches signalrConnected
        );
      })
    )
  );

  //As a list can be either a schedule or a designation, we need to check all category types to determine if the name already exists
  // as at this point in the process we are unsure if this will be saved as a schedule or designation
  // if either a schedule or designation with the same name exists we will add a timestamp to the end of the name
  // to ensure uniqueness and avoid conflicts with content list management when the list is saved
  getAiDesignationsReturned$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SchedulesActions.getAiDesignationsReturned),
      switchMap((action) => {
        const categories = action.listCategories;
        const entityId = this.estimatesApi.selectedEstimateId();
        const requestId = action.aiSchedule.drawingId;
        const description = action.aiSchedule.name ?? '';

        return from(categories).pipe(
          concatMap((category) => {
            this.store.dispatch(
              ContentListManagementCommands.checkListExists({
                description,
                categories: [category],
                parentId: null,
                entityId,
                requestId,
              })
            );
            return this.actions$.pipe(
              ofType(ContentListManagementEvents.checkListExistsComplete),
              filter((a) => a.requestId === requestId && a.entityId === entityId),
              take(1)
            );
          }),
          reduce((acc: any[], a) => [...acc, a], [] as any[]),
          switchMap((responses) => {
            const existsInContentLists = responses.some((r: any) => r.exists);
            const existsInAiSchedules = this.schedulesFacade.aiSchedulesPending().some((s) => s.name === description);
            const isDuplicate = existsInContentLists || existsInAiSchedules;
            const listName = isDuplicate ? `${description}_${this.getDateTimeString()}` : description;
            const itemId = this.schedulesFacade.currentSchedule().id;
            this.sharedGraphicalTakeoffApi.selectionRectangleComplete(listName, itemId);
            return of(
              SchedulesActions.getAiDesignationsSuccess({ listName, scheduleId: itemId, drawingId: requestId })
            );
          })
        );
      })
    )
  );

  //Clear all schedules when the user runs AI for selected drawings to ensure that the new schedules are loaded and displayed correctly
  runAIForSelectedDrawingsV2$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountEvents.runAIForSelectedDrawingsV2),
      map(() => {
        return SchedulesActions.deleteAllSchedules();
      })
    )
  );

  loadSchedules$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SchedulesActions.loadSchedules),
      switchMap((action) => {
        const { listCategories, estimateId } = action;

        const failure$ = this.actions$.pipe(ofType(ContentListManagementEvents.listsLoadedFailure), take(1));

        return from(listCategories).pipe(
          concatMap((category) => {
            this.store.dispatch(
              ContentListManagementCommands.loadLists({ categories: category, entityId: estimateId })
            );
            return this.actions$.pipe(
              ofType(ContentListManagementEvents.expandedListsLoadedSuccess),
              filter((_): boolean => !!this.schedulesFacade.loadingInProgress()),
              take(1),
              map((event) => ({ category, loadedLists: event.loadedLists || [] }))
            );
          }),
          takeUntil(failure$),
          reduce(
            (acc: { list: any; category: string[] }[], { category, loadedLists }) => [
              ...acc,
              ...loadedLists.map((list) => ({ list, category })),
            ],
            []
          ),
          switchMap((loadedListsWithCategory) => {
            const loadedLists = loadedListsWithCategory.map(({ list }) => list);
            if (!loadedLists.length) {
              return of(SchedulesActions.loadSchedulesSuccess({ schedules: [] }));
            }

            return this.schedulesService.getAiDesignationsByListIds(loadedLists.map((list) => list.id)).pipe(
              map((assemblies) =>
                SchedulesActions.loadSchedulesSuccess({
                  schedules: loadedListsWithCategory
                    .map(
                      ({ list, category }) =>
                        ({
                          id: list.id,
                          drawingId: '',
                          listCategories: category,
                          designations: assemblies
                            .filter((assembly) => assembly.listId === list.id && !!assembly.key)
                            .map((assembly) => ({
                              id: assembly.id,
                              key: assembly.key,
                              description: assembly.description,
                            })),
                          name: list.description,
                          category: assemblies.find((assembly) => assembly.listId === list.id)?.scheduleCategory || '',
                        }) as AISchedule
                    )
                    .filter((schedule) => schedule.designations.length > 0),
                })
              ),
              catchError(() => {
                this.toastService.error(
                  this.translocoService.translate('schedulesDataAccess.effects.loadSchedulesFailed')
                );
                return of(SchedulesActions.loadSchedulesFailed());
              })
            );
          })
        );
      })
    )
  );

  deleteAssemblySuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.deleteAssemblySuccess),
      map((action) => SchedulesActions.deleteDesignationFromLoadedSchedule({ assemblyId: action.assemblyId }))
    )
  );

  listDeletedSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementEvents.listDeletedSuccess),
      map((action) => SchedulesActions.deleteLoadedScheduleSuccess({ listId: action.listId }))
    )
  );

  private getDateTimeString() {
    const now = new Date();

    const year = now.getFullYear();
    // getMonth() is 0-indexed (0=January), so we add 1
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    const formattedDateTime = `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;

    return formattedDateTime;
  }

  //Temporary solution to show the key and description of the designations in the schedule
  //This will be removed when we implement they key and description columns in the UI
  private getSchedule(schedules): AISchedule {
    const schedule = schedules[0];
    const pageTranslated = this.translocoService.translate('schedules.scheduleReader.page');
    const scheduleTranslated = this.translocoService.translate('schedules.scheduleReader.schedule');
    schedule.name = !!schedule.name
      ? schedule.name
      : `${this.schedulesFacade.aiSelectedDrawing()?.name}, ${pageTranslated} ${this.schedulesFacade.aiSelectedDrawing().pageNumber}: ${scheduleTranslated}`;

    schedule.designations = schedule.designations.map((d) => {
      return {
        ...d,
        key: d.id,
      };
    });
    return schedule;
  }
}
