import { inject, Injectable } from '@angular/core';
import { Workshop } from '@hcworkspace/fabui/shared/settings';
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as SettingsActions from './settings.actions';
import { settingsQuery } from './settings.selectors';

@Injectable({ providedIn: 'root' })
export class SettingsFacade {
  readonly workshops$: Observable<Workshop[]>;
  readonly loading$: Observable<boolean>;
  readonly error$: Observable<unknown>;

  readonly createWorkshopSuccess$: Observable<{ workshop: Workshop }>;
  readonly createWorkshopFailure$: Observable<{ error: unknown; isConflict: boolean }>;
  readonly updateWorkshopSuccess$: Observable<{ workshop: Workshop }>;
  readonly updateWorkshopFailure$: Observable<{ error: unknown; isConflict: boolean }>;
  readonly patchWorkshopNameSuccess$: Observable<{ workshop: Workshop }>;
  readonly patchWorkshopNameFailure$: Observable<{ error: unknown; isConflict: boolean }>;
  readonly deleteWorkshopSuccess$: Observable<{ id: string }>;
  readonly deleteWorkshopFailure$: Observable<void>;

  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);

  constructor() {
    this.workshops$ = this.store.pipe(select(settingsQuery.getWorkshops));
    this.loading$ = this.store.pipe(select(settingsQuery.getLoading));
    this.error$ = this.store.pipe(select(settingsQuery.getError));

    this.createWorkshopSuccess$ = this.actions$.pipe(ofType(SettingsActions.createWorkshopSuccess));
    this.createWorkshopFailure$ = this.actions$.pipe(ofType(SettingsActions.createWorkshopFailure));
    this.updateWorkshopSuccess$ = this.actions$.pipe(ofType(SettingsActions.updateWorkshopSuccess));
    this.updateWorkshopFailure$ = this.actions$.pipe(ofType(SettingsActions.updateWorkshopFailure));
    this.patchWorkshopNameSuccess$ = this.actions$.pipe(ofType(SettingsActions.patchWorkshopNameSuccess));
    this.patchWorkshopNameFailure$ = this.actions$.pipe(ofType(SettingsActions.patchWorkshopNameFailure));
    this.deleteWorkshopSuccess$ = this.actions$.pipe(ofType(SettingsActions.deleteWorkshopSuccess));
    this.deleteWorkshopFailure$ = this.actions$.pipe(ofType(SettingsActions.deleteWorkshopFailure));
  }

  getWorkshops(apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { apiMessagesContext } : {};
    this.store.dispatch(SettingsActions.getWorkshops(payload));
  }

  createWorkshop(workshop: { name: string }, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { workshop, apiMessagesContext } : { workshop };
    this.store.dispatch(SettingsActions.createWorkshop(payload));
  }

  updateWorkshop(id: string, workshop: { name: string }, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { id, workshop, apiMessagesContext } : { id, workshop };
    this.store.dispatch(SettingsActions.updateWorkshop(payload));
  }

  patchWorkshopName(id: string, name: string, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { id, name, apiMessagesContext } : { id, name };
    this.store.dispatch(SettingsActions.patchWorkshopName(payload));
  }

  deleteWorkshop(id: string, apiMessagesContext?: string): void {
    const payload = apiMessagesContext ? { id, apiMessagesContext } : { id };
    this.store.dispatch(SettingsActions.deleteWorkshop(payload));
  }
}
