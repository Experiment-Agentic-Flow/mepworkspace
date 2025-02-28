import { Component, EventEmitter, Output, input } from '@angular/core';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { IOutputAreaSizes, IOutputData } from 'angular-split';

export const HORIZONTAL_SIZES_STORAGE_KEY = 'horizontalCanvasLayoutSizes';
export const VERTICAL_SIZES_STORAGE_KEY = 'verticalCanvasLayoutSizes';

/**
 * This container component is responsible for the layout of the `mep-canvas` component and its side panels.
 *
 * * Include the attribute `leftCanvasPanel` for elements to be displayed in side panel. Side panel is displayed when
 *   the `leftPanelTitle` is set.
 * * Include the attribute `bottomCanvasPanel` for elements to be displayed in bottom panel. Bottom panel is displayed
 *   when `isBottomPanelOpen` is set to true.
 *
 * @example
 * <mep-canvas-layout [leftPanelTitle]="exampleSidePanelTitle" [isBottomPanelOpen]="showExampleBottomPanel">
 *  <div id="example-side-panel" leftCanvasPanel>
 *  <div id="example-bottom-panel" bottomCanvasPanel>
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
  readonly leftPanelTitle = input<string>(undefined);
  readonly isBottomPanelOpen = input(false);

  @Output() leftPanelClose = new EventEmitter<void>();

  horizontalSizes: IOutputAreaSizes = this.localStorageService.get(HORIZONTAL_SIZES_STORAGE_KEY) || [225, '*'];
  verticalSizes: IOutputAreaSizes = this.localStorageService.get(VERTICAL_SIZES_STORAGE_KEY) || ['*', 400];

  constructor(private localStorageService: LocalStorageService) {}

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
