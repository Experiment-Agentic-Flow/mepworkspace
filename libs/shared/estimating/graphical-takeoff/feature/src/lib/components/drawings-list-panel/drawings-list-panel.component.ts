import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { AfterViewInit, Component, Input, OnChanges, OnDestroy, SimpleChanges, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { DetachedGraphicalTakeoffStore } from '../../containers/detached-graphical-takeoff/store/detached-graphical-takeoff.component.store';

@Component({
  selector: 'mep-drawings-list-panel',
  templateUrl: './drawings-list-panel.component.html',
  styleUrls: ['./drawings-list-panel.component.scss'],
})
export class DrawingsListPanelComponent implements AfterViewInit, OnDestroy, OnChanges {
  @Input() detachedMode: boolean = false;
  @Input() activeDrawing: Drawing = null;

  allDrawingsCount = 0;
  filteredDrawings: Drawing[];
  drawingSearchText = '';

  @ViewChild(CdkVirtualScrollViewport) cdkVirtualScrollViewport: CdkVirtualScrollViewport;

  private loadedComponent = false;
  private readonly unsubscribe$ = new Subject();

  statusItems = {
    0: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.none'),
    1: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.inProgress'),
    2: this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.complete'),
  };

  constructor(
    private detachedGraphicalTakeoffStore: DetachedGraphicalTakeoffStore,
    private stateService: StateService,
    private router: Router,
    private translocoService: TranslocoService
  ) {
    combineLatest([
      this.stateService.currentDrawings$,
      this.stateService.allDrawings$,
      this.stateService.drawingsListFilterText$,
    ])
      .pipe(
        takeUntil(this.unsubscribe$),
        map(([currentDrawings, allDrawings, filterText]) => {
          this.allDrawingsCount = allDrawings.length;
          this.drawingSearchText = filterText;
          let filtered: Drawing[] = [];

          if (currentDrawings && currentDrawings.length > 0) {
            if (!filterText) {
              filtered = currentDrawings;
            } else {
              filtered = currentDrawings.filter((drawing) =>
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  ngAfterViewInit(): void {
    this.loadedComponent = true;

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

    this.stateService.selectDrawing(drawingId);
  }

  private scrollToActiveDrawing() {
    if (!this.loadedComponent) {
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
