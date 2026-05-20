import { Component, computed, effect, OnDestroy, Signal, TemplateRef, ViewChild } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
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
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasToolSource,
  MiscFabricGroupType,
  patternSearchToolName,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { FeatureSnackbarConfig, SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoService } from '@jsverse/transloco';
import { combineLatest, Observable, Subject } from 'rxjs';
import { filter, map, pairwise, take, takeUntil } from 'rxjs/operators';
import { AutocountReviewOnDrawingComponent } from '../components/autocount-review-on-drawing/autocount-review-on-drawing.component';
import { AutoCountSearchPopupComponent } from '../components/autocount-search-popup/autocount-search-popup.component';

export const AUTOCOUNT_POLL_INTERVAL_MS = 4000;

@Component({
  selector: 'mep-autocount-container',
  templateUrl: './autocount-container.component.html',
  styleUrls: ['./autocount-container.component.scss'],
  standalone: false,
})
export class AutoCountContainerComponent implements OnDestroy {
  @ViewChild(AutocountReviewOnDrawingComponent)
  autoCountReviewOnDrawingPanelComponent: AutocountReviewOnDrawingComponent;

  @ViewChild(AutoCountSearchPopupComponent) autoCountSearchPopupComponent: AutoCountSearchPopupComponent;

  @ViewChild('rightCanvasPanelTemplate') rightCanvasPanelTemplate: TemplateRef<any>;
  @ViewChild('rightCanvasPanelReviewTemplate') rightCanvasPanelReviewTemplate: TemplateRef<any>;

  reviewPanelSearchId: string;
  reviewPanelSubSearchId: string;
  reviewPanelDrawingRotation: number;

