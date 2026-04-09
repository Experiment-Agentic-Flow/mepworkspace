import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import { ColorPickerInputComponent } from '../color-picker-input/color-picker-input.component';

@Component({
  selector: 'mep-overlay-canvas-controls',
  templateUrl: './overlay-canvas-controls.component.html',
  styleUrls: ['./overlay-canvas-controls.component.scss'],
  standalone: true,
  imports: [FormsModule, TranslocoModule, ColorPickerInputComponent],
})
export class OverlayCanvasControlsComponent implements OnChanges {
  @Input() overlayWidth: number = 0;
  @Input() overlayHeight: number = 0;
  @Input() overlayRotation: number = 0;
  @Input() activeDrawingName: string = '';
  @Input() activeDrawingColor: string = '#A10000';
  @Input() overlayDrawingName: string = '';
  @Input() overlayDrawingColor: string = '#012394';

  @Output() readonly widthChange = new EventEmitter<number>();
  @Output() readonly heightChange = new EventEmitter<number>();
  @Output() readonly rotationChange = new EventEmitter<number>();
  @Output() readonly color1Change = new EventEmitter<string>();
  @Output() readonly color2Change = new EventEmitter<string>();

  localWidth: number = 0;
  localHeight: number = 0;
  localRotation: number = 0;
  localRotationInput: string = '0';
  localColor1: string = '#A10000';
  localColor2: string = '#012394';
  isOverlayColorsExpanded = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['overlayWidth'] && !changes['overlayWidth'].firstChange) {
      this.localWidth = this.overlayWidth;
    }
    if (changes['overlayHeight'] && !changes['overlayHeight'].firstChange) {
      this.localHeight = this.overlayHeight;
    }
    if (changes['overlayRotation'] && !changes['overlayRotation'].firstChange) {
      this.localRotation = this.normalizeRotation(this.overlayRotation);
      this.localRotationInput = this.localRotation.toString();
    }
    if (changes['drawingColor1']) {
      this.localColor1 = this.activeDrawingColor;
    }
    if (changes['drawingColor2']) {
      this.localColor2 = this.overlayDrawingColor;
    }
  }

  toggleOverlayColors(): void {
    this.isOverlayColorsExpanded = !this.isOverlayColorsExpanded;
  }

  onColor1Change(color: string): void {
    this.localColor1 = color;
    this.color1Change.emit(color);
  }

  onColor2Change(color: string): void {
    this.localColor2 = color;
    this.color2Change.emit(color);
  }

  onInputFocus(event: FocusEvent): void {
    const input = event.target as HTMLInputElement | null;
    input?.select();
  }

  focusAndSelect(input: HTMLInputElement): void {
    input.focus();
    input.select();
  }

  stepRotation(step: number, input: HTMLInputElement): void {
    const nextRotation = this.normalizeRotation((this.localRotation || 0) + step);
    this.localRotation = nextRotation;
    this.localRotationInput = nextRotation.toString();
    this.rotationChange.emit(nextRotation);
    input.focus();
    input.select();
  }

  onRotationInput(value: string): void {
    this.localRotationInput = value;
  }

  onRotationArrowKey(step: number, input: HTMLInputElement, event: KeyboardEvent): void {
    event.preventDefault();

    const parsedInput = Number(this.localRotationInput.trim());
    const baseRotation = Number.isFinite(parsedInput) ? parsedInput : this.localRotation;
    const nextRotation = this.normalizeRotation(baseRotation + step);

    this.localRotation = nextRotation;
    this.localRotationInput = nextRotation.toString();
    this.rotationChange.emit(nextRotation);

    input.focus();
    input.select();
  }

  commitRotationInput(): void {
    const trimmedValue = this.localRotationInput.trim();

    if (trimmedValue === '' || trimmedValue === '-') {
      this.localRotationInput = this.localRotation.toString();
      return;
    }

    const parsedRotation = Number(trimmedValue);
    if (!Number.isFinite(parsedRotation)) {
      this.localRotationInput = this.localRotation.toString();
      return;
    }

    this.onRotationChange(parsedRotation);
    this.localRotationInput = this.localRotation.toString();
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
    const normalizedRotation = this.normalizeRotation(newRotation);
    this.localRotation = normalizedRotation;
    this.rotationChange.emit(normalizedRotation);
  }

  private normalizeRotation(rotation: number): number {
    if (!Number.isFinite(rotation)) {
      return 0;
    }

    const normalized = Math.round(rotation) % 360;
    return Object.is(normalized, -0) ? 0 : normalized;
  }
}
