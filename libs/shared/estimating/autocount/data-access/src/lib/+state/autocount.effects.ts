import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AiScheduleItem,
  AutocountContextType,
  RepeatSearchSource,
} from '@hcworkspace/shared/estimating/autocount/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { EMPTY, of } from 'rxjs';
import { catchError, concatMap, filter, map, switchMap, take, withLatestFrom } from 'rxjs/operators';
import { AISymbolService } from '../services/ai-symbol.service';
import { AutocountService } from '../services/autocount.service';
import * as AutocountActions from './autocount.actions';
import { AutocountFacade } from './autocount.facade';

@Injectable()
export class AutocountEffects {
  constructor(
    private actions$: Actions,
    private AISymbolService: AISymbolService,
    private autoCountFacade: AutocountFacade,
    private autocountService: AutocountService,
    private mepToastService: MepToastService,
    private translocoService: TranslocoService
  ) {
    this.savePendingMissedSymbolsOnContextChange();
  }

  loadSearches$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.loadSearches),
      concatMap((action) => {
        const drawingUrl = action.drawingUrl;
        return this.autocountService.getPatternResults(drawingUrl).pipe(
          map((result) => {
            return AutocountActions.loadSearchesSuccess({
              drawingUrl,
              searchResults: result.data,
            });
          }),
          catchError((error) => {
            return of(AutocountActions.loadSearchesFailure({ error }));
          })
        );
      })
    )
  );

  reloadSearches$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.reloadSearches),
      withLatestFrom(this.autoCountFacade.activeDrawingUrl$),
      concatMap(([_, drawingUrl]) => (drawingUrl ? of(AutocountActions.loadSearches(drawingUrl)) : EMPTY))
    )
  );

  createSearch$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.createPatternSearch),
      concatMap((action) => {
        const drawingUrl = action.template.url;
        return this.autocountService.createPatternSearch(action.template).pipe(
          map(() => {
            const message = this.translocoService.translate('autoCount.action.createSearchSuccess');
            this.mepToastService.success(message);

            return AutocountActions.loadSearches(drawingUrl);
          }),
          catchError((error) => {
            return of(AutocountActions.createPatternSearchFailure({ error }));
          })
        );
      })
    )
  );

  deleteSearch$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.deletePatternSearch),
      concatMap((action) => {
        const searchId = action.searchId;
        return this.autocountService.deletePatternSearchResult(searchId).pipe(
          map(() => {
            const message = this.translocoService.translate('autoCount.action.deleteSearchSuccess');
            this.mepToastService.success(message);

            return AutocountActions.deletePatternSearchSuccess(searchId);
          }),
          catchError((error) => {
            return of(AutocountActions.deletePatternSearchFailure({ searchId, error }));
          })
        );
      })
    )
  );

  deleteSubSearch$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.deletePatternSubSearch),
      concatMap((action) => {
        const searchId = action.searchId;
        const subSearchId = action.subSearchId;
        return this.autocountService.deletePatternSubSearchResult(searchId, subSearchId).pipe(
          map(() => {
            const message = this.translocoService.translate('autoCount.action.deleteSearchSuccess');
            this.mepToastService.success(message);

            return AutocountActions.deletePatternSubSearchSuccess(searchId, subSearchId);
          }),
          catchError((error) => {
            return of(AutocountActions.deletePatternSubSearchFailure({ searchId, subSearchId, error }));
          })
        );
      })
    )
  );

  deleteSearchFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.deletePatternSearchFailure),
      withLatestFrom(this.autoCountFacade.activeDrawingUrl$),
      map(([_, activeDrawingUrl]) => {
        const message = this.translocoService.translate('autoCount.action.deleteSearchFailed');
        this.mepToastService.error(message);

        return AutocountActions.loadSearches(activeDrawingUrl);
      })
    )
  );
  deleteSubSearchFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.deletePatternSubSearchFailure),
      withLatestFrom(this.autoCountFacade.activeDrawingUrl$),
      map(([_, activeDrawingUrl]) => {
        const message = this.translocoService.translate('autoCount.action.deleteSearchFailed');
        this.mepToastService.error(message);

        return AutocountActions.loadSearches(activeDrawingUrl);
      })
    )
  );
  deletePatternSearchMatchesFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.deletePatternSearchMatchesFailure),
      withLatestFrom(this.autoCountFacade.activeDrawingUrl$),
      map(([_, activeDrawingUrl]) => {
        const message = this.translocoService.translate('autoCount.action.deleteSearchFailed');
        this.mepToastService.error(message);

        return AutocountActions.loadSearches(activeDrawingUrl);
      })
    )
  );

  //TODO: this does not work for subSearches
  deletePatternSearchMatches$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.deletePatternSearchMatches),
      concatMap((action) => {
        const searchId = action.searchId;
        const matches = action.matchClassNames;
        return this.autocountService.deletePatternMatchResult(searchId, matches).pipe(
          map(() => {
            const message = this.translocoService.translate('autoCount.action.oneOrMoreResultsDeleted');
            this.mepToastService.success(message);
            return AutocountActions.deletePatternSearchMatchesSuccess(searchId, matches);
          }),
          catchError((error) => {
            return of(AutocountActions.deletePatternSearchMatchesFailure({ searchId, matches, error }));
          })
        );
      })
    )
  );

  deleteSelectedMatches$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.deleteSelectedMatches),
      concatMap(() => {
        return this.autoCountFacade.matchSelections$.pipe(
          take(1),
          map((matchSelections) => {
            const matchesToDelete = matchSelections.filter((match) => match.selected);
            if (matchesToDelete.length < 1) {
              return AutocountActions.noSelectedMatchesToDelete();
            }

            const searchId = matchesToDelete[0].searchId;
            const matchClassNames = matchesToDelete.map((match) => match.className);
            return AutocountActions.deletePatternSearchMatches(searchId, matchClassNames);
          })
        );
      })
    )
  );

  updateCounts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.updateCounts),
      concatMap((action) => {
        return this.autocountService.getUpdatedCounts(action.drawingUrl, action.counts).pipe(
          map((result) => {
            if (result.status === 'success') {
              return AutocountActions.updateCountsSuccess({
                searchResults: result.data,
              });
            } else {
              return AutocountActions.updateCountsFailure({ error: result.message });
            }
          }),
          catchError((error) => {
            return of(AutocountActions.updateCountsFailure({ error }));
          })
        );
      })
    )
  );

  repeatSearches$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.repeatSearches),
      concatMap((action) => {
        const searchIds = action.searchIds;
        const repeatSearchSources = searchIds.map((id) => {
          return { searchId: id } as RepeatSearchSource;
        });
        const targets = action.targets;
        return this.autocountService.repeatSearches(repeatSearchSources, targets).pipe(
          map(() => {
            const message = this.translocoService.translate('autoCount.repeatSearch.repeatSearchesToaster');
            this.mepToastService.success(message);

            return AutocountActions.repeatSearchesSuccess(searchIds, targets);
          }),
          catchError((error) => {
            return of(AutocountActions.repeatSearchesFailure({ searchIds, targets, error }));
          })
        );
      })
    )
  );

  rerunSearch$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.rerunSearch),
      concatMap((action) => {
        const repeatSearchSource = action.repeatSearchSource;
        const fileUrl = action.fileUrl;
        const options = action.options;
        const targets: { fileUrl: string }[] = [fileUrl].map((url) => {
          return {
            fileUrl: url,
          };
        });
        return this.autocountService.repeatSearches([repeatSearchSource], targets, options).pipe(
          map(() => {
            const message = this.translocoService.translate('autoCount.action.createSearchSuccess');
            this.mepToastService.success(message);

            return AutocountActions.rerunSearchSuccess(repeatSearchSource.searchId, fileUrl);
          }),
          catchError((error) => {
            return of(AutocountActions.rerunSearchFailure({ error }));
          })
        );
      })
    )
  );

  rerunSearchSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.rerunSearchSuccess),
      concatMap((action) => {
        const searchId = action.searchId;
        return this.autocountService.deletePatternSearchResult(searchId).pipe(
          map(() => {
            return AutocountActions.loadSearches(action.fileUrl);
          }),
          catchError((error) => {
            return of(AutocountActions.deletePatternSearchFailure({ searchId, error }));
          })
        );
      })
    )
  );

  patchSearch$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.patchSearch),
      concatMap((action) => {
        return this.autocountService.patchSearch(action.searchId, action.patch).pipe(
          map((updatedSearch) => AutocountActions.patchSearchSuccess({ updatedSearch })),
          catchError((error) => of(AutocountActions.patchSearchFailure(error)))
        );
      })
    )
  );

  patchSubSearch$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.patchSubSearch),
      concatMap((action) => {
        return this.autocountService.patchSubSearch(action.searchId, action.subSearchId, action.patch).pipe(
          map((updatedSubSearch) => AutocountActions.patchSubSearchSuccess({ updatedSubSearch })),
          catchError((error) => of(AutocountActions.patchSubSearchFailure(error)))
        );
      })
    )
  );

  commitPendingMissedSymbols$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.commitPendingMissedSymbols),
      concatMap((action) => {
        return this.autocountService
          .addMatchesToSearch(
            action.pendingMissedSymbols.searchId,
            action.addMatchesRequest,
            action.pendingMissedSymbols.subSearchId
          )
          .pipe(
            map(() => {
              this.mepToastService.success(
                this.translocoService.translate('autoCount.action.commitPendingMissedSymbolsSuccess', {
                  symbolCount: action.addMatchesRequest.matchesToAdd.length,
                  searchName: action.pendingMissedSymbols.searchName,
                })
              );

              return AutocountActions.commitPendingMissedSymbolsSuccess();
            }),
            catchError((error) => {
              this.mepToastService.error(
                this.translocoService.translate('autoCount.action.commitPendingMissedSymbolsFailed')
              );

              return of(AutocountActions.commitPendingMissedSymbolsFailure({ error }));
            })
          );
      })
    )
  );

  commitPendingMissedSymbolsFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.commitPendingMissedSymbolsFailure),
      map(() => {
        return AutocountActions.reloadSearches();
      })
    )
  );

  private savePendingMissedSymbolsOnContextChange() {
    this.autoCountFacade.activeContext$
      .pipe(
        takeUntilDestroyed(),
        filter((context) => context.type !== AutocountContextType.AddingMissedSymbols)
      )
      .subscribe(() => {
        this.autoCountFacade.commitPendingMissedSymbols();
      });
  }

  runAIForSelectedDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.runAIForSelectedDrawings),
      withLatestFrom(this.autoCountFacade.pendingAIDetections$, this.autoCountFacade.doneAIDetections$),
      concatMap(([action, pendingAIDetection, doneAIDetections]) => {
        const filteredDrawings: { drawingUrl: string; categories: string[] }[] = [];

        action.drawingsUrl.forEach((drawingUrl) => {
          const existPendingAIDetection = pendingAIDetection.find((x) => x.drawingUrl === drawingUrl);
          const existDoneAIDetection = doneAIDetections.find((x) => x.drawingUrl === drawingUrl);

          if (!existPendingAIDetection && !existDoneAIDetection) {
            filteredDrawings.push({ drawingUrl, categories: action.categories });
          } else {
            let added = false;

            if (existPendingAIDetection) {
              const differentCategories = action.categories.filter(
                (category) => !existPendingAIDetection.categories.includes(category)
              );

              if (differentCategories.length > 0) {
                filteredDrawings.push({ drawingUrl, categories: differentCategories });
                added = true;
              }
            }

            if (!added && existDoneAIDetection) {
              const differentCategories = action.categories.filter(
                (category) => !existDoneAIDetection.categories.includes(category)
              );

              if (differentCategories.length > 0) {
                filteredDrawings.push({ drawingUrl, categories: differentCategories });
              }
            }
          }
        });

        if (filteredDrawings.length === 0) {
          return of(AutocountActions.runAIForSelectedDrawingsSuccess({ drawings: [] }));
        }

        return this.autocountService.runAIForSelectedDrawings(action.estimateId, filteredDrawings).pipe(
          map((result) => {
            if (result.data) {
              return AutocountActions.runAIForSelectedDrawingsSuccess({
                drawings: filteredDrawings,
              });
            } else {
              return AutocountActions.runAIForSelectedDrawingsFailure({ error: 'Failed to start AI for drawings' });
            }
          }),
          catchError((error) => {
            return of(AutocountActions.runAIForSelectedDrawingsFailure(error));
          })
        );
      })
    )
  );

  runAIForSelectedDrawingsV2$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.runAIForSelectedDrawingsV2),
      withLatestFrom(this.autoCountFacade.pendingAIDetections$, this.autoCountFacade.doneAIDetections$),
      concatMap(([action, pendingAIDetection, doneAIDetections]) => {
        const filteredDrawings: {
          drawingUrl: string;
          pdfDrawingUrl: string;
          categories: string[];
          scheduleItems: AiScheduleItem[];
        }[] = [];

        action.drawingsUrls.forEach((drawingUrl) => {
          const existPendingAIDetection = pendingAIDetection.find((x) => x.drawingUrl === drawingUrl.pngDrawingUrl);
          const existDoneAIDetection = doneAIDetections.find((x) => x.drawingUrl === drawingUrl.pngDrawingUrl);

          if (!existPendingAIDetection && !existDoneAIDetection) {
            filteredDrawings.push({
              drawingUrl: drawingUrl.pngDrawingUrl,
              pdfDrawingUrl: drawingUrl.pdfDrawingUrl,
              categories: action.categories,
              scheduleItems: action.scheduleItems,
            });
          } else {
            let added = false;

            if (existPendingAIDetection) {
              const differentCategories = action.categories.filter(
                (category) => !existPendingAIDetection.categories?.includes(category)
              );

              const differentSchedules = action.scheduleItems.filter(
                (scheduleItem) => !existPendingAIDetection.categories.includes(scheduleItem.key)
              );

              if (differentCategories.length > 0 || differentSchedules.length > 0) {
                filteredDrawings.push({
                  drawingUrl: drawingUrl.pngDrawingUrl,
                  pdfDrawingUrl: drawingUrl.pdfDrawingUrl,
                  categories: differentCategories,
                  scheduleItems: differentSchedules,
                });
                added = true;
              }
            }

            if (!added && existDoneAIDetection) {
              const differentCategories = action.categories.filter(
                (category) => !existDoneAIDetection.categories.includes(category)
              );

              const differentSchedules = action.scheduleItems.filter(
                (scheduleItem) => !existDoneAIDetection.categories.includes(scheduleItem.key)
              );

              if (differentCategories.length > 0 || differentSchedules.length > 0) {
                filteredDrawings.push({
                  drawingUrl: drawingUrl.pngDrawingUrl,
                  pdfDrawingUrl: drawingUrl.pdfDrawingUrl,
                  categories: differentCategories,
                  scheduleItems: differentSchedules,
                });
              }
            }
          }
        });

        if (filteredDrawings.length === 0) {
          return of(AutocountActions.runAIForSelectedDrawingsSuccess({ drawings: [] }));
        }

        return this.autocountService.runAIForSelectedDrawingsV2(action.estimateId, filteredDrawings).pipe(
          map((result) => {
            if (result.data) {
              return AutocountActions.runAIForSelectedDrawingsSuccess({
                drawings: filteredDrawings.map((d) => {
                  return { drawingUrl: d.drawingUrl, categories: d.categories, scheduleItems: d.scheduleItems };
                }),
              });
            } else {
              return AutocountActions.runAIForSelectedDrawingsFailure({ error: 'Failed to start AI for drawings' });
            }
          }),
          catchError((error) => {
            return of(AutocountActions.runAIForSelectedDrawingsFailure(error));
          })
        );
      })
    )
  );

  loadDoneAIDetectionsForEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.loadDoneAIDetectionsForEstimate),
      concatMap((action) => {
        return this.autocountService.loadDoneAIDetectionsForEstimate(action.estimateId).pipe(
          map((result) => {
            return AutocountActions.loadDoneAIDetectionsForEstimateSuccess({
              drawings: result.data,
            });
          }),
          catchError((error) => {
            return of(AutocountActions.loadDoneAIDetectionsForEstimateFailure(error));
          })
        );
      })
    )
  );

  createAISymbols$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.createAISymbols),
      concatMap((action) => {
        return this.AISymbolService.createAISymbols(action.createAISymbolsRequest).pipe(
          map(() => {
            return AutocountActions.createAISymbolsSuccess();
          }),
          catchError((error) => {
            return of(AutocountActions.createAISymbolsFailure({ error }));
          })
        );
      })
    )
  );

  loadAISymbols$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.loadAISymbols),
      concatMap(() => {
        return this.AISymbolService.loadAISymbols().pipe(
          map((result) => {
            return AutocountActions.loadAISymbolsSuccess({
              aiSymbols: result,
            });
          }),
          catchError((error) => {
            return of(AutocountActions.loadAISymbolsFailure({ error }));
          })
        );
      })
    )
  );

  loadAISymbolCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.loadAISymbolCategories),
      switchMap(() => {
        return this.AISymbolService.loadAISymbolCategories().pipe(
          map((result) => {
            return AutocountActions.loadAISymbolCategoriesSuccess({
              aiSymbolCategories: result,
            });
          }),
          catchError((error) => {
            return of(AutocountActions.loadAISymbolCategoriesFailure({ error }));
          })
        );
      })
    )
  );

  deleteAISymbols$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.deleteAISymbols),
      concatMap((action) => {
        return this.AISymbolService.deleteAISymbols(action.symbolIds).pipe(
          map(() => {
            return AutocountActions.deleteAISymbolsSuccess({ symbolIds: action.symbolIds });
          }),
          catchError((error) => {
            return of(AutocountActions.deleteAISymbolsFailure({ error }));
          })
        );
      })
    )
  );

  patchAISymbols$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.patchAISymbols),
      concatMap((action) => {
        return this.AISymbolService.patchAISymbols(action.aiSymbolsPatch).pipe(
          map((result) => {
            return AutocountActions.patchAISymbolsSuccess({ updatedAISymbols: result });
          }),
          catchError((error) => {
            return of(AutocountActions.patchAISymbolsFailure({ error }));
          })
        );
      })
    )
  );
}
