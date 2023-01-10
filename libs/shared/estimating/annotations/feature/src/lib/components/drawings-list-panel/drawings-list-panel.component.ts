import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { AfterViewInit, Component, ViewChild } from '@angular/core';

@Component({
  selector: 'mep-drawings-list-panel',
  templateUrl: './drawings-list-panel.component.html',
  styleUrls: ['./drawings-list-panel.component.scss'],
})
export class DrawingsListPanelComponent implements AfterViewInit {
  drawings: DrawingTest[];
  activeDrawing: DrawingTest;

  @ViewChild(CdkVirtualScrollViewport) cdkVirtualScrollViewport: CdkVirtualScrollViewport;

  constructor() {
    this.drawings = Array.from(Array(5000)).map((_, i) => {
      return {
        id: 'id_' + i,
        hasAnnotations: i % 2 === 0,
        name: 'Drawing Name ' + i,
        active: i == 200,
        scaleName: 'Scale Type ' + (i % 4),
      };
    });

    this.activeDrawing = this.drawings.find((d) => d.active);
  }

  ngAfterViewInit(): void {
    // scroll to active drawing
    setTimeout(() => {
      const index = this.drawings.findIndex((d) => this.activeDrawing.id === d.id);

      if (index > -1) {
        this.cdkVirtualScrollViewport.scrollToIndex(index, 'smooth');
      }
    }, 100);
  }
}

export interface DrawingTest {
  id: string;
  name: string;
  scaleName: string;
  active: boolean;
  hasAnnotations: boolean;
}
