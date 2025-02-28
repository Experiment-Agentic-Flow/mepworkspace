import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MeasurementsApi } from '@hcworkspace/shared/estimating/measurements/api';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { IOutputAreaSizes, IOutputData } from 'angular-split';

export const HORIZONTAL_SIZES_STORAGE_KEY = 'horizontalCanvasLayoutSizes';
export const VERTICAL_SIZES_STORAGE_KEY = 'verticalCanvasLayoutSizes';

/**
 * This container component is responsible for the layout of the `mep-canvas` component and its side panels.
 *
 * Include the attribute `leftCanvasPanel` for elements to be displayed in side panel. Side panel is displayed when the
 * `leftPanelTitle` is set.
 *
 * @example
 * <mep-canvas-layout [leftPanelTitle]="exampleSidePanelTitle">
 *  <div id="example-side-panel" leftCanvasPanel>
 *
 *  <mep-canvas></mep-canvas>
 *  <div id="example-panel-floating-over-canvas"></div>
 * </mep-canvas-layout>
 */
@Component({
  selector: 'mep-canvas-layout',
  templateUrl: './canvas-layout.component.html',
  styleUrls: ['./canvas-layout.component.scss'],
  standalone: false,
})
export class CanvasLayoutComponent {
  @Input() leftPanelTitle: string;
  @Output() leftPanelClose = new EventEmitter<void>();

  horizontalSizes: IOutputAreaSizes = this.localStorageService.get(HORIZONTAL_SIZES_STORAGE_KEY) || [225, '*'];
  verticalSizes: IOutputAreaSizes = this.localStorageService.get(VERTICAL_SIZES_STORAGE_KEY) || ['*', 400];

  readonly isBottomPanelOpen = this.measurementsApi.isSummaryOpen;

  constructor(
    private localStorageService: LocalStorageService,
    private measurementsApi: MeasurementsApi
  ) {}

  onLeftPanelCloseClick() {
    this.leftPanelClose.emit();
  }

  onHorizontalDragEnd(dragEndData: IOutputData) {
    this.horizontalSizes = dragEndData.sizes;
    this.localStorageService.set(HORIZONTAL_SIZES_STORAGE_KEY, this.horizontalSizes);
  }

  onVerticalDragEnd(dragEndData: IOutputData) {
    this.verticalSizes = dragEndData.sizes;
    this.localStorageService.set(VERTICAL_SIZES_STORAGE_KEY, this.verticalSizes);
  }
}
