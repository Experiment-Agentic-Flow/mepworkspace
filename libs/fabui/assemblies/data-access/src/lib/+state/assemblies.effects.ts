import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { WebStorageBehavior, WebStorageContext } from '@hcworkspace/fabui/shared/web-storage/models';
import { WebStorageService } from '@hcworkspace/fabui/shared/web-storage/data-access';
import { catchError, map, mergeMap, of, tap } from 'rxjs';
import { AssembliesService } from '../services/assemblies.service';
import * as AssembliesActions from './assemblies.actions';

@Injectable()
export class AssembliesEffects {
  private static readonly API_CONTEXTS = {
    load: 'assemblies.assembly-list',
    getById: 'assemblies.assembly-get',
    getCreationDefaults: 'assemblies.creation-defaults',
    create: 'assemblies.assembly-create',
    update: 'assemblies.assembly-update',
    delete: 'assemblies.assembly-delete',
  } as const;

  private static readonly STORAGE_KEYS = {
    colorizeEnabled: {
      key: 'fabui.assemblies.colorizeEnabled',
      behavior: WebStorageBehavior.Local,
    } as WebStorageContext<boolean>,
    tagsEnabled: {
      key: 'fabui.assemblies.tagsEnabled',
      behavior: WebStorageBehavior.Local,
    } as WebStorageContext<boolean>,
    selectionMode: { key: 'fabui.assemblies.selectionMode', behavior: WebStorageBehavior.Local } as WebStorageContext<
      'assemblies' | 'parts'
    >,
  } as const;

  private readonly actions$ = inject(Actions);
  private readonly assembliesService = inject(AssembliesService);
  private readonly webStorageService = inject(WebStorageService);

  loadAssemblies$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadAssemblies),
      mergeMap((action) =>
        this.assembliesService
          .searchAssemblies(action.request, action.apiMessagesContext ?? AssembliesEffects.API_CONTEXTS.load)
          .pipe(
            map((response) =>
              AssembliesActions.loadAssembliesSuccess({
                assemblies: response.data ?? [],
                pagination: response.pagination ?? {},
              })
            ),
            catchError((error) =>
              of(AssembliesActions.loadAssembliesFailure({ error: error?.message ?? String(error) }))
            )
          )
      )
    )
  );

  getAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.getAssembly),
      mergeMap((action) =>
        this.assembliesService
          .getAssembly(action.id, action.apiMessagesContext ?? AssembliesEffects.API_CONTEXTS.getById)
          .pipe(
            map((assembly) => AssembliesActions.getAssemblySuccess({ assembly })),
            catchError((error) => of(AssembliesActions.getAssemblyFailure({ error: error?.message ?? String(error) })))
          )
      )
    )
  );

  getCreationDefaults$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.getCreationDefaults),
      mergeMap((action) =>
        this.assembliesService
          .getCreationDefaults(
            action.projectId,
            action.prefix,
            action.apiMessagesContext ?? AssembliesEffects.API_CONTEXTS.getCreationDefaults
          )
          .pipe(
            map((defaults) => AssembliesActions.getCreationDefaultsSuccess({ defaults })),
            catchError((error) =>
              of(AssembliesActions.getCreationDefaultsFailure({ error: error?.message ?? String(error) }))
            )
          )
      )
    )
  );

  createAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.createAssembly),
      mergeMap((action) =>
        this.assembliesService
          .createAssembly(action.request, action.apiMessagesContext ?? AssembliesEffects.API_CONTEXTS.create)
          .pipe(
            map((assembly) => AssembliesActions.createAssemblySuccess({ assembly })),
            catchError((error) => {
              const message: string = error?.error?.detail ?? error?.message ?? String(error);
              return of(AssembliesActions.createAssemblyFailure({ error: message }));
            })
          )
      )
    )
  );

  updateAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.updateAssembly),
      mergeMap((action) =>
        this.assembliesService
          .patchAssembly(action.id, action.request, action.apiMessagesContext ?? AssembliesEffects.API_CONTEXTS.update)
          .pipe(
            map((assembly) => AssembliesActions.updateAssemblySuccess({ assembly })),
            catchError((error) =>
              of(AssembliesActions.updateAssemblyFailure({ error: error?.message ?? String(error) }))
            )
          )
      )
    )
  );

  deleteAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.deleteAssembly),
      mergeMap((action) =>
        this.assembliesService
          .deleteAssembly(action.id, action.apiMessagesContext ?? AssembliesEffects.API_CONTEXTS.delete)
          .pipe(
            map(() => AssembliesActions.deleteAssemblySuccess({ id: action.id })),
            catchError((error) =>
              of(AssembliesActions.deleteAssemblyFailure({ error: error?.message ?? String(error) }))
            )
          )
      )
    )
  );

  initAssembliesSettings$ = createEffect(() =>
    of(null).pipe(
      map(() => {
        const keys = AssembliesEffects.STORAGE_KEYS;
        return AssembliesActions.setColorizeEnabled({
          enabled: this.webStorageService.get(keys.colorizeEnabled) ?? false,
        });
      }),
      mergeMap((colorizeAction) => [
        colorizeAction,
        AssembliesActions.setTagsEnabled({
          enabled: this.webStorageService.get(AssembliesEffects.STORAGE_KEYS.tagsEnabled) ?? false,
        }),
        AssembliesActions.setSelectionMode({
          mode: this.webStorageService.get(AssembliesEffects.STORAGE_KEYS.selectionMode) ?? 'assemblies',
        }),
      ])
    )
  );

  persistSettings$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          AssembliesActions.setColorizeEnabled,
          AssembliesActions.setTagsEnabled,
          AssembliesActions.setSelectionMode
        ),
        tap((action) => {
          const keys = AssembliesEffects.STORAGE_KEYS;
          if (action.type === AssembliesActions.setColorizeEnabled.type) {
            this.webStorageService.set(
              keys.colorizeEnabled,
              (action as ReturnType<typeof AssembliesActions.setColorizeEnabled>).enabled
            );
          } else if (action.type === AssembliesActions.setTagsEnabled.type) {
            this.webStorageService.set(
              keys.tagsEnabled,
              (action as ReturnType<typeof AssembliesActions.setTagsEnabled>).enabled
            );
          } else if (action.type === AssembliesActions.setSelectionMode.type) {
            this.webStorageService.set(
              keys.selectionMode,
              (action as ReturnType<typeof AssembliesActions.setSelectionMode>).mode
            );
          }
        })
      ),
    { dispatch: false }
  );
}
