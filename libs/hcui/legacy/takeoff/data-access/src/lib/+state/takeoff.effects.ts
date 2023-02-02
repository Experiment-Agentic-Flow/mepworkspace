import { TakeoffFacade } from './takeoff.facade';
import { Injectable } from '@angular/core';
import { Actions, createEffect,ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { fetch, pessimisticUpdate } from '@nrwl/angular';
import {
  LoadTakeoff,
  TakeoffLoadError,
  TakeoffActionTypes,
  SaveTakeoff,
  TakeoffSaveError,
  TakeoffSaved,
  DeleteTakeoff,
  TakeoffDeleted,
  ChangeTakeoffScale,
  DeleteTakeoffError,
  TakeoffRecordsLoaded,
  NewRunUpdated,
  AddTakeoffCanvasCommand,
  NewRunEnded,
  NewRunCancelled,
  NewRunStarted,
  EndNewRun,
  StartNewRun,
  LoadUniqueLuckinsTakeoffItems,
  UniqueLuckinsTakeoffItemsLoaded,
  AddNewLuckinsTakeoffItem,
  NewLuckinsTakeoffItemAdded,
} from './takeoff.actions';
import { TakeoffService } from '../services/takeoff.service';
import { map, tap, withLatestFrom } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { HttpErrorResponse } from '@angular/common/http';
import { ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { TakeoffDataModel, TakeoffViewModel } from '@hcworkspace/hcui/legacy/takeoff/model';
import { CanvasCommandRequest, COMMAND } from '@hcworkspace/shared/canvas-framework/model';
import { TakeoffState } from './takeoff.reducer';

@Injectable()
export class TakeoffEffects {
  saveTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffActionTypes.SaveTakeoff),
      withLatestFrom(this.takeoffStateStore$),
      pessimisticUpdate({
        run: (action: SaveTakeoff, state: any) => {
          //devnote: can have a null action.payload.secondaryPayload but it exists in state.
          //This infers we're in the estimate and doing a delete on an existing estimate
          //and secondaryPayload cache/Map isn't yet set in the takeofffacade, so retrieve it from state
          if (!action.payload.secondaryPayload) {
            const target = state.takeoff.auditTrail.find((x) => x.id === action.payload.itemId);
            if (target) {
              action.payload.secondaryPayload = target;
              const quantityVar =
                action.counts.countedLength === 0 ? action.counts.countedCount : action.counts.countedLength;
              action.payload.secondaryPayload.quantity = quantityVar;
            }
          }

          const target: TakeoffViewModel = state.takeoff.list.find((x) => x.itemId === action.payload.itemId);

          //if no primaryPayload lets check to see if this is an edit from an existing ticksheet row
          if (!action.payload.primaryPayload) {
            if (target && target.primaryPayload) {
              action.payload.primaryPayload = target.primaryPayload;
            }
          }

          //target does not exist with annotations (circle, arrow on canvase are annotations vs a length or count canvas takeoff)
          if (action.payload.groupOrder == null && target) {
            action.payload.groupOrder = target.groupOrder;
          }

          if (action.payload.secondaryPayload) {
            action.payload.secondaryPayload.estimateId = state.estimates.selectedId;
          }

          const objectToSave: TakeoffDataModel = {
            groupId: action.payload.groupId,
            groupOrder: action.payload.groupOrder,
            itemId: action.payload.itemId,
            auditType: action.payload.auditType,
            primaryPayload: JSON.stringify(action.payload.primaryPayload),
            secondaryPayload: JSON.stringify(action.payload.secondaryPayload),
          };

          return this.takeoffService.saveTakeoffRecords(objectToSave).pipe(
            tap((_) => this.logsFacade.saveLog('Takeoff Saved.', 'success')),
            map((data) => {
              return new TakeoffSaved(data, action.counts);
            })
          );
        },
        onError: (action: SaveTakeoff, error) => {
          this.logsFacade.saveLog('Error saving Takeoff', 'error');
          this.apiErrorRaise(error, 'SaveTakeoff');
          return new TakeoffSaveError(error);
        },
      })
    )
  );

  loadTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffActionTypes.LoadTakeoff),
      fetch({
        run: (action: LoadTakeoff) => {
          return this.takeoffService.getAllTakeoffRecordsByDrawingId(action.payload).pipe(
            map((data) => {
              return new TakeoffRecordsLoaded(data);
            })
          );
        },
        onError: (action: LoadTakeoff, error) => {
          this.apiErrorRaise(error, 'LoadTakeoff');
          return new TakeoffLoadError(error);
        },
      })
    )
  );

  startRun$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffActionTypes.StartNewRun),
      fetch({
        run: (action: StartNewRun) => {
          const newRun = this.takeoffService.createNewRun(action.drawingId, action.estimateId, action.options);
          return new NewRunStarted(newRun);
        },
        onError: (action: StartNewRun, error) => {
          this.apiErrorRaise(error, 'StartNewRun');
          return new TakeoffLoadError(error);
        },
      })
    )
  );

  runStarted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffActionTypes.NewRunStarted),
      fetch({
        run: (action: NewRunStarted) => {
          if (action.payload.secondaryPayload.isValid) {
            //build new canvas command request
            const commandRequest: CanvasCommandRequest = {
              command: COMMAND.startRun,
              commandArgs: action.payload.secondaryPayload,
              message: null,
            };
            return this.toolsService.buildCommand(commandRequest).pipe(
              map((data) => {
                return new AddTakeoffCanvasCommand(data);
              })
            );
          }
        },
        onError: (action: NewRunStarted, error) => {
          this.apiErrorRaise(error, 'RunStarted');
          return new TakeoffLoadError(error);
        },
      })
    )
  );

  runUpdated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffActionTypes.NewRunUpdated),
      withLatestFrom(this.takeoffStateStore$),
      fetch({
        run: (action: NewRunUpdated, state: any) => {
          const newRun = state.takeoff.newRun ? state.takeoff.newRun.secondaryPayload : null;
          if (newRun && action.options) {
            //if the audittrail changed we may need to issue a new canvas command
            const updatedRun = { ...newRun, ...action.options };
            if (this.toolsService.validateTakeoffArgs(updatedRun)) {
              //build new canvas command request
              const commandRequest: CanvasCommandRequest = {
                command: COMMAND.startRun,
                commandArgs: updatedRun,
                message: 'Get your run on',
              };
              return this.toolsService.buildCommand(commandRequest).pipe(
                map((data) => {
                  return new AddTakeoffCanvasCommand(data);
                })
              );
            }
          }
        },
        onError: (action: NewRunUpdated, error) => {
          this.apiErrorRaise(error, 'RunStarted');
          return new TakeoffLoadError(error);
        },
      })
    )
  );

  endRun$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffActionTypes.EndNewRun),
      withLatestFrom(this.takeoffStateStore$),
      fetch({
        run: (action: EndNewRun, state: any) => {
          if (state.takeoff.newRun && state.takeoff.runValid) {
            if (!state.takeoff.newRun.secondaryPayload.estimateId) {
              state.takeoff.newRun.secondaryPayload.estimateId = state.estimates.selectedId;
              state.takeoff.newRun.secondaryPayload.isValid = true;
            }

            const objectToSave: TakeoffDataModel = {
              groupId: state.takeoff.newRun.groupId,
              itemId: state.takeoff.newRun.itemId,
              auditType: state.takeoff.newRun.auditType,
              primaryPayload: state.takeoff.newRun.primaryPayload
                ? JSON.stringify(state.takeoff.newRun.primaryPayload)
                : '[]',
              secondaryPayload: JSON.stringify(state.takeoff.newRun.secondaryPayload),
            };
            let nextRun = null;
            if (action.autoRun) {
              nextRun = this.takeoffService.createNewRunOptionsFromLastRun(
                state.takeoff.newRun.secondaryPayload,
                action.includes
              );
            }

            return this.takeoffService.saveTakeoffRecords(objectToSave).pipe(
              tap((_) => this.logsFacade.saveLog('Takeoff Saved.', 'success')),
              map((data) => {
                return new NewRunEnded(data, true, nextRun);
              })
            );
          }
        },
        onError: (action: EndNewRun, error) => {
          this.apiErrorRaise(error, 'EndNewRun');
          return new TakeoffLoadError(error);
        },
      })
    )
  );

  runEnded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffActionTypes.NewRunEnded),
      fetch({
        run: (action: NewRunEnded) => {
          if (action.generateCommand) {
            //build new canvas command request
            const commandRequest: CanvasCommandRequest = {
              command: COMMAND.endRun,
              commandArgs: null,
              message: null,
            };
            return this.toolsService.buildCommand(commandRequest).pipe(
              map((data) => {
                return new AddTakeoffCanvasCommand(data);
              })
            );
          }
        },
        onError: (action: NewRunEnded, error) => {
          this.apiErrorRaise(error, 'RunEnded');
          return new TakeoffLoadError(error);
        },
      })
    )
  );

  runCancelled$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffActionTypes.NewRunCancelled),
      fetch({
        run: (action: NewRunCancelled) => {
          //build new canvas command request
          const commandRequest: CanvasCommandRequest = {
            command: COMMAND.cancelRun,
            commandArgs: null,
            message: null,
          };
          return this.toolsService.buildCommand(commandRequest).pipe(
            map((data) => {
              return new AddTakeoffCanvasCommand(data);
            })
          );
        },
        onError: (action: NewRunCancelled, error) => {
          this.apiErrorRaise(error, 'RunCancelled');
          return new TakeoffLoadError(error);
        },
      })
    )
  );

  changeScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffActionTypes.ChangeTakeoffScale),
      fetch({
        run: (action: ChangeTakeoffScale) => {
          return this.takeoffService.changeTakeoffScaleByDrawingId(action.payload, action.scale).pipe(
            map((data) => {
              return new TakeoffRecordsLoaded(data);
            })
          );
        },
        onError: (action: ChangeTakeoffScale, error) => {
          this.apiErrorRaise(error, 'ChangeTakeoffScale');
          return new TakeoffLoadError(error);
        },
      })
    )
  );

  deleteTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffActionTypes.DeleteTakeoff),
      pessimisticUpdate({
        run: (action: DeleteTakeoff) => {
          return this.takeoffService.deleteTakeoffByGroupId(action.payload.drawingId, action.payload.groupId).pipe(
            map((data) => {
              this.logsFacade.saveLogSuccess(data.message, 'success');
              return new TakeoffDeleted(data);
            })
          );
        },
        onError: (action: DeleteTakeoff, error) => {
          this.logsFacade.saveLog('Error deleting takeoff: ' + error, 'error');
          this.apiErrorRaise(error, 'DeleteTakeoff');
          return new DeleteTakeoffError(error);
        },
      })
    )
  );

  getUniqueLuckinsTakeoffItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffActionTypes.LoadUniqueLuckinsTakeoffItems),
      fetch({
        run: (action: LoadUniqueLuckinsTakeoffItems) => {
          return this.takeoffService.getUniqueTakeoffForUkEstimate(action.estimateId).pipe(
            map((data) => {
              return new UniqueLuckinsTakeoffItemsLoaded(data);
            })
          );
        },
        onError: (action: LoadUniqueLuckinsTakeoffItems, error) => {
          this.apiErrorRaise(error, 'Get Unique Luckins Takeoff Item');
          return new TakeoffLoadError(error);
        },
      })
    )
  );

  addNewTakeoffItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffActionTypes.AddNewLuckinsTakeoffItem),
      withLatestFrom(this.takeoffStateStore$),
      fetch({
        run: (action: AddNewLuckinsTakeoffItem, state: any) => {
          const isExistingItem = state.takeoff.uniqueLuckinsTakeoffItems.some(
            (x) => x.fittingEntryId === action.takeoffItem.fittingEntryId
          );
          if (!isExistingItem) {
            return new NewLuckinsTakeoffItemAdded(action.takeoffItem);
          }
        },
      })
    )
  );

  constructor(
    private takeoffStateStore$: Store<TakeoffState>,
    private actions$: Actions,
    private takeoffService: TakeoffService,
    private toolsService: ToolsService,
    private logsFacade: LogsFacade,
    private takeoffFacade: TakeoffFacade
  ) {}
  errorMessage = { customText: '', error: '' };

  private apiErrorRaise(error: any, action: string) {
    if (error instanceof HttpErrorResponse) {
      this.errorMessage.customText = 'Backend returned error message in action: ' + action + '.';
      this.errorMessage.error = JSON.stringify(error.message);
    } else {
      this.errorMessage.customText = 'A client-side or network error occurred in action: ' + action + '.';
      this.errorMessage.error = JSON.stringify(error.message);
    }
    this.takeoffFacade.raiseApiError(this.errorMessage);
  }
}
