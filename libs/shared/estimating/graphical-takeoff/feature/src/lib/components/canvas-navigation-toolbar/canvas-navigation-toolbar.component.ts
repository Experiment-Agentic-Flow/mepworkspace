import { Component, Input, computed, input } from '@angular/core';
import { NavigationToolbarButtonsConfig } from './navigation-toolbar-buttons.config';

@Component({
  selector: 'mep-canvas-navigation-toolbar',
  templateUrl: './canvas-navigation-toolbar.component.html',
  styleUrls: ['./canvas-navigation-toolbar.component.scss'],
})
export class CanvasNavigationToolbarComponent {
  readonly isInDrawingCompareMode = input(false);
  @Input() detachedMode = false;

  readonly navButtonsDataSource = computed(() => {
    const dataSource = [
      this.config.drawingsPanel,
      this.config.select,
      this.config.pan,
      this.config.zoomIn,
      this.config.zoomOut,
    ];

    if (!this.isInDrawingCompareMode()) {
      dataSource.push(this.config.actualSize);
      dataSource.push(this.config.fitToWindow);

      if (!this.detachedMode) {
        dataSource.push(this.config.annotationFiltersPanel);
      }

      dataSource.push(this.config.viewsPanel);
    }

    dataSource.push(this.config.rotateDrawingLeft);
    dataSource.push(this.config.rotateDrawingRight);

    return dataSource;
  });

  constructor(private config: NavigationToolbarButtonsConfig) {}
}
