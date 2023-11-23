import { Component, HostListener, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';

@Component({
  selector: 'mep-split-primary-drawing',
  templateUrl: './split-primary-drawing.component.html',
  styleUrls: ['./split-primary-drawing.component.scss'],
})
export class SplitPrimaryDrawingComponent implements OnInit {
  constructor(private primaryDrawingFacade: SplitPrimaryDrawingFacade) {
    this.primaryDrawingFacade.setIsPrimaryDrawingDetached();

    this.primaryDrawingFacade.isPrimaryDrawingDetached$
      .pipe(takeUntilDestroyed())
      .subscribe((isPrimaryDrawingDetached) => {
        if (!isPrimaryDrawingDetached) {
          window.self.close();
        }
      });
  }

  ngOnInit() {}

  @HostListener('window:beforeunload', ['$event'])
  beforeUnloadHandler() {
    window.parent.focus();
    this.primaryDrawingFacade.combinePrimaryDrawing();
  }
}
