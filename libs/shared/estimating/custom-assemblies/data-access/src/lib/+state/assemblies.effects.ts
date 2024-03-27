import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { MeasureType, TopazItem } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, exhaustMap, filter, map, switchMap, tap, withLatestFrom } from 'rxjs/operators';

import { StateService } from '../application-services/state.service';
import { AssembliesService } from '../services/assemblies.service';
import { AssetManagerService } from '../services/assetmanager.service';
import { ROUTE_PATHS } from '../util/constants';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesFacade } from './assemblies.facade';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

function mapDiscoveryItemResponseToTopazItem(item: DiscoveryItemResponse): TopazItem {
  const itemSources = discoveryItemMapper.determineModelSources(item);
  const priceLaborDetail = discoveryItemMapper.determinePriceLaborDetail(item);

  let labor = priceLaborDetail?.laborValues[LaborUnits.TrimbleLabor] || 0;

  const topazItem: TopazItem = {
    id: item.componentId,
    itemDescription: item.product.name,
    size: discoveryItemMapper.componentSize(item),
    price: priceLaborDetail.unitPrice ?? 0,
    labor: labor,
    priceUnit: priceLaborDetail.priceQuantity ?? 1,
    laborUnit: priceLaborDetail.laborQuantity ?? 1,
    measureType: item.attributes.measureType as MeasureType,
    hasMateria3DImage: itemSources.find((cont) => cont === 'materia') !== undefined,
  };

  return topazItem;
}

@Injectable()
export class AssembliesEffects {
  constructor(
    private readonly actions$: Actions,
    private assetManagerService: AssetManagerService,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private assembliesService: AssembliesService,
    private assembliesFacade: AssembliesFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private router: Router,
    private stateService: StateService
  ) { }

