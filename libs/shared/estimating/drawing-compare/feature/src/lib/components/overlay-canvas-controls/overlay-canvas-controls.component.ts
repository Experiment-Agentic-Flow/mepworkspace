import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'mep-overlay-canvas-controls',
  templateUrl: './overlay-canvas-controls.component.html',
  styleUrls: ['./overlay-canvas-controls.component.scss'],
  standalone: false,
})
export class OverlayCanvasControlsComponent implements OnChanges {
  @Input() overlayWidth: number = 0;
  @Input() overlayHeight: number = 0;
  @Input() overlayRotation: number = 0;

  @Output() widthChange = new EventEmitter<number>();
  @Output() heightChange = new EventEmitter<number>();
  @Output() rotationChange = new EventEmitter<number>();

  localWidth: number = 0;
  localHeight: number = 0;
  localRotation: number = 0;
  isOverlayColorsExpanded = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['overlayWidth'] && !changes['overlayWidth'].firstChange) {
      this.localWidth = this.overlayWidth;
    }
    if (changes['overlayHeight'] && !changes['overlayHeight'].firstChange) {
      this.localHeight = this.overlayHeight;
    }
    if (changes['overlayRotation'] && !changes['overlayRotation'].firstChange) {
      this.localRotation = this.overlayRotation;
    }
  }

  toggleOverlayColors(): void {
    this.isOverlayColorsExpanded = !this.isOverlayColorsExpanded;
  }

  onWidthChange(newWidth: number): void {
    if (newWidth > 0) {
      this.localWidth = newWidth;
      this.widthChange.emit(newWidth);
    }
  }

  onHeightChange(newHeight: number): void {
    if (newHeight > 0) {
      this.localHeight = newHeight;
      this.heightChange.emit(newHeight);
    }
  }

  onRotationChange(newRotation: number): void {
    this.localRotation = newRotation;
    this.rotationChange.emit(newRotation);
  }
}
