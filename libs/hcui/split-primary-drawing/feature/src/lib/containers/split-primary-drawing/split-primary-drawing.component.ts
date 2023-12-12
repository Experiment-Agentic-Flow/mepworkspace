import { Component, HostListener } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  PRIMARY_APPLICATION_WINDOW_NAME,
  SplitPrimaryDrawingFacade,
} from '@hcworkspace/hcui/split-primary-drawing/data-access';

@Component({
  selector: 'mep-split-primary-drawing',
  templateUrl: './split-primary-drawing.component.html',
  styleUrls: ['./split-primary-drawing.component.scss'],
})
export class SplitPrimaryDrawingComponent {
  constructor(private primaryDrawingFacade: SplitPrimaryDrawingFacade) {
    this.primaryDrawingFacade.setIsPrimaryDrawingDetached();

    this.primaryDrawingFacade.isPrimaryDrawingDetached$
      .pipe(takeUntilDestroyed())
      .subscribe((isPrimaryDrawingDetached) => {
        if (!isPrimaryDrawingDetached) {
          window.self.close();
          this.focusMainApplicationWindow();
        }
      });
  }

  @HostListener('window:beforeunload', ['$event'])
  beforeUnloadHandler() {
    this.primaryDrawingFacade.combinePrimaryDrawing();
    this.focusMainApplicationWindow();
  }

  private focusMainApplicationWindow() {
    window.open('', PRIMARY_APPLICATION_WINDOW_NAME).focus();
  }
}
