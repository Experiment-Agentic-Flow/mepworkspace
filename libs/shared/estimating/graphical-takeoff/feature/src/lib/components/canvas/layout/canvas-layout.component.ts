import { Component, EventEmitter, Output, TemplateRef, input } from '@angular/core';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { IOutputAreaSizes, IOutputData } from 'angular-split';

export const HORIZONTAL_SIZES_STORAGE_KEY = 'horizontalCanvasLayoutSizes';
export const VERTICAL_SIZES_STORAGE_KEY = 'verticalCanvasLayoutSizes';

/**
 * This container component is responsible for the layout of the `mep-canvas` component and its side panels.
 *
 * * Include the attribute `leftCanvasPanel` for elements to be displayed in left panel. Left panel is displayed when
 *   the `leftPanelTitle` is set.
 * * Include the attribute `rightCanvasPanel` for elements to be displayed in right panel. Right panel is displayed when
 *   the `rightPanelTitle` is set.
 * * Include the attribute `bottomCanvasPanel` for elements to be displayed in bottom panel. Bottom panel is displayed
 *   when `isBottomPanelOpen` is set to true.
 *
 * @example
 * <mep-canvas-layout
 *  [leftPanelTitle]="exampleSidePanelTitle"
 *  [rightPanelTitle]="exampleRightPanelTitle"
 *  [isBottomPanelOpen]="showExampleBottomPanel"
 * >
 *  <div id="example-side-panel" leftCanvasPanel></div>
 *  <div id="example-right-panel" rightCanvasPanel></div>
 *  <div id="example-bottom-panel" bottomCanvasPanel></div>
 *
 *  <mep-canvas></mep-canvas>
 *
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
  readonly rightPanelTitle = input<string>(undefined);
  readonly isBottomPanelOpen = input(false);
  /** When set, completely replaces the default right panel header (title + close button). */
  readonly customRightPanelHeaderTemplate = input<TemplateRef<unknown>>(undefined);

  @Output() leftPanelClose = new EventEmitter<void>();
  @Output() rightPanelClose = new EventEmitter<void>();

  horizontalSizes: IOutputAreaSizes = this.localStorageService.get(HORIZONTAL_SIZES_STORAGE_KEY) || [225, '*', 382];
  verticalSizes: IOutputAreaSizes = this.localStorageService.get(VERTICAL_SIZES_STORAGE_KEY) || ['*', 400];

  constructor(private localStorageService: LocalStorageService) {}

  onLeftPanelCloseClick() {
    this.leftPanelClose.emit();
  }

  onRightPanelCloseClick() {
    this.rightPanelClose.emit();
  }

  onHorizontalDragEnd({ sizes }: IOutputData) {
    const leftOpen = Boolean(this.leftPanelTitle());
    const rightOpen = Boolean(this.rightPanelTitle());

    const leftSize = leftOpen ? sizes[0] : this.horizontalSizes[0];
    const rightSize = rightOpen ? (leftOpen ? sizes[2] : sizes[1]) : this.horizontalSizes[2];

    this.horizontalSizes = [leftSize, '*', rightSize];
    this.localStorageService.set(HORIZONTAL_SIZES_STORAGE_KEY, this.horizontalSizes);
  }

  onVerticalDragEnd(dragEndData: IOutputData) {
    this.verticalSizes = dragEndData.sizes;
    this.localStorageService.set(VERTICAL_SIZES_STORAGE_KEY, this.verticalSizes);
  }
}