  loadFolders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadFolders),
      switchMap((action) =>
        this.assembliesService.getFoldersByParentId(action.parentFolderId).pipe(
          map((folders) => {
            return AssembliesActions.loadFoldersSuccess({ folders });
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
            return AssembliesActions.createFolderSuccess({ newFolder: newFolder });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('assemblies.manageFolder.createNewFolderFailure'));
            return of(AssembliesActions.createFolderFailure({ error }));
          })
        );
      })
    )
  );

  createFolderSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.createFolderSuccess),
      withLatestFrom(this.assembliesFacade.selectedRootFolderId$),
      filter(([action, selectedRootFolderId]) => {
        return action.newFolder.parentId !== selectedRootFolderId;
      }),
      map(([action]) => {
        return AssembliesActions.addExpandedFolderKey({ folderKey: action.newFolder.parentId });
      })
    )
  );

  editFolder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.editFolder),
      exhaustMap((action) => {
        return this.assembliesService
          .editFolder(action.selectedFolder.id, action.newFolderName, action.selectedFolder.parentId)
          .pipe(
            map((editedFolder) => {
              this.toastService.success(this.translocoService.translate('assemblies.manageFolder.editFolderSuccess'));
              return AssembliesActions.editFolderSuccess({ editedFolder });
            }),
            catchError((error) => {
              this.toastService.error(this.translocoService.translate('assemblies.manageFolder.editFolderFailure'));
              return of(AssembliesActions.editFolderFailure({ error }));
            })
          );
      })
    )
  );

  addExpandedFolderKey$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.addExpandedFolderKey),
      switchMap((action) => {
        return this.assembliesService.getFoldersByParentId(action.folderKey).pipe(
          map((folders) => {
            return AssembliesActions.loadFoldersSuccess({ folders });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.loadFoldersFailure({ error }));
          })
        );
      })
    )
  );

  moveFolder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.moveFolder),
      switchMap((action) => {
        return this.assembliesService.moveFolder(action.folderId, action.folderName, action.destinationFolderId).pipe(
          map((movedFolder) => {
            this.toastService.success(this.translocoService.translate('assemblies.assembliesGrid.folderMovedSuccess'));
            return AssembliesActions.moveFolderSuccess({ movedFolder });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.folderMovedFailure'));
            return of(AssembliesActions.moveFolderFailure());
          })
        );
      })
    )
  );

  moveFolderSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.moveFolderSuccess),
      withLatestFrom(this.assembliesFacade.expandedFoldersKeys$, this.assembliesFacade.selectedRootFolderId$),
      filter(
        ([action, expandedKeys, selectedRootFolderId]) =>
          action.movedFolder.parentId !== selectedRootFolderId &&
          !expandedKeys.find((key) => action.movedFolder.parentId === key)
      ),
      map(([action, _]) => AssembliesActions.addExpandedFolderKey({ folderKey: action.movedFolder.parentId }))
    )
  );

  createFolderStructure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.createFolderStructure),
      switchMap((_) => {
        return this.assembliesService.createFolderStructure().pipe(
          map((folders) => {
            return AssembliesActions.createFolderStructureSuccess({ folders });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.createFolderStructureFailure({ error }));
          })
        );
      })
    )
  );

  loadAssemblyItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadAssemblyItems),
      withLatestFrom(this.mepAuthenticateFacade.sessionToken$),
      switchMap(([action, sessionToken]) =>
        this.assetManagerService.openAssembly(action.selectedAssemblyId, sessionToken.accessToken).pipe(
          map(() => {
            return AssembliesActions.loadAssemblyItemsSuccess();
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.loadAssemblyItemsFailure({ error }));
          })
        )
      )
    )
  );

  loadAssemblyItemsSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.loadAssemblyItemsSuccess),
        tap(() => this.router.navigate([ROUTE_PATHS.ASSEMBLY_BUILDER]))
      ),
    { dispatch: false }
  );

  moveAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.moveAssembly),
      concatMap((action) =>
        this.assembliesService.moveAssembly(action.assemblyId, action.destinationFolderId).pipe(
          map(() => {
            this.toastService.success(
              this.translocoService.translate('assemblies.assembliesGrid.assemblyMovedSuccess')
            );
            return AssembliesActions.moveAssemblySuccess({ assemblyId: action.assemblyId });
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.assemblyMovedFailure'));
            return of(AssembliesActions.moveAssemblyFailure());
          })
        )
      )
    )
  );

  searchForTopazItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.searchForTopazItems),
      switchMap((action) => {
        return this.stateService.getItemsDetails(action.topazIds).pipe(
          map((items) => {
            const topazItems: TopazItem[] = items.map((item) => mapDiscoveryItemResponseToTopazItem(item));
            return AssembliesActions.addTopazItem({ topazItems });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.searchForTopazItemsFailure({ error }));
          })
        );
      })
    )
  );

  createAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.createAssembly),
      switchMap(() =>
        this.assetManagerService.createAssembly().pipe(
          map(() => {
            return AssembliesActions.createAssemblySuccess();
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.createAssemblyFailure({ error }));
          })
        )
      )
    )
  );

  createAssemblySuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.createAssemblySuccess),
        tap(() => this.router.navigate([ROUTE_PATHS.ASSEMBLY_BUILDER]))
      ),
    { dispatch: false }
  );

  saveAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.saveAssembly),
      withLatestFrom(
        this.assembliesFacade.selectedFolder$,
        this.mepAuthenticateFacade.sessionToken$,
        this.assembliesFacade.selectedAssembly$
      ),
      switchMap(([action, selectedFolder, sessionToken, selectedAssembly]) =>
        this.assetManagerService
          .saveAssembly(
            action.name,
            selectedFolder.id,
            sessionToken.name,
            sessionToken.accessToken,
            selectedAssembly?.path.split('/').pop() //TODO: should be replace with selectedAssembly?.id
          )
          .pipe(
            map((assembly) => {
              this.toastService.success(
                this.translocoService.translate('assemblies.assembliesGrid.successSaveAssembly')
              );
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

  updateAssemblyItemIn3D$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.updateAssemblyItemIn3D),
      concatMap((action) => {
        return this.assetManagerService.updateItem(action.id, action.measureType, action.quantity).pipe(
          map(() => {
            return AssembliesActions.updateAssemblyItemIn3DSuccess();
          }),
          catchError((error) => {
            this.toastService.error(error);
            return of(AssembliesActions.updateAssemblyItem3DFailure({ error }));
          })
        );
      })
    )
  );

  addAssemblyItemIn3D$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.addAssemblyItemIn3D),
      withLatestFrom(this.mepAuthenticateFacade.sessionToken$),
      switchMap(([action, sessionToken]) => {
        return this.assetManagerService.addItem(action.item, sessionToken.accessToken).pipe(
          map(() => {
            this.toastService.success(
              this.translocoService.translate('assemblies.assembliesContentSearch.successAddItem')
            );
            return AssembliesActions.addAssemblyItemIn3DSuccess();
          }),
          catchError((error) => {
            this.toastService.error(
              this.translocoService.translate('assemblies.assembliesContentSearch.failureAddItem')
            );
            return of(AssembliesActions.addAssemblyItemIn3DFailure({ error }));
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
          map(() => {
            this.toastService.success(
              this.translocoService.translate('assemblies.assemblyDetailsGrid.successDeleteItem')
            );
            return AssembliesActions.deleteAssemblyItemIn3DSuccess({ id: action.id });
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

  clearInMemoryDatabase$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.clearInMemoryDatabase),
      switchMap(() =>
        this.assetManagerService.clearInMemoryDatabase().pipe(
          map(() => {
            return AssembliesActions.clearInMemoryDatabaseSuccess();
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.clearInMemoryDatabaseFailure({ error }));
          })
        )
      )
    )
  );

  clearInMemoryDatabaseSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.clearInMemoryDatabaseSuccess),
        tap(() => this.assetManagerService.reset())
      ),
    { dispatch: false }
  );

  getRootFolders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.getRootFolders),
      switchMap(() =>
        this.assembliesService.getRootFolders().pipe(
          map((folders) => {
            return AssembliesActions.getRootFoldersSuccess({ folders });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.getRootFoldersFailure({ error }));
          })
        )
      )
    )
  );
  loadAssemblies$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadAssemblies),
      switchMap((action) =>
        this.assembliesService.getAssemblies(action.folderId).pipe(
          map((assemblies) => {
            return AssembliesActions.loadAssembliesSuccess({ assemblies });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.loadAssembliesFailure({ error }));
          })
        )
      )
    )
  );

  deleteAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.deleteAssembly),
      switchMap((action) => {
        const deleteAssemblyId = action.assemblyId;
        return this.assembliesService.deleteAssembly(deleteAssemblyId).pipe(
          map(() => {
            this.toastService.success(this.translocoService.translate('assemblies.assembliesGrid.successDelete'));
            return AssembliesActions.deleteAssemblySuccess({ assemblyId: deleteAssemblyId });
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureDelete'));
            return of(AssembliesActions.deleteAssemblyFailure());
          })
        );
      })
    )
  );

  duplicateAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.duplicateAssembly),
      concatMap((action) =>
        this.assembliesService.duplicateAssembly(action.assemblyId).pipe(
          map((item) => {
            return AssembliesActions.duplicateAssemblySuccess({ assembly: item });
          }),
          catchError(() => {
            return of(AssembliesActions.duplicateAssemblyFailure());
          })
        )
      )
    )
  );
}
