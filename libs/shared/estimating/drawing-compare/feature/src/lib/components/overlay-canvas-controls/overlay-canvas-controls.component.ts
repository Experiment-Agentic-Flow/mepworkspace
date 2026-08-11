import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import { ColorPickerInputComponent } from '../color-picker-input/color-picker-input.component';

@Component({
  selector: 'mep-overlay-canvas-controls',
  templateUrl: './overlay-canvas-controls.component.html',
  styleUrls: ['./overlay-canvas-controls.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [FormsModule, TranslocoModule, ColorPickerInputComponent],
})
export class OverlayCanvasControlsComponent implements OnChanges, OnDestroy {
  @Input() overlayWidth: number = 0;
  @Input() overlayHeight: number = 0;
  @Input() overlayRotation: number = 0;
  @Input() initialDrawingName: string = '';
  @Input() initialDrawingColor: string = '#A10000';
  @Input() revisedDrawingName: string = '';
  @Input() revisedDrawingColor: string = '#012394';
  @Input() inManualAlignMode: boolean = false;

  @Output() readonly widthChange = new EventEmitter<number>();
  @Output() readonly heightChange = new EventEmitter<number>();
  @Output() readonly rotationChange = new EventEmitter<number>();
  @Output() readonly initialDrawingColorChange = new EventEmitter<string>();
  @Output() readonly revisedDrawingColorChange = new EventEmitter<string>();

  localWidth: number = 0;
  localHeight: number = 0;
  localRotation: number = 0;
  localRotationInput: string = '0';
  isOverlayColorsExpanded = false;

  private _stepDelayTimer: ReturnType<typeof setTimeout> | null = null;
  private _stepRepeatInterval: ReturnType<typeof setInterval> | null = null;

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
  }

  toggleOverlayColors(): void {
    this.isOverlayColorsExpanded = !this.isOverlayColorsExpanded;
  }

  onInitialDrawingColorChange(color: string): void {
    this.initialDrawingColor = color;
    this.initialDrawingColorChange.emit(color);
  }

  onRevisedDrawingColorChange(color: string): void {
    this.revisedDrawingColor = color;
    this.revisedDrawingColorChange.emit(color);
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

  startContinuousStep(step: number, input: HTMLInputElement): void {
    this.stepRotation(step, input);
    this._stepDelayTimer = setTimeout(() => {
      this._stepRepeatInterval = setInterval(() => {
        this.stepRotation(step, input);
      }, 60);
    }, 400);
  }

  stopContinuousStep(): void {
    if (this._stepDelayTimer !== null) {
      clearTimeout(this._stepDelayTimer);
      this._stepDelayTimer = null;
    }
    if (this._stepRepeatInterval !== null) {
      clearInterval(this._stepRepeatInterval);
      this._stepRepeatInterval = null;
    }
  }

  ngOnDestroy(): void {
    this.stopContinuousStep();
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

    return ((Math.round(rotation) % 360) + 360) % 360;
  }
}
