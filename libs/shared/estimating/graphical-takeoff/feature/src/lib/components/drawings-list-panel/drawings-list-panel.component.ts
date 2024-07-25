import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { AfterViewInit, Component, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { DetachedGraphicalTakeoffStore } from '../../containers/detached-graphical-takeoff/store/detached-graphical-takeoff.component.store';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';

@Component({
  selector: 'mep-drawings-list-panel',
  templateUrl: './drawings-list-panel.component.html',
  styleUrls: ['./drawings-list-panel.component.scss'],
})
export class DrawingsListPanelComponent implements AfterViewInit, OnChanges {
  @Input() detachedMode: boolean = false;
  @Input() activeDrawing: Drawing = null;

  allDrawingsCount = 0;
  filteredDrawings: Drawing[];
  drawingSearchText = '';
  STATUS_NONE_COLOUR = '#CBCDD6';
  STATUS_IN_PROGRESS_COLOUR = '#FBAD26';
  STATUS_COMPLETED_COLOUR = '#006638';
  TRIMBLE_GRAY = '#252A2E';
  TRIMBLE_BLUE = '#0063A3';
  WHITE = '#FFFFFF';

  @ViewChild(CdkVirtualScrollViewport) cdkVirtualScrollViewport: CdkVirtualScrollViewport;

  statusItems = {
    0: {
      text: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.none'),
      background: this.STATUS_NONE_COLOUR,
      textColor: this.TRIMBLE_GRAY,
    },
    1: {
      text: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.inProgress'),
      background: this.STATUS_IN_PROGRESS_COLOUR,
      textColor: this.TRIMBLE_GRAY,
    },
    2: {
      text: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.complete'),
      background: this.STATUS_COMPLETED_COLOUR,
      textColor: this.WHITE,
    },
    3: {
      text: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.newVersion'),
      background: this.TRIMBLE_BLUE,
      textColor: this.WHITE,
    },
  };

  constructor(
    private detachedGraphicalTakeoffStore: DetachedGraphicalTakeoffStore,
    private stateService: StateService,
    private router: Router,
    private translocoService: TranslocoService,
    private drawingsApi: DrawingsApi
  ) {
    combineLatest([
      this.stateService.currentActiveDrawings$,
      this.stateService.allActiveDrawings$,
      this.stateService.drawingsListFilterText$,
    ])
      .pipe(
        takeUntilDestroyed(),
        map(([currentActiveDrawings, allActiveDrawings, filterText]) => {
          this.allDrawingsCount = allActiveDrawings.length;
          this.drawingSearchText = filterText;
          let filtered: Drawing[] = [];

          if (currentActiveDrawings && currentActiveDrawings.length > 0) {
            if (!filterText) {
              filtered = currentActiveDrawings;
            } else {
              filtered = currentActiveDrawings.filter((drawing) =>
                drawing.name.toLowerCase().includes(filterText.toLowerCase())
              );
            }
          }

          return filtered;
        })
      )
      .subscribe((filteredDrawings) => {
        this.filteredDrawings = [...filteredDrawings];

        this.scrollToActiveDrawing();
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.activeDrawing) {
      this.scrollToActiveDrawing();
    }
  }

  ngAfterViewInit(): void {
    this.scrollToActiveDrawing();
  }

  openInDetachedWindow(drawingId: string) {
    const url = this.router.serializeUrl(
      this.router.createUrlTree(['/drawing-viewer'], {
        queryParams: {
          drawingId,
        },
      })
    );

    const detachedWindow = window.open(url, '_blank');
    detachedWindow['stateOptions'] = { isDetached: true, activeDrawingId: drawingId };
  }

  handleDrawingSearch(searchText: string) {
    this.stateService.setDrawingsListFilterText(searchText);
  }

  setActiveDrawing(drawingId: string) {
    if (this.activeDrawing?.id === drawingId) {
      return;
    }

    if (this.detachedMode) {
      this.detachedGraphicalTakeoffStore.updateSelectedDrawing(drawingId);
      return;
    }

    this.drawingsApi.selectDrawing(drawingId);
  }

  onCdkVirtualScrollViewportResize() {
    this.cdkVirtualScrollViewport?.checkViewportSize();
  }

  private scrollToActiveDrawing() {
    if (!this.cdkVirtualScrollViewport) {
      return;
    }

    setTimeout(() => {
      const index = this.filteredDrawings.findIndex((d) => this.activeDrawing?.id === d.id);

      if (index > -1) {
        this.cdkVirtualScrollViewport.scrollToIndex(index, 'smooth');
      }
    }, 100);
  }
}
