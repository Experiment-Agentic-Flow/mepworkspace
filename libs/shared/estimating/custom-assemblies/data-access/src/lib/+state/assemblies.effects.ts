import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  Assembly,
  AssemblyItemUi,
  AssemblyResponse,
  CreateAssemblyRequest,
  ItemSourceType,
  ItemsRequest,
  ItemsResponse,
  ReplaceAssemblyRequest,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Observable, forkJoin, from, of } from 'rxjs';
import { catchError, concatMap, filter, map, mergeMap, switchMap, take, tap, withLatestFrom } from 'rxjs/operators';

import { HttpErrorResponse } from '@angular/common/http';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/custom-assemblies/api';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { TrimbleContentExplorerHelperService } from '@hcworkspace/shared/estimating/item-library/util';
import { TrimbleContentListItem } from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';
import { AssembliesService } from '../services/assemblies.service';
import { ROUTE_PATHS } from '../util/constants';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesFacade } from './assemblies.facade';
import { AssembliesHelper } from './assemblies.helper';
import { DiscoveryItem, DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';

@Injectable()
export class AssembliesEffects {
  private readonly Topaz_Query_Limit = 100;

  constructor(
    private readonly actions$: Actions,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private assembliesService: AssembliesService,
    private assembliesFacade: AssembliesFacade,
    private router: Router,
    private customAssembliesService: CustomAssembliesApi,
    private trimbleContentExplorerApi: TrimbleContentExplorerApi,
    private trimbleContentExplorerHelperService: TrimbleContentExplorerHelperService
  ) {}

  loadAssemblyItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadAssemblyItems),
      switchMap((action) =>
        this.assembliesService.getAllItems(action.selectedAssemblyId).pipe(
          map((items: AssemblyItemUi[]) => {
            return AssembliesActions.loadAssemblyItemsSuccess({ assemblyId: action.selectedAssemblyId, items: items });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.loadAssemblyItemsFailure({ error }));
          })
        )
      )
    )
  );

  moveAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.moveAssembly),
      concatMap((action) => {
        return this.assembliesService.editAssembly(action.assemblyId, action.moveRequest).pipe(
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
        );
      })
    )
  );

  loadAssemblyItemsSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadAssemblyItemsSuccess),
      switchMap((action) => {
        this.router.navigate([ROUTE_PATHS.ASSEMBLY_BUILDER]);
        return of(AssembliesActions.searchForItems({ assemblyItems: action.items }));
      })
    )
  );

  searchForItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.searchForItems),
      switchMap((action) => {
        //Prevent making a request if there are no items
        if (action.assemblyItems.length === 0) {
          return of(AssembliesActions.addAssemblyItems({ assemblyItems: [] }));
        }

        const topazItems = action.assemblyItems.filter((item) => item.source === ItemSourceType.Topaz);

        const topazItemIds = topazItems != null && topazItems.length > 0 ? topazItems.map((item) => item.sourceId) : [];

        const contentListManagerItems = action.assemblyItems.filter(
          (item) => item.source === ItemSourceType.ContentListManager
        );
        const contentListManagerItemsIds =
          contentListManagerItems != null && contentListManagerItems.length > 0
            ? contentListManagerItems.map((item) => item.sourceId)
            : [];

        const topazComponentsRequests: Observable<DiscoveryItem>[] = [];
        let index = 0;

        while (index < topazItemIds.length) {
          const observableArray = this.customAssembliesService
            .getTopazItemsDetails(topazItemIds.slice(index, index + this.Topaz_Query_Limit))
            .pipe(
              mergeMap((items) => from(items)), // Flatten the array of observables
              map((item) => discoveryItemMapper.mapToDiscoveryItem(item, LaborUnits.TrimbleLabor))
            );

          topazComponentsRequests.push(observableArray);
          // topazComponentsRequests.push(
          //   this.customAssembliesService.getTopazItemsDetails(topazItemIds.slice(index, index + this.Topaz_Query_Limit))
          // );
          index += this.Topaz_Query_Limit;
        }

        const contentItemResponse = this.customAssembliesService
          .getContentListItemsDetails(contentListManagerItemsIds)
          .pipe(
            map((contentItems) => {
              if (contentItems.length === 0) {
                return [];
              }
              const modifiedItems = contentListManagerItems.map((item) => {
                const matchingContentItem = contentItems.find((contentItem) => contentItem.id === item.sourceId);
                let assemblyItem = AssembliesHelper.convertContentListItemToAssemblyItemUi(matchingContentItem, item);

                return assemblyItem;
              });
              return modifiedItems;
            })
          );

        const topazResponse =
          topazComponentsRequests == null || topazComponentsRequests.length == 0
            ? of([])
            : forkJoin(topazComponentsRequests).pipe(
                map((items) => {
                  items = [].concat(...items);
                  const topazResponses = items.map((item) => AssembliesHelper.convertToTopazData(item));
                  const modifiedItems = topazItems.map((item) => {
                    const matchingTopazItem = topazResponses.find((topazItem) => topazItem.id === item.sourceId);
                    let assemblyItem = AssembliesHelper.convertTopazItemToAssemblyItemUi(matchingTopazItem, item);

                    return assemblyItem;
                  });
                  return modifiedItems;
                }),
                switchMap((topazResponseItems) => {
                  return this.trimbleContentExplorerHelperService
                    .setCustomPropertiesForAssemblies(topazResponseItems)
                    .then((updatedItems) => {
                      return updatedItems;
                    });
                })
              );

        return forkJoin([topazResponse, contentItemResponse]).pipe(
          map((result) => {
            return AssembliesActions.addAssemblyItems({ assemblyItems: [...result[0], ...result[1]] });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.searchForItemsFailure({ error }));
          })
        );
      })
    )
  );

  private setCustomProperties(topazData: AssemblyItemUi[]): Promise<AssemblyItemUi[]> {
    const topazIds = topazData.map((item) => item.sourceId);

    this.trimbleContentExplorerApi.getExtendedData(topazIds);

    return new Promise((resolve, reject) => {
      this.trimbleContentExplorerApi.extendedData$
        .pipe(
          filter((extendedData) => !!extendedData),
          take(1)
        )
        .subscribe((extendedData) => {
          const customItemsListMap = this.createMapOfCustomItems(extendedData);

          const data = topazData.map((item) => {
            const foundExtendedAttributesItem = customItemsListMap.get(item.sourceId);

            return this.trimbleContentExplorerHelperService.updateCustomPropertiesForAssemblyItem(
              item,
              foundExtendedAttributesItem
            );
          });
          return resolve(data);
        });
    });
  }

  private createMapOfCustomItems(items: TrimbleContentListItem[]): Map<string, TrimbleContentListItem> {
    const map = new Map<string, TrimbleContentListItem>();
    items.forEach((item) => {
      map.set(item.sourceIdentifier, item);
    });
    return map;
  }

  loadAssemblies$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadAssemblies),
      switchMap((action) =>
        this.assembliesService.getAllAssemblies(action.listId).pipe(
          map((assembliesResponse: AssemblyResponse[]) => {
            const assemblies = assembliesResponse.map((assemblyResponse) => {
              const assembly: Assembly = {
                id: assemblyResponse.id,
                description: assemblyResponse.description,
                created: new Date(assemblyResponse.created),
                modified: new Date(assemblyResponse.modified),
              };
              return assembly;
            });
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

  createAssembly$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.createAssembly),
        tap(() => this.router.navigate([ROUTE_PATHS.ASSEMBLY_BUILDER]))
      ),
    { dispatch: false }
  );

  saveAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.saveAssembly),
      withLatestFrom(
        this.assembliesFacade.selectedList$,
        this.assembliesFacade.selectedAssembly$,
        this.assembliesFacade.trackingAssemblyItems$
      ),
      switchMap(([action, selectedList, selectedAssembly, trackingAssemblyItems]) => {
        let itemRequests = AssembliesHelper.computeItemRequests(action.assemblyItems, trackingAssemblyItems);
        let itemsRequest: ItemsRequest = { assemblyId: selectedAssembly.id, items: itemRequests };

        const replaceAssemblyRequest: ReplaceAssemblyRequest = {
          description: action.name,
          listId: selectedList.id,
        };

        //No item changes -> edit only assembly
        if (itemRequests.length === 0) {
          return of(AssembliesActions.saveAssemblyEditAssembly({ replaceAssemblyRequest: replaceAssemblyRequest }));
        }

        return forkJoin([
          // Add error handling in order to prevent unsubscribing from the forkJoin
          this.assembliesService.saveAssemblyItems(itemsRequest).pipe(
            catchError((error) => {
              return of(error);
            })
          ),
          this.assembliesService.editAssembly(selectedAssembly.id, replaceAssemblyRequest).pipe(
            catchError((error) => {
              return of(error);
            })
          ),
        ]).pipe(
          switchMap(([saveItemsResponse, editAssemblyResponse]) => {
            if (saveItemsResponse instanceof HttpErrorResponse && editAssemblyResponse instanceof HttpErrorResponse) {
              this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly'));
              // Directly return failure as both requests failed
              const error = new Error(saveItemsResponse.toString() + editAssemblyResponse.toString());
              return of(AssembliesActions.saveAssemblyFailure({ error }));
            }

            if (editAssemblyResponse instanceof HttpErrorResponse) {
              this.toastService.error(
                this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssemblyEditAssembly')
              );
              return of(AssembliesActions.saveAssemblyItemsSuccessEditAssemblyFailure(saveItemsResponse));
            } else if (saveItemsResponse instanceof HttpErrorResponse) {
              this.toastService.error(
                this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssemblyItems')
              );
              const assembly: Assembly = {
                id: selectedAssembly.id,
                description: replaceAssemblyRequest.description,
                created: new Date(editAssemblyResponse.created),
                modified: new Date(editAssemblyResponse.modified),
              };
              return of(AssembliesActions.saveAssemblyEditAssemblySuccessItemsFailure({ assembly: assembly }));
            }

            this.toastService.success(this.translocoService.translate('assemblies.assembliesGrid.successSaveAssembly'));

            const assembly: Assembly = {
              id: selectedAssembly.id,
              description: replaceAssemblyRequest.description,
              created: new Date(editAssemblyResponse.created),
              modified: new Date(editAssemblyResponse.modified),
            };

            return of(
              AssembliesActions.saveAssemblySuccess({
                assembly: assembly,
                itemsResponse: saveItemsResponse as ItemsResponse,
              })
            );
          })
        );
      })
    )
  );

  saveNewAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.saveNewAssembly),
      withLatestFrom(this.assembliesFacade.selectedList$, this.assembliesFacade.trackingAssemblyItems$),
      switchMap(([action, selectedList, trackingAssemblyItems]) => {
        // New assembly created
        const createAssemblyRequest: CreateAssemblyRequest = {
          description: action.name,
          listId: selectedList.id,
          assemblyId: null,
        };
        return this.assembliesService.createAssembly(createAssemblyRequest).pipe(
          switchMap((createAssemblyResponse) => {
            const assembly: Assembly = {
              id: createAssemblyResponse.assemblyId,
              description: createAssemblyRequest.description,
              created: new Date(createAssemblyResponse.created),
              modified: new Date(createAssemblyResponse.modified),
            };

            let itemRequests = AssembliesHelper.computeItemRequests(action.assemblyItems, trackingAssemblyItems);
            let itemsRequest: ItemsRequest = { assemblyId: assembly.id, items: itemRequests };

            return this.assembliesService.saveAssemblyItems(itemsRequest).pipe(
              switchMap((saveItemsResponse) => {
                this.toastService.success(
                  this.translocoService.translate('assemblies.assembliesGrid.successSaveAssembly')
                );
                return of(
                  AssembliesActions.saveAssemblySuccess({ assembly: assembly, itemsResponse: saveItemsResponse })
                );
              }),
              catchError(() => {
                this.toastService.error(
                  this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly')
                );
                return of(AssembliesActions.saveAssemblyEditAssemblySuccessItemsFailure({ assembly }));
              })
            );
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly'));
            return of(AssembliesActions.saveAssemblyFailure({ error }));
          })
        );
      })
    )
  );

  saveAssemblyEditAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.saveAssemblyEditAssembly),
      withLatestFrom(this.assembliesFacade.selectedAssembly$),
      switchMap(([action, selectedAssembly]) => {
        return this.assembliesService.editAssembly(selectedAssembly.id, action.replaceAssemblyRequest).pipe(
          switchMap((editAssemblyResponse) => {
            this.toastService.success(this.translocoService.translate('assemblies.assembliesGrid.successSaveAssembly'));
            const assembly: Assembly = {
              id: selectedAssembly.id,
              description: action.replaceAssemblyRequest.description,
              created: new Date(editAssemblyResponse.created),
              modified: new Date(editAssemblyResponse.modified),
            };
            return of(AssembliesActions.saveAssemblyEditAssemblySucces({ assembly: assembly }));
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly'));
            return of(AssembliesActions.saveAssemblyFailure({ error }));
          })
        );
      })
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

  addAssemblyItem$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.addAssemblyItem),
        tap(() => {
          this.toastService.success(
            this.translocoService.translate('assemblies.assembliesContentSearch.successAddItem')
          );
        })
      ),
    { dispatch: false }
  );

  deleteAssemblyItem$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.deleteAssemblyItem),
        tap(() => {
          this.toastService.success(
            this.translocoService.translate('assemblies.assemblyDetailsGrid.successDeleteItem')
          );
        })
      ),
    { dispatch: false }
  );

  duplicateAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.duplicateAssembly),
      concatMap((action) => {
        if (!action.createAssemblyRequest.assemblyId) {
          // No source assembly id is specified
          this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureDuplicate'));
          return of(AssembliesActions.duplicateAssemblyFailure());
        }
        return this.assembliesService.createAssembly(action.createAssemblyRequest).pipe(
          map((createAssemblyResponse) => {
            const assembly: Assembly = {
              id: createAssemblyResponse.assemblyId,
              description: action.createAssemblyRequest.description,
              created: new Date(createAssemblyResponse.created),
              modified: new Date(createAssemblyResponse.modified),
            };
            return AssembliesActions.duplicateAssemblySuccess({ assembly });
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureDuplicate'));
            return of(AssembliesActions.duplicateAssemblyFailure());
          })
        );
      })
    )
  );
}
