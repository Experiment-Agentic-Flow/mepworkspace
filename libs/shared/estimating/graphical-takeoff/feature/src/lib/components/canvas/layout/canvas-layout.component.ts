import { Component, EventEmitter, Output, input } from '@angular/core';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { IOutputAreaSizes, IOutputData } from 'angular-split';

export const SIZES_STORAGE_KEY = 'canvasLayoutSizes';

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

  sizes: IOutputAreaSizes = this.localStorageService.get(SIZES_STORAGE_KEY) || [225, '*'];

  constructor(private localStorageService: LocalStorageService) {}

  onLeftPanelCloseClick() {
    this.leftPanelClose.emit();
  }

  onDragEnd(dragEndData: IOutputData) {
    this.sizes = dragEndData.sizes;
    this.localStorageService.set(SIZES_STORAGE_KEY, this.sizes);
  }
}
