import {
  Component,
  effect,
  ElementRef,
  input,
  output,
  signal,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'mep-editable-field',
  imports: [FormsModule],
  templateUrl: './mep-editable-field.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './mep-editable-field.component.scss',
})
export class MepEditableFieldComponent {
  @ViewChild('input', { static: false }) inputElementRef?: ElementRef<HTMLInputElement>;
  @ViewChild('fieldValueElement', { static: false }) fieldValueElementRef?: ElementRef<HTMLDivElement>;
  readonly fieldValue = input.required<string>();
  readonly placeholder = input<string>('');
  readonly textStyle = input<'h3text' | 'h5text' | 'h6text'>('h3text');
  readonly maxWidth = input<number | undefined>(undefined);

  readonly toggleEditing = output<boolean>();
  readonly onSave = output<string>();
  readonly onCancel = output<void>();

  readonly isEditing = signal(false);
  readonly inputFieldWidth = signal(0);
  readonly inputValue = signal('');

  constructor() {
    effect(() => {
      this.inputValue.set(this.fieldValue());
    });
  }

  onEditButtonClick() {
    if (!this.isEditing()) {
      this.startEditing();
    }
  }

  onInputKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      this.save();
    } else if (event.key === 'Escape') {
      this.cancel();
    }
  }

  onInputBlur() {
    this.save();
  }

  private save() {
    const inputValue = this.inputValue();
    this.onSave.emit(inputValue);

    this.stopEditing();
  }

  private cancel() {
    this.onCancel.emit();
    this.inputValue.set(this.fieldValue());
    this.stopEditing();
  }

  private startEditing() {
    const maxWidth = this.maxWidth();
    let inputWidth = maxWidth ?? 280;

    if (maxWidth === undefined && this.fieldValueElementRef) {
      const width = this.fieldValueElementRef.nativeElement.getBoundingClientRect().width + 8; /* padding */

      if (width > inputWidth) {
        inputWidth = width;
      }
    }

    this.inputFieldWidth.set(inputWidth);
    this.isEditing.set(true);
    this.toggleEditing.emit(true);

    setTimeout(() => {
      this.inputElementRef?.nativeElement.select();
    });
  }

  private stopEditing() {
    this.isEditing.set(false);
    this.toggleEditing.emit(false);
  }
}
