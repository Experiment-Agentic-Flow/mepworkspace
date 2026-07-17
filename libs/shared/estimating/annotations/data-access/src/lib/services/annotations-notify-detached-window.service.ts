import { Injectable, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { KnownAppWindow, MultiWindowService } from 'ngx-multi-window';
import { takeUntil } from 'rxjs/operators';
import { DetachedMessage } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';

@Injectable({
  providedIn: 'root',
})
export class NotifyDetachedWindowService implements OnDestroy {
  readonly unsubscribe = new Subject<void>();
  activeDrawing: Drawing | undefined;

  constructor(
    private multiWindowService: MultiWindowService,
    private drawingsApi: DrawingsApi
  ) {
    this.drawingsApi.selectedDrawing$.pipe(takeUntil(this.unsubscribe)).subscribe((drawing) => {
      this.activeDrawing = drawing;
    });
  }
  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  notifyActiveAnnotationsUpdated() {
    if (!this.activeDrawing?.id) return;
    this.notifyAllOtherWindows({
      event: 'annotationsUpdated',
      data: { drawingId: this.activeDrawing.id },
    });
  }

  private notifyAllOtherWindows(detachedMessage: DetachedMessage) {
    const thisWindowId = this.multiWindowService.id;

    const knownWindows = this.multiWindowService.getKnownWindows();
    knownWindows.forEach((knownWindow) => {
      if (knownWindow.id === thisWindowId) {
        return;
      }

      this.notifyWindow(knownWindow, detachedMessage);
    });
  }

  private notifyWindow(knownWindow: KnownAppWindow, detachedMessage: DetachedMessage) {
    this.multiWindowService.sendMessage(knownWindow.id, detachedMessage.event, detachedMessage.data);
  }
}
