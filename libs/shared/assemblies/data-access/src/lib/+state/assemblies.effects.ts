import { Injectable } from '@angular/core';
import { Assembly, AssemblyItem } from '@hcworkspace/shared/assemblies/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, exhaustMap, map, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { AssembliesService } from '../services/assemblies.service';
import { AssetManagerService } from '../services/assetmanager.service';
import * as AssembliesActions from './assemblies.actions';
import { Router } from '@angular/router';
import { AssembliesFacade } from './assemblies.facade';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Injectable()
export class AssembliesEffects {
  constructor(
    private readonly actions$: Actions,
    private assetManagerService: AssetManagerService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private assembliesService: AssembliesService,
    private assembliesFacade: AssembliesFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private router: Router
  ) {}

  loadFolders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadFolders),
      switchMap((action) =>
        this.assembliesService.getFoldersByParentId(action.parentFolderId).pipe(
          map((folders) => {
            return AssembliesActions.loadFoldersSuccess({ folders: folders });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.loadFoldersFailure({ error }));
          })
        )
      )
    )
  );

  createFolder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.createFolder),
      exhaustMap((action) => {
        return this.assembliesService.addNewFolder(action.newFolderName, action.parentFolderId).pipe(
          map((newFolder) => {
            this.toastService.success(
              this.translocoService.translate('assemblies.manageFolder.createNewFolderSuccess')
            );
            return AssembliesActions.createFolderSuccess({ newFolder: newFolder, addToState: action.addToState });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('assemblies.manageFolder.createNewFolderFailure'));
            return of(AssembliesActions.createFolderFailure({ error }));
          })
        );
      })
    )
  );

  createFolderStructure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.createFolderStructure),
      switchMap((_) => {
        return this.assembliesService
          .createFolderStructure()
          .pipe(map(() => AssembliesActions.createFolderStructureSuccess()));
      })
    )
  );

  loadAssemblyItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadAssemblyItems),
      withLatestFrom(this.mepAuthenticateFacade.sessionToken$),
      switchMap(([action, sessionToken]) =>
        this.assetManagerService.openAssembly(action.selectedAssemblyId, sessionToken.accessToken).pipe(
          map((items) => {
            const assemblyItems: AssemblyItem[] = [];

            // eslint-disable-next-line @typescript-eslint/prefer-for-of
            for (let i = 0; i < items.length; i++) {
              const assemblyItem: AssemblyItem = {
                id: items[i].id,
                topazId: items[i].topazId,
                itemDescription: items[i].metadata.get('itemDescription'),
                size: items[i].metadata.get('size').toString(),
                base: items[i].metadata.get('base'),
                quantity: Number(items[i].metadata.get('quantity')),
                price: Number(items[i].metadata.get('price')),
                labor: Number(items[i].metadata.get('labor')),
                priceLaborUnit: Number(items[i].metadata.get('priceLaborUnit')),
              };
              assemblyItems.push(assemblyItem);
            }
            return AssembliesActions.loadAssemblyItemsSuccess({ items: assemblyItems });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.loadAssemblyItemsFailure({ error }));
          })
        )
      )
    )
  );

  getAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.getAssembly),
      switchMap((action) =>
        this.assetManagerService.getAssembly(action.name).pipe(
          map(() => {
            return AssembliesActions.getAssemblySuccess();
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.getAssemblyFailure({ error }));
          })
        )
      )
    )
  );

  createAssembly$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.createAssembly),
        switchMap(() => {
          return this.assetManagerService.createAssembly().pipe(tap(() => this.router.navigate(['assembly-builder'])));
        })
      ),
    { dispatch: false }
  );

  saveAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.saveAssembly),
      withLatestFrom(this.assembliesFacade.selectedFolder$, this.mepAuthenticateFacade.sessionToken$),
      switchMap(([action, selectedFolder, sessionToken]) =>
        this.assetManagerService
          .saveAssembly(action.folderName, selectedFolder.path, sessionToken.name, sessionToken.accessToken)
          .pipe(
            map(() => {
              this.toastService.success(
                this.translocoService.translate('assemblies.assembliesGrid.successSaveAssembly')
              );
              // should be replace with the assembly returned by save assembly
              const assembly = {
                id: 'idAfterSave',
              } as Assembly;
              return AssembliesActions.saveAssemblySuccess({ assembly });
            }),
            catchError((error) => {
              this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly'));
              return of(AssembliesActions.saveAssemblyFailure({ error }));
            })
          )
      )
    )
  );

  addAssemblyItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.addAssemblyItem),
      switchMap((action) => {
        const metadata = new Map(Object.keys(action.item).map((k) => [k, action.item[k].toString()]));
        return this.assetManagerService
          .addItem(
            {
              id: action.item.topazId,
              binaryUrl: '',
              name: action.item.itemDescription,
              owner: '',
              creationDate: new Date().toString(),
            },
            action.item,
            metadata as Map<string, string>
          )
          .pipe(
            map((item) => {
              this.toastService.success(
                this.translocoService.translate('assemblies.assembliesContentSearch.successAddItem')
              );
              return AssembliesActions.addAssemblyItemSuccess({ item });
            }),
            catchError((error) => {
              this.toastService.error(
                this.translocoService.translate('assemblies.assembliesContentSearch.failureAddItem')
              );
              return of(AssembliesActions.addAssemblyItemFailure({ error }));
            })
          );
      })
    )
  );

  deleteAssemblyItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.deleteAssemblyItem),
      concatMap((action) => {
        return this.assetManagerService.deleteItem(action.id).pipe(
          map((result) => {
            if (result) {
              this.toastService.success(
                this.translocoService.translate('assemblies.assemblyDetailsGrid.successDeleteItem')
              );
              return AssembliesActions.deleteAssemblyItemSuccess({ id: action.id });
            } else {
              this.toastService.error(
                this.translocoService.translate('assemblies.assemblyDetailsGrid.failureDeleteItem')
              );
              return AssembliesActions.deleteAssemblyItemFailure({ error: 'failureDeleteItem' });
            }
          }),
          catchError((error) => {
            this.toastService.error(
              this.translocoService.translate('assemblies.assemblyDetailsGrid.failureDeleteItem')
            );
            return of(AssembliesActions.deleteAssemblyItemFailure({ error }));
          })
        );
      })
    )
  );

  deleteFolder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.deleteFolder),
      switchMap((action) => {
        const deletedFolderId = action.folderId;
        return this.assembliesService.deleteAssembliesFolder(deletedFolderId).pipe(
          map(() => {
            this.toastService.success(
              this.translocoService.translate('assemblies.assembliesFoldersTree.successDelete')
            );
            return AssembliesActions.deleteFolderSuccess({ folderId: deletedFolderId });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('assemblies.assembliesFoldersTree.failureDelete'));
            return of(AssembliesActions.deleteFolderFailure({ error }));
          })
        );
      })
    )
  );
}