  readonly unsubscribe = new Subject<void>();
  readonly autoCountReviewInGridPopupId = 'autoCountReviewInGridPopup';
  readonly autoCountSearchPatternPopupId = 'autoCountSearchPatternPopup';
  readonly autoCountRepeatSearchPopupId = 'autoCountRepeatSearchPopup';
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
        default:
          return null;
      }
    })
  );

  readonly autoTakeoffSearchResultsCount = computed(() => {
    const activeDrawingSearches = this.autocountFacade.activeDrawingSearches();

    if (!activeDrawingSearches) {
      return 0;
    }

    const autoMatchesCount = activeDrawingSearches.reduce((count, autoCountSearch) => {
      return autoCountSearch.isAutomated ? count + autoCountSearch.matches.length : count;
    }, 0);
    return autoMatchesCount;
  });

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

  allCountableAnnotations: Annotation[] = [];
  readonly isManageLayersVisible: Signal<boolean>;

  constructor(
    private autocountFacade: AutocountFacade,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private translocoService: TranslocoService,
    private drawingsApi: DrawingsApi,
    private annotationsFacade: AnnotationsFacade,
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationLayersApi: AnnotationLayersApi
  ) {
    this.isManageLayersVisible = toSignal(annotationLayersApi.isManageLayersVisible$, { initialValue: false });
    this.autocountFacade.drawResults$.pipe(takeUntilDestroyed()).subscribe((action) => {
      this.sharedGraphicalTakeoffApi.drawSearchResults(action.resultsToDraw);
    });

    this.sharedGraphicalTakeoffApi.takeoffInProgress$.pipe(takeUntilDestroyed()).subscribe((takeoffInProgress) => {
      if (takeoffInProgress && takeoffInProgress.annotationGroupType !== AnnotationGroupType.manualCountTakeoff) {
        this.autocountFacade.closeContext();
      }
    });

    combineLatest([
      this.autocountFacade.isCountedUpdated$,
      this.sharedGraphicalTakeoffApi.loadedDrawingId$,
      this.annotationsFacade.annotationGroups$,
    ])
      .pipe(takeUntilDestroyed())
      .subscribe(([isCountedUpdated, loadedDrawingId, annotationGroups]) => {
        const isActiveDrawingLoaded = this.drawingsApi.selectedDrawing()?.id === loadedDrawingId;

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
    } else if (e.element.id === this.autoCountSearchPatternPopupId) {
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
    if (!this.autocountFacade.activeDrawingSearches()?.some((search) => search.isDone)) {
      return;
    }

    const activeDrawing = this.drawingsApi.selectedDrawing();

    //check if search results belong to the active drawing. It is enough to check the first one
    if (activeDrawing?.pngPath !== this.autocountFacade.activeDrawingSearches()[0].url) {
      return;
    }

    const counts = await this.sharedGraphicalTakeoffApi.getExistingCounts(countableAnnotations);
    this.autocountFacade.updateCounts(activeDrawing?.pngPath, counts);
  }

  private reviewAutoCountSearchResult(searchId: string, subSearchId?: string) {
    this.sharedGraphicalTakeoffApi.cancelRun(false);
    this.autocountFacade.setSelectedSearchId(subSearchId || searchId);

    const activeDrawing = this.drawingsApi.selectedDrawing();

    this.reviewPanelSearchId = searchId;
    this.reviewPanelSubSearchId = subSearchId;
    this.reviewPanelDrawingRotation = activeDrawing?.rotation;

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
      const activeCanvasToolName = this.sharedGraphicalTakeoffApi.canvasTool()?.name;
      if (
        activeCanvasToolName === patternSearchToolName ||
        activeCanvasToolName === MiscFabricGroupType.autocountMissedSymbol
      ) {
        this.sharedGraphicalTakeoffApi.cancelRun(false);
      }

      const autoCountCanvasPanelId = 'autoCount';
      const autoCountReviewPanelId = 'autoCount_review';

      // Keep the panel open when transitioning to ReviewingOnDrawing so the header
      // switches without closing and reopening the panel.
      if (
        context?.type !== AutocountContextType.ReviewingOnDrawing &&
        context?.type !== AutocountContextType.AddingMissedSymbols
      ) {
        this.sharedGraphicalTakeoffApi.closeRightCanvasPanel(autoCountCanvasPanelId);
      }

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
        case AutocountContextType.ReviewingOnDrawing: {
          this.sharedGraphicalTakeoffApi.setRightCanvasPanel({
            id: autoCountReviewPanelId,
            title: this.translocoService.translate('autoCount.reviewPanel.autoCountReviewLabel'),
            templateRef: this.rightCanvasPanelReviewTemplate,
            headerTemplateRef: this.autoCountReviewOnDrawingPanelComponent.headerTemplate,
            onClose: () => {
              const type = this.autocountFacade.activeContext()?.type;
              if (
                type === AutocountContextType.ReviewingOnDrawing ||
                type === AutocountContextType.AddingMissedSymbols
              ) {
                this.autocountFacade.resetContext();
                // if (this.isManageLayersVisible()) {
                //   this.autocountFacade.resetContext();
                // } else {
                //   this.autocountFacade.closeContext();
                // }
              }
            },
          });
          break;
        }
        case AutocountContextType.AddingMissedSymbols: {
          this.sharedGraphicalTakeoffApi.setRightCanvasPanel({
            id: autoCountReviewPanelId,
            title: this.translocoService.translate('autoCount.reviewPanel.autoCountReviewLabel'),
            templateRef: this.rightCanvasPanelReviewTemplate,
            headerTemplateRef: this.autoCountReviewOnDrawingPanelComponent.headerTemplate,
            onClose: () => {
              const type = this.autocountFacade.activeContext()?.type;
              if (
                type === AutocountContextType.ReviewingOnDrawing ||
                type === AutocountContextType.AddingMissedSymbols
              ) {
                
                  this.autocountFacade.resetContext();
               
              }
            },
          });
          this.sharedGraphicalTakeoffApi.setCanvasTool(
            { name: MiscFabricGroupType.autocountMissedSymbol },
            false
          );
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
          const activeDrawing = this.drawingsApi.selectedDrawing();
          const url = activeDrawing?.pngPath;
          this.autoCountSearchPopupComponent.init(url, context.area, activeDrawing?.rotation);
          break;
        }
        case AutocountContextType.EditingSearch: {
          this.initEditAutoCountSearchPopup();
          break;
        }
      }
    });
  }

  private handleAutoCountToolCancelled() {
    effect(() => {
      const tool = this.sharedGraphicalTakeoffApi.canvasTool();
      const isAutoCountCanvasToolActive =
        tool?.name === patternSearchToolName && tool.source === CanvasToolSource.autoCountSearch;

      if (!isAutoCountCanvasToolActive) {
        const context = this.autocountFacade.activeContext();

        if (
          context.type === AutocountContextType.DrawingPrimarySearch ||
          context.type === AutocountContextType.DrawingSecondarySearch
        ) {
          this.autocountFacade.closeContext();
        }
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
    effect(() => {
      const url = activeDrawingUrl();
      if (url) {
        this.autocountFacade.loadSearchResults(url);
      }
    });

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
    const selectedSearchId = this.autocountFacade.selectedSearchId();
    const searchResult = this.autocountFacade
      .activeDrawingSearches()
      .find((item) => item.searchId === selectedSearchId);
    const match = this.getMatchWithHighestConfidence(searchResult);
    const area: PatternSearchArea = {
      patternHeight: match.height,
      patternWidth: match.width,
      patternX: match.centerX,
      patternY: match.centerY,
    };
    const activeDrawing = this.drawingsApi.selectedDrawing();
    this.autoCountSearchPopupComponent.init(activeDrawing?.pngPath, area, activeDrawing?.rotation, searchResult);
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
