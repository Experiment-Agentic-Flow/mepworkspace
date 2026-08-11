import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of, switchMap, takeUntil } from 'rxjs';
import { WorkPackagesService } from '../services/work-packages.service';
import * as WorkPackagesActions from './work-packages.actions';

@Injectable()
export class WorkPackagesEffects {
  private static readonly API_CONTEXTS = {
    getByProject: 'work-packages.work-package-list-by-project',
    getAll: 'work-packages.work-package-list',
    getById: 'work-packages.work-package-get',
    getCreationDefaults: 'work-packages.creation-defaults',
    create: 'work-packages.work-package-create',
    update: 'work-packages.work-package-update',
    delete: 'work-packages.work-package-delete',
  } as const;

  private readonly actions$ = inject(Actions);
  private readonly workPackagesService = inject(WorkPackagesService);

  //--- both query effects race against the shared store slice, so a newer dispatch of either
  //--- type must cancel an in-flight request of the other type to prevent an out-of-order
  //--- network response from overwriting the store with stale/mismatched results
  getWorkPackagesByProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WorkPackagesActions.getWorkPackagesByProject),
      switchMap((action) =>
        this.workPackagesService
          .getWorkPackagesByProject(
            action.projectId,
            action.request,
            action.apiMessagesContext ?? WorkPackagesEffects.API_CONTEXTS.getByProject
          )
          .pipe(
            takeUntil(this.actions$.pipe(ofType(WorkPackagesActions.getAllWorkPackages))),
            map((response) =>
              WorkPackagesActions.getWorkPackagesByProjectSuccess({
                workPackages: response.data ?? [],
                pagination: response.pagination ?? {},
              })
            ),
            catchError((error) =>
              of(WorkPackagesActions.getWorkPackagesByProjectFailure({ error: error?.message ?? String(error) }))
            )
          )
      )
    )
  );

  getAllWorkPackages$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WorkPackagesActions.getAllWorkPackages),
      switchMap((action) =>
        this.workPackagesService
          .getAllWorkPackages(action.request, action.apiMessagesContext ?? WorkPackagesEffects.API_CONTEXTS.getAll)
          .pipe(
            takeUntil(this.actions$.pipe(ofType(WorkPackagesActions.getWorkPackagesByProject))),
            map((response) =>
              WorkPackagesActions.getAllWorkPackagesSuccess({
                workPackages: response.data ?? [],
                pagination: response.pagination ?? {},
              })
            ),
            catchError((error) =>
              of(WorkPackagesActions.getAllWorkPackagesFailure({ error: error?.message ?? String(error) }))
            )
          )
      )
    )
  );

  getWorkPackage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WorkPackagesActions.getWorkPackage),
      mergeMap((action) =>
        this.workPackagesService
          .getWorkPackage(action.id, action.apiMessagesContext ?? WorkPackagesEffects.API_CONTEXTS.getById)
          .pipe(
            map((workPackage) => WorkPackagesActions.getWorkPackageSuccess({ workPackage })),
            catchError((error) =>
              of(WorkPackagesActions.getWorkPackageFailure({ error: error?.message ?? String(error) }))
            )
          )
      )
    )
  );

  getCreationDefaults$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WorkPackagesActions.getCreationDefaults),
      mergeMap((action) =>
        this.workPackagesService
          .getCreationDefaults(
            action.projectId,
            action.prefix,
            action.apiMessagesContext ?? WorkPackagesEffects.API_CONTEXTS.getCreationDefaults
          )
          .pipe(
            map((defaults) => WorkPackagesActions.getCreationDefaultsSuccess({ defaults })),
            catchError((error) =>
              of(WorkPackagesActions.getCreationDefaultsFailure({ error: error?.message ?? String(error) }))
            )
          )
      )
    )
  );

  createWorkPackage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WorkPackagesActions.createWorkPackage),
      mergeMap((action) =>
        this.workPackagesService
          .createWorkPackage(action.request, action.apiMessagesContext ?? WorkPackagesEffects.API_CONTEXTS.create)
          .pipe(
            map((workPackage) => WorkPackagesActions.createWorkPackageSuccess({ workPackage })),
            catchError((error) =>
              of(WorkPackagesActions.createWorkPackageFailure({ error: error?.message ?? String(error) }))
            )
          )
      )
    )
  );

  updateWorkPackage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WorkPackagesActions.updateWorkPackage),
      mergeMap((action) =>
        this.workPackagesService
          .updateWorkPackage(
            action.id,
            action.request,
            action.apiMessagesContext ?? WorkPackagesEffects.API_CONTEXTS.update
          )
          .pipe(
            map((workPackage) => WorkPackagesActions.updateWorkPackageSuccess({ workPackage })),
            catchError((error) =>
              of(WorkPackagesActions.updateWorkPackageFailure({ error: error?.message ?? String(error) }))
            )
          )
      )
    )
  );

  deleteWorkPackage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WorkPackagesActions.deleteWorkPackage),
      mergeMap((action) =>
        this.workPackagesService
          .deleteWorkPackage(action.id, action.apiMessagesContext ?? WorkPackagesEffects.API_CONTEXTS.delete)
          .pipe(
            map(() => WorkPackagesActions.deleteWorkPackageSuccess({ id: action.id })),
            catchError((error) =>
              of(WorkPackagesActions.deleteWorkPackageFailure({ error: error?.message ?? String(error) }))
            )
          )
      )
    )
  );
}
