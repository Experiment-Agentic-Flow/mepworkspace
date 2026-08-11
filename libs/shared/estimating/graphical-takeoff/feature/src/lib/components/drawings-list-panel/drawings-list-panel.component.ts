import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import {
  AfterViewInit,
  Component,
  computed,
  effect,
  Input,
  OnChanges,
  SimpleChanges,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Router } from '@angular/router';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

// TODO: move to drawings feature
@Component({
  selector: 'mep-drawings-list-panel',
  templateUrl: './drawings-list-panel.component.html',
  styleUrls: ['./drawings-list-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DrawingsListPanelComponent implements AfterViewInit, OnChanges {
  @Input() detachedMode: boolean = false;
  @Input() activeDrawing: Drawing = null;

  readonly allDrawingsCount = computed(() => this.drawingsFacade.allActiveDrawings().length);
  readonly filteredDrawings = this.drawingsFacade.filteredActiveDrawings;

  @ViewChild(CdkVirtualScrollViewport) cdkVirtualScrollViewport: CdkVirtualScrollViewport;

  constructor(
    private router: Router,
    private drawingsFacade: DrawingsFacade,
    private drawingsApi: DrawingsApi
  ) {
    effect(() => {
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

  onOpenInDetachedWindow(drawingId) {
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

  setActiveDrawing(drawingId: string) {
    if (this.activeDrawing?.id === drawingId) {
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
      const index = this.filteredDrawings().findIndex((d) => this.activeDrawing?.id === d.id);

      if (index > -1) {
        this.cdkVirtualScrollViewport.scrollToIndex(index, 'smooth');
      }
    }, 100);
  }
}
