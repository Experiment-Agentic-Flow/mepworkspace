import { Component, HostListener, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';

@Component({
  selector: 'mep-split-primary-drawing',
  templateUrl: './split-primary-drawing.component.html',
  styleUrls: ['./split-primary-drawing.component.scss'],
})
export class SplitPrimaryDrawingComponent implements OnInit {
  private shouldSendCombineMessage = true;

  constructor(private primaryDrawingFacade: SplitPrimaryDrawingFacade) {
    this.primaryDrawingFacade.setIsPrimaryDrawingDetached();

    this.primaryDrawingFacade.isPrimaryDrawingDetached$
      .pipe(takeUntilDestroyed())
      .subscribe((isPrimaryDrawingDetached) => {
        if (!isPrimaryDrawingDetached && this.isSplitWindow()) {
          this.shouldSendCombineMessage = false;
          window.self.close();
        }
      });
  }

  ngOnInit() {}

  private isSplitWindow() {
    return window.opener && window.opener !== window;
  }

  @HostListener('window:beforeunload', ['$event'])
  beforeUnloadHandler() {
    if (this.isSplitWindow() && this.shouldSendCombineMessage) {
      this.primaryDrawingFacade.combinePrimaryDrawing();
    }
  }
}
