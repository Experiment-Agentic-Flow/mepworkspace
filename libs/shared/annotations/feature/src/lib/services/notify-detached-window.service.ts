import { Injectable, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { MultiWindowService } from 'ngx-multi-window';
import { StateService } from '../application-services/state.service';
import { takeUntil } from 'rxjs/operators';
@Injectable({
  providedIn: 'root'
})
export class NotifyDetachedWindowService implements OnDestroy {
  readonly unsubscribe = new Subject();
  activeDrawing: Drawing;

  constructor(
    private multiWindowService: MultiWindowService,
    private stateService: StateService,
  ) {
    this.stateService.selectedDrawing$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((drawing) => {
        this.activeDrawing = drawing
      });
  }
  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  notifyDetachedWindows() {
    const detachedWindows = this.multiWindowService.getKnownWindows();
    detachedWindows.forEach(window => {
      if (window.id != this.multiWindowService.id) { // needed to send notification for detached window not for main window
        this.multiWindowService.sendMessage(window.id, 'annotationsUpdated', { drawingId: this.activeDrawing?.id })
      }
    });
  }
}
