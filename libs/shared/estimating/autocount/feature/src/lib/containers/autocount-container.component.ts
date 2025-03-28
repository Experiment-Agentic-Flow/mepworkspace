import { Component, computed, effect, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  Annotation,
  AnnotationGroupType,
  CountTakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  AutocountContextType,
  PatternSearchArea,
  SearchResult,
  SecondarySearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasToolSource,
  MiscFabricGroupType,
  patternSearchToolName,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { FeatureSnackbarConfig, SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, Observable, Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, pairwise, take, takeUntil } from 'rxjs/operators';
import { AutoCountReviewInGridComponent } from '../components/autocount-review-in-grid/autocount-review-in-grid.component';
import { AutocountReviewOnDrawingBottomPanelComponent } from '../components/autocount-review-on-drawing-bottom-panel/autocount-review-on-drawing-bottom-panel.component';
import { AutoCountSearchPopupComponent } from '../components/autocount-search-popup/autocount-search-popup.component';

export const AUTOCOUNT_POLL_INTERVAL_MS = 4000;

@Component({
  selector: 'mep-autocount-container',
  templateUrl: './autocount-container.component.html',
  styleUrls: ['./autocount-container.component.scss'],
  standalone: false,
})
export class AutoCountContainerComponent implements OnDestroy {
  @ViewChild(AutocountReviewOnDrawingBottomPanelComponent)
  autoCountReviewOnDrawingPanelComponent: AutocountReviewOnDrawingBottomPanelComponent;

  @ViewChild(AutoCountSearchPopupComponent) autoCountSearchPopupComponent: AutoCountSearchPopupComponent;

  @ViewChild(AutoCountReviewInGridComponent) autoCountReviewInGridComponent: AutoCountReviewInGridComponent;

  @ViewChild('rightCanvasPanelTemplate') rightCanvasPanelTemplate: TemplateRef<any>;

  readonly unsubscribe = new Subject<void>();
  readonly autoCountReviewInGridPopupId = 'autoCountReviewInGridPopup';
  readonly autoCountSearchPatternPopupId = 'autoCountSearchPatternPopup';
  readonly autoCountRepeatSearchPopupId = 'autoCountRepeatSearchPopup';
  readonly aiSymbolRequestPopupId = 'aiSymbolRequestPopupId';
  readonly AutocountContextType = AutocountContextType;
  readonly autocountContextType$ = this.autocountFacade.activeContext$.pipe(map((context) => context.type));

  readonly autoCountSnackbarConfig$ = this.autocountFacade.activeContext$.pipe(
    map((context): { config: SnackbarConfig; onCancel: () => void } => {
      switch (context?.type) {
        case AutocountContextType.DrawingPrimarySearch:
          return {
            config: this.getAutoCountSnackbarConfig('autoCountDraw', 'autoCount.toast.toastContent'),
            onCancel: () => this.autocountFacade.closeContext(),
          };
        case AutocountContextType.DrawingSecondarySearch:
          return {
            config: this.getAutoCountSnackbarConfig(
              'autoCountDrawSecondary',
              'autoCount.toast.toastContentDefineSecondarySearchArea'
            ),
            onCancel: () => this.autocountFacade.closeContext(),
          };
        case AutocountContextType.DrawingAISymbolRequest:
          return {
            config: this.getAutoCountSnackbarConfig(
              'autoCountDrawAISymbolRequest',
              'autoCount.toast.toastContentAISymbolRequest'
            ),
            onCancel: () => this.autocountFacade.closeContext(),
          };
        default:
          return null;
      }
    })
  );

  readonly autoTakeoffSearchResultsCount$ = this.autocountFacade.activeDrawingSearches$.pipe(
    map((activeDrawingSearches) => {
      if (!activeDrawingSearches) {
        return 0;
      }

      const autoMatchesCount = activeDrawingSearches.reduce((count, autoCountSearch) => {
        return autoCountSearch.isAutomated ? count + autoCountSearch.matches.length : count;
      }, 0);
      return autoMatchesCount;
    }),
    distinctUntilChanged()
  );

  readonly autoTakeoffReviewConfig$: Observable<FeatureSnackbarConfig> = combineLatest([
    this.autocountContextType$,
    this.annotationsFacade.annotationGroups$,
  ]).pipe(
    map(([contextType, annotationGroups]) => {
      if (contextType !== AutocountContextType.NotifyingAutomatedFound || annotationGroups.length > 0) {
        return undefined;
      }
      return {
        id: 'automateTakeoff',
        type: 'snack-feature',
        okBtnText: this.translocoService.translate('autoCount.autoTakeoffReviewOnDrawing.review'),
        icon: 'stars',
        label: this.translocoService.translate('autoCount.autoTakeoffReviewOnDrawing.beta'),
      };
    })
  );

  autoCountSnackbarConfig: SnackbarConfig;
  activeDrawing: Drawing = null;
  selectedSearchId: string;
  activeDrawingSearches: SearchResult[] = [];
  allCountableAnnotations: Annotation[] = [];

  constructor(
    private autocountFacade: AutocountFacade,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private translocoService: TranslocoService,
    private drawingsApi: DrawingsApi,
    private annotationsFacade: AnnotationsFacade,
    private annotationObjectInfo: AnnotationObjectInfo
  ) {
    this.drawingsApi.selectedDrawing$.pipe(takeUntilDestroyed()).subscribe((drawing) => {
      this.activeDrawing = drawing;
    });

    this.autocountFacade.selectedSearchId$.pipe(takeUntilDestroyed()).subscribe((selectedSearchId) => {
      this.selectedSearchId = selectedSearchId;
    });

    this.autocountFacade.activeDrawingSearches$.pipe(takeUntilDestroyed()).subscribe((searches) => {
      this.activeDrawingSearches = searches;
    });

    this.autocountFacade.drawResults$.pipe(takeUntilDestroyed()).subscribe((action) => {
      this.sharedGraphicalTakeoffApi.drawSearchResults(action.resultsToDraw);
    });

    this.sharedGraphicalTakeoffApi.takeoffInProgress$.pipe(takeUntilDestroyed()).subscribe((takeoffInProgress) => {
      if (takeoffInProgress && takeoffInProgress.annotationGroupType !== AnnotationGroupType.manualCountTakeoff) {
        this.autocountFacade.closeContext();
      }
    });

    combineLatest([
      this.autocountFacade.activeDrawingSearches$,
      this.autocountFacade.isCountedUpdated$,
      this.sharedGraphicalTakeoffApi.loadedDrawingId$,
      this.annotationsFacade.annotationGroups$,
    ])
      .pipe(takeUntilDestroyed())
      .subscribe(([activeDrawingSearches, isCountedUpdated, loadedDrawingId, annotationGroups]) => {
        this.activeDrawingSearches = activeDrawingSearches;

        const isActiveDrawingLoaded = this.activeDrawing && this.activeDrawing.id === loadedDrawingId;

        if (isActiveDrawingLoaded) {
          const allCountableAnnotations = this.annotationObjectInfo.getCountableAnnotationsForGroups(annotationGroups);
          if (isCountedUpdated) {
            const differences = this.getDifferenceBetweenOldAndNewAnnotationsByPosition(
              this.allCountableAnnotations,
              allCountableAnnotations
            );
            if (differences.length > 0) {
              this.updateCounted(allCountableAnnotations);
            }
          } else {
            this.updateCounted(allCountableAnnotations);
          }
          this.allCountableAnnotations = allCountableAnnotations;
        } else {
          this.allCountableAnnotations = [];
        }
      });

    this.handleAutoCountContextChange();
    this.handleAutoCountToolCancelled();
    this.handleMissedSymbolsToolCancelled();

    this.loadSearchResults();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  //called when the dx-popup is shown
  onContentReady(e) {
    //Unable to remove padding without use of ng-deep (without :host)
    //so I have to set it here to keep change local to component
    const contentElement = e.component.content();
    if (e.element.id === this.autoCountReviewInGridPopupId || e.element.id === this.autoCountRepeatSearchPopupId) {
      contentElement.style.padding = '0 16px';

      // see: https://supportcenter.devexpress.com/ticket/details/t228438/it-is-not-possible-to-scroll-the-content-inside-dxpopup-drop-down-window-using-mouse-wheel
      contentElement.onmousewheel = function (e) {
        // only stop propagation on ng option, otherwise scroll view
        // would not be scrollable.
        if (e.target.classList.contains('ng-option')) {
          e.stopPropagation();
        }
      };
    } else if (e.element.id === this.autoCountSearchPatternPopupId || e.element.id === this.aiSymbolRequestPopupId) {
      contentElement.style.padding = '0';
      contentElement.parentElement.style.overflow = 'visible';
      // by removing the 'dx-popup-normal' class we remove padding=16px on dx-popup container
      contentElement.parentElement.classList.remove('dx-popup-normal');
      // by removing the 'dx-popup-content-scrollable' class the native scrolling is disabled
      // see HON-23300
      contentElement.classList.remove('dx-popup-content-scrollable');
    }
  }

  onShowAutoCountSearchResult(args: { searchId: string; subSearchId?: string }): void {
    this.reviewAutoCountSearchResult(args.searchId, args.subSearchId);
  }

  onAutocountSearchPopupShown() {
    this.autoCountSearchPopupComponent.selectNameInput();
  }

  drawAutocountSearch(secondarySearchArea?: SecondarySearchArea) {
    if (secondarySearchArea) {
      this.autocountFacade.drawSecondarySearch(secondarySearchArea);
    } else {
      this.autocountFacade.drawPrimarySearch();
    }
  }

  onRepeatSearchClicked(): void {
    this.sharedGraphicalTakeoffApi.cancelRun(false);
    this.autocountFacade.defineRepeatSearch();
  }

  closeContext(): void {
    this.autocountFacade.closeContext();
  }

  onAutoTakeoffReviewOpened(): void {
    this.autocountFacade.toggleListingResults();
  }

  private getDifferenceBetweenOldAndNewAnnotationsByPosition(
    oldAnnotations: Annotation[],
    newAnnotations: Annotation[]
  ): Annotation[] {
    // A comparer annotation by position.
    const isSame = (a, b) => a.left === b.left && a.top === b.top;
    // Get items that only occur in the left array,
    // using the compareFunction to determine equality.
    const onlyInLeft = (left, right, compareFunction) =>
      left.filter((leftValue) => !right.some((rightValue) => compareFunction(leftValue, rightValue)));

    const onlyInOld = onlyInLeft(oldAnnotations, newAnnotations, isSame);
    const onlyInNew = onlyInLeft(newAnnotations, oldAnnotations, isSame);

    return [...onlyInOld, ...onlyInNew];
  }

  private async updateCounted(countableAnnotations: CountTakeoffAnnotation[]) {
    if (!this.activeDrawingSearches?.some((search) => search.isDone)) {
      return;
    }
    //check if search results belong to the active drawing. It is enough to check the first one
    if (this.activeDrawing?.pngPath !== this.activeDrawingSearches[0].url) {
      return;
    }

    const counts = await this.sharedGraphicalTakeoffApi.getExistingCounts(countableAnnotations);
    this.autocountFacade.updateCounts(this.activeDrawing?.pngPath, counts);
  }

  private reviewAutoCountSearchResult(searchId: string, subSearchId?: string) {
    this.sharedGraphicalTakeoffApi.cancelRun(false);
    this.autocountFacade.setSelectedSearchId(subSearchId || searchId);
    this.autoCountReviewInGridComponent.init(searchId, subSearchId, this.activeDrawing.rotation);
    this.autoCountReviewOnDrawingPanelComponent.init(searchId, subSearchId, this.activeDrawing.rotation);

    this.autocountFacade.review();
  }

  private getAutoCountSnackbarConfig(snackId: string, snackContent: string): SnackbarConfig {
    return {
      id: snackId,
      content: this.translocoService.translate(snackContent),
      type: 'snack-info',
      cancelBtnText: this.translocoService.translate('autoCount.toast.cancelButton'),
    };
  }

  private handleAutoCountContextChange() {
    this.autocountFacade.activeContext$.pipe(takeUntil(this.unsubscribe)).subscribe((context) => {
      this.autoCountSnackbarConfig = null;

      const activeCanvasToolName = this.sharedGraphicalTakeoffApi.canvasTool()?.name;
      if (
        activeCanvasToolName === patternSearchToolName ||
        activeCanvasToolName === MiscFabricGroupType.autocountMissedSymbol
      ) {
        this.sharedGraphicalTakeoffApi.cancelRun(false);
      }

      const autoCountCanvasPanelId = 'autoCount';
      this.sharedGraphicalTakeoffApi.closeRightCanvasPanel(autoCountCanvasPanelId);

      switch (context?.type) {
        case AutocountContextType.ListingResults: {
          this.sharedGraphicalTakeoffApi.setRightCanvasPanel({
            id: autoCountCanvasPanelId,
            title: this.translocoService.translate('autoCount.panel.autoCount'),
            templateRef: this.rightCanvasPanelTemplate,
            onClose: () => {
              if (this.autocountFacade.activeContext().type === AutocountContextType.ListingResults) {
                this.autocountFacade.closeContext();
              }
            },
          });
          break;
        }
        case AutocountContextType.DrawingPrimarySearch: {
          this.sharedGraphicalTakeoffApi.setCanvasTool(
            {
              name: patternSearchToolName,
              source: CanvasToolSource.autoCountSearch,
              secondarySearchArea: undefined,
            },
            false
          );
          break;
        }
        case AutocountContextType.DrawingSecondarySearch: {
          this.sharedGraphicalTakeoffApi.setCanvasTool(
            {
              name: patternSearchToolName,
              source: CanvasToolSource.autoCountSearch,
              secondarySearchArea: context.secondarySearchArea,
            },
            false
          );
          break;
        }
        case AutocountContextType.DefiningPrimarySearch:
        case AutocountContextType.DefiningSecondarySearch: {
          const url = this.activeDrawing?.pngPath;
          this.autoCountSearchPopupComponent.init(url, context.area, this.activeDrawing?.rotation);
          break;
        }
        case AutocountContextType.EditingSearch: {
          this.initEditAutoCountSearchPopup();
          break;
        }
        case AutocountContextType.AddingMissedSymbols: {
          this.sharedGraphicalTakeoffApi.setCanvasTool(
            {
              name: MiscFabricGroupType.autocountMissedSymbol,
            },
            false
          );
          break;
        }
        case AutocountContextType.DrawingAISymbolRequest: {
          this.sharedGraphicalTakeoffApi.setCanvasTool(
            {
              name: patternSearchToolName,
              source: CanvasToolSource.aiSymbolRequest,
            },
            false
          );
          break;
        }
      }
    });
  }

  private handleAutoCountToolCancelled() {
    const isAutoCountCanvasToolActive$ = this.sharedGraphicalTakeoffApi.canvasTool$.pipe(
      map((tool) => tool?.name === patternSearchToolName && tool.source === CanvasToolSource.autoCountSearch)
    );

    isAutoCountCanvasToolActive$
      .pipe(distinctUntilChanged(), takeUntil(this.unsubscribe))
      .subscribe((isAutoCountCanvasToolActive) => {
        if (!isAutoCountCanvasToolActive) {
          this.autocountFacade.activeContext$.pipe(take(1)).subscribe((context) => {
            if (
              context.type === AutocountContextType.DrawingPrimarySearch ||
              context.type === AutocountContextType.DrawingSecondarySearch
            ) {
              this.autocountFacade.closeContext();
            }
          });
        }
      });
  }

  private handleMissedSymbolsToolCancelled() {
    this.sharedGraphicalTakeoffApi.canvasTool$
      .pipe(
        pairwise(),
        filter(([previousTool, activeTool]) => {
          const missedSymbolsToolCancelled =
            previousTool?.name === MiscFabricGroupType.autocountMissedSymbol &&
            activeTool?.name !== MiscFabricGroupType.autocountMissedSymbol;
          return missedSymbolsToolCancelled;
        }),
        takeUntil(this.unsubscribe)
      )
      .subscribe(() => {
        this.autocountFacade.activeContext$.pipe(take(1)).subscribe((context) => {
          if (context.type === AutocountContextType.AddingMissedSymbols) {
            this.autocountFacade.toggleAddingMissedSymbols();
          }
        });
      });
  }

  private loadSearchResults() {
    const activeDrawingUrl = computed(() => this.drawingsApi.selectedDrawing()?.pngPath);
    effect(
      () => {
        const url = activeDrawingUrl();
        if (url) {
          this.autocountFacade.loadSearchResults(url);
        }
      },
      { allowSignalWrites: true }
    );

    let reloadTimeoutId = -1;

    this.autocountFacade.activeDrawingSearches$.pipe(takeUntilDestroyed()).subscribe((searches) => {
      if (!Array.isArray(searches)) {
        return;
      }

      const anyPending = searches.some((search) => {
        if (!search) {
          return false;
        }

        if (!search.isAbandoned && !search.isDone) {
          return true;
        }

        return search.subSearches?.some((subSearch) => !subSearch.isAbandoned && !subSearch.isDone);
      });
      if (!anyPending) {
        return;
      }

      const url = activeDrawingUrl();

      window.clearTimeout(reloadTimeoutId);
      reloadTimeoutId = window.setTimeout(() => {
        if (activeDrawingUrl() !== url) {
          // drawing changed
          return;
        }

        this.autocountFacade.loadSearchResults(url);
      }, AUTOCOUNT_POLL_INTERVAL_MS);
    });
  }

  private initEditAutoCountSearchPopup() {
    const searchResult = this.activeDrawingSearches.find((item) => item.searchId === this.selectedSearchId);
    const match = this.getMatchWithHighestConfidence(searchResult);
    const area: PatternSearchArea = {
      patternHeight: match.height,
      patternWidth: match.width,
      patternX: match.centerX,
      patternY: match.centerY,
    };
    this.autoCountSearchPopupComponent.init(
      this.activeDrawing?.pngPath,
      area,
      this.activeDrawing?.rotation,
      searchResult
    );
  }

  private getMatchWithHighestConfidence(searchResult: SearchResult) {
    let matchWithHighestConfidence = searchResult.matches[0];
    searchResult.matches.forEach((match) => {
      if (match.confidence > matchWithHighestConfidence.confidence) {
        matchWithHighestConfidence = match;
      }
    });
    return matchWithHighestConfidence;
  }
}
