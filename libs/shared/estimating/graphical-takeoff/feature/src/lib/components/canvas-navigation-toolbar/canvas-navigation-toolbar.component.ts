import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core';
import { NavigationToolbarButtonsConfig } from './navigation-toolbar-buttons.config';
import { ToolbarButtonData } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

@Component({
  selector: 'mep-canvas-navigation-toolbar',
  templateUrl: './canvas-navigation-toolbar.component.html',
  styleUrls: ['./canvas-navigation-toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CanvasNavigationToolbarComponent {
  readonly isInDrawingCompareMode = input(false);
  readonly detachedMode = input(false);

  readonly navButtonsDataSource = computed(() => {
    const compare = this.isInDrawingCompareMode();
    const detached = this.detachedMode();

    const dataSource: ToolbarButtonData[] = [];

    !compare && dataSource.push(this.config.drawingsPanel);
    dataSource.push(this.config.select);
    dataSource.push(this.config.pan);
    dataSource.push(this.config.zoomIn);
    dataSource.push(this.config.zoomOut);
    !compare && dataSource.push(this.config.actualSize);
    !compare && dataSource.push(this.config.fitToWindow);
    !compare && !detached && dataSource.push(this.config.annotationFiltersPanel);
    !compare && dataSource.push(this.config.viewsPanel);
    !compare && dataSource.push(this.config.rotateDrawingLeft);
    !compare && dataSource.push(this.config.rotateDrawingRight);

    return dataSource;
  });

  constructor(private config: NavigationToolbarButtonsConfig) {}
}
