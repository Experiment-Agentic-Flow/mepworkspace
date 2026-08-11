import { Component, computed, signal, ChangeDetectionStrategy } from '@angular/core';
import { LassoToolbarButtonsConfig } from './lasso-toolbar-buttons.config';
import { ToolbarButtonData } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

@Component({
  selector: 'mep-canvas-lasso-toolbar',
  templateUrl: './canvas-lasso-toolbar.component.html',
  styleUrls: ['./canvas-lasso-toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CanvasLassoToolbarComponent {
  readonly lassoButtonsDataSource = computed(() => {
    const dataSource: ToolbarButtonData[] = [];
    dataSource.push(this.config.showHidePreviewPanel);
    dataSource.push(this.config.lasso);
    dataSource.push(this.config.pan);
    dataSource.push(this.config.zoomOut);
    dataSource.push(this.config.zoomIn);

    return dataSource;
  });

  constructor(private config: LassoToolbarButtonsConfig) {}
}
