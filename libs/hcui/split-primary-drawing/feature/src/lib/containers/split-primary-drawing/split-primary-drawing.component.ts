import { Component, HostListener, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { DrawingCanvasSnackbarService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';

@Component({
  selector: 'mep-split-primary-drawing',
  templateUrl: './split-primary-drawing.component.html',
  styleUrls: ['./split-primary-drawing.component.scss'],
})
export class SplitPrimaryDrawingComponent implements OnInit {
  private shouldSendCombineMessage = true;

  constructor(
    private primaryDrawingFacade: SplitPrimaryDrawingFacade,
    private drawingSnackbarService: DrawingCanvasSnackbarService
  ) {
    this.primaryDrawingFacade.setIsPrimaryDrawingDetached();

    this.primaryDrawingFacade.isPrimaryDrawingDetached$
      .pipe(takeUntilDestroyed())
      .subscribe((isPrimaryDrawingDetached) => {
        if (!isPrimaryDrawingDetached && this.isSplitWindow()) {
          this.shouldSendCombineMessage = false;
          window.self.close();
        }
      });

    this.primaryDrawingFacade.isLinkingInProgress$.pipe(takeUntilDestroyed()).subscribe((isLinkingInProgress) => {
      this.drawingSnackbarService.toggleAnnotationLink(isLinkingInProgress);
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

  onAnnotationLinkBtnClicked() {
    
  }
}
