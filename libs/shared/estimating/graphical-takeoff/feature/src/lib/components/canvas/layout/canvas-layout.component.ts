import { AfterViewInit, Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { IOutputAreaSizes, IOutputData } from 'angular-split';

export const SIZES_STORAGE_KEY = 'canvasLayoutSizes';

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
})
export class CanvasLayoutComponent implements AfterViewInit {
  @ViewChild('bottomCanvasPanelContainer') bottomCanvasPanelContainer: ElementRef;

  @Input() leftPanelTitle: string;
  @Output() leftPanelClose = new EventEmitter<void>();

  sizes: IOutputAreaSizes = this.localStorageService.get(SIZES_STORAGE_KEY) || [225, '*'];

  hasContentBottomCanvasPanelContainer = true;

  constructor(private localStorageService: LocalStorageService) {}

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.hasContentBottomCanvasPanelContainer = this.bottomCanvasPanelContainer?.nativeElement?.children.length > 0;
    });
  }

  onLeftPanelCloseClick() {
    this.leftPanelClose.emit();
  }

  onDragEnd(dragEndData: IOutputData) {
    this.sizes = dragEndData.sizes;
    this.localStorageService.set(SIZES_STORAGE_KEY, this.sizes);
  }
}
