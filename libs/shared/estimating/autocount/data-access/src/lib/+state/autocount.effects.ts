import { effect, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AiDrawing,
  AiScheduleItem,
  AutocountContextType,
  PatternSymbolCategory,
  RepeatSearchSource,
} from '@hcworkspace/shared/estimating/autocount/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { EMPTY, of } from 'rxjs';
import { catchError, concatMap, filter, map, take, withLatestFrom } from 'rxjs/operators';
import { AISymbolService } from '../services/ai-symbol.service';
import { AutocountService, RunAiForDrawingsRequest } from '../services/autocount.service';
import * as AutocountActions from './autocount.actions';
import { AutocountFacade } from './autocount.facade';

export const AUTOCOUNT_AI_DETECTION_POLL_INTERVAL_MS = 4000;

@Injectable()
export class AutocountEffects {
  constructor(
    private actions$: Actions,
    private AISymbolService: AISymbolService,
    private autoCountFacade: AutocountFacade,
    private autocountService: AutocountService,
    private estimatesApi: EstimatesApi,
    private mepToastService: MepToastService,
    private translocoService: TranslocoService
  ) {
    this.savePendingMissedSymbolsOnContextChange();
    this.pollIfPendingAiDetectionsExist();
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
        return this.autocountService.createPatternSearch(action.template, action.isV2).pipe(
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
      withLatestFrom(this.autoCountFacade.matchSelections$, this.autoCountFacade.uncountedMatches$),
      map(([_, matchSelections, uncountedMatches]) => {
        const uncountedMatchClassNames = new Set(uncountedMatches.map((match) => match.className));
        const matchesToDelete = matchSelections.filter(
          (match) => match.selected && uncountedMatchClassNames.has(match.className)
        );
        if (matchesToDelete.length < 1) {
          return AutocountActions.noSelectedMatchesToDelete();
        }

        const searchId = matchesToDelete[0].searchId;
        const matchClassNames = [...new Set(matchesToDelete.map((match) => match.className))];
        return AutocountActions.deletePatternSearchMatches(searchId, matchClassNames);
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

  private aiDetectionsPollTimeoutId: ReturnType<typeof setTimeout>;

  private pollIfPendingAiDetectionsExist() {
    effect(() => {
      const pending = this.autoCountFacade.pendingAIDetections();
      if (pending.length > 0) {
        clearTimeout(this.aiDetectionsPollTimeoutId);
        this.aiDetectionsPollTimeoutId = setTimeout(() => {
          this.autoCountFacade.loadDoneAIDetectionsForEstimate(this.estimatesApi.selectedEstimateId());
        }, AUTOCOUNT_AI_DETECTION_POLL_INTERVAL_MS);
      }
    });
  }

  runAIForSelectedDrawingsV2$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountActions.runAIForSelectedDrawingsV2),
      withLatestFrom(this.autoCountFacade.pendingAIDetections$, this.autoCountFacade.doneAIDetections$),
      concatMap(([action, pendingAIDetection, doneAIDetections]) => {
        const existingDetections = pendingAIDetection.concat(doneAIDetections);

        const finalDrawings = new Set<AiDrawing>();
        const finalCategories = new Set<PatternSymbolCategory>();
        const finalScheduleItems = new Set<AiScheduleItem>();

        action.drawingsUrls.forEach((drawing) => {
          const existingDetectionsForDrawing = existingDetections.filter(
            (detection) => detection.drawingUrl === drawing.pngDrawingUrl
          );

          action.categories.forEach((category) => {
            if (!existingDetectionsForDrawing.some((detection) => detection.symbolCategories.includes(category))) {
              finalCategories.add(category);
              finalDrawings.add(drawing);
            }
          });
          action.scheduleItems.forEach((scheduleItem) => {
            if (
              !existingDetectionsForDrawing.some((detection) => detection.otherCategories.includes(scheduleItem.key))
            ) {
              finalScheduleItems.add(scheduleItem);
              finalDrawings.add(drawing);
            }
          });
        });

        if (finalDrawings.size < 1) {
          return of(AutocountActions.runAIForSelectedDrawingsSuccess({ drawings: [] }));
        }

        const request: RunAiForDrawingsRequest = {
          estimateId: action.estimateId,
          drawings: [...finalDrawings].map((d) => ({ drawingUrl: d.pngDrawingUrl, pdfDrawingUrl: d.pdfDrawingUrl })),
          categories: [...finalCategories],
          scheduleItems: [...finalScheduleItems],
        };

        return this.autocountService.runAIForSelectedDrawingsV2(request).pipe(
          map((result) => {
            if (result.data) {
              return AutocountActions.runAIForSelectedDrawingsSuccess({
                drawings: [...finalDrawings].map((d) => ({
                  drawingUrl: d.pngDrawingUrl,
                  symbolCategories: [...finalCategories],
                  otherCategories: [...finalScheduleItems].map((item) => item.key),
                })),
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
      concatMap(() => {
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
